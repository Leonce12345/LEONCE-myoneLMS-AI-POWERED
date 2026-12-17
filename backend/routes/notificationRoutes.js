const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Notification = require('../models/Notification');
const Staff = require('../models/Staff');
const Course = require('../models/Course');
const Transaction = require('../models/Transaction');
const AcademicRecord = require('../models/AcademicRecord');
const Message = require('../models/Message');

const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return res.status(401).json({ error: 'Unauthorized' });
  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) { return res.status(401).json({ error: 'Invalid JWT' }); }
};

const upsertNotification = async (recipient, eventKey, data) => {
  try {
    await Notification.updateOne(
      { recipient, eventKey },
      { $setOnInsert: { recipient, eventKey, ...data } },
      { upsert: true }
    );
  } catch (err) {
    if (err.code !== 11000) console.error('Notification upsert error:', err.message);
  }
};

const syncNotificationsForUser = async (user) => {
  const userId = user.id;
  const role = String(user.role || '').toLowerCase();

  try {
    // 1) Messages received (all roles)
    const recentMessages = await Message.find({ receiver: userId })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('sender', 'name');

    for (const m of recentMessages) {
      await upsertNotification(userId, `msg-${m._id}`, {
        title: 'New Message',
        message: `From ${m.sender?.name || 'User'}: ${String(m.text || '').slice(0, 70)}`,
        type: 'message',
        link: `/${role}/messages`
      });
    }

    if (role === 'student') {
      // Payments
      const txns = await Transaction.find({ studentId: String(userId) })
        .sort({ createdAt: -1 })
        .limit(5);

      for (const t of txns) {
        const status = t.resultCode === 0 ? 'Confirmed' : t.resultCode === -1 ? 'Pending' : 'Failed';
        await upsertNotification(userId, `txn-${t._id}-${t.resultCode}`, {
          title: `Payment ${status}`,
          message: `KES ${t.amount || 0} ${status.toLowerCase()}${t.mpesaReceiptNumber ? ` • Receipt ${t.mpesaReceiptNumber}` : ''}`,
          type: 'payment',
          link: '/student/payments'
        });
      }

      // Academics
      const records = await AcademicRecord.find({ studentId: userId }).populate('courseId', 'title');

      for (const record of records) {
        const courseTitle = record.courseId?.title || 'Course';

        for (const ass of record.assignments || []) {
          if (ass.status === 'Graded' || ass.grade) {
            await upsertNotification(userId, `grade-${record._id}-${ass._id}`, {
              title: 'Assignment Graded',
              message: `${ass.title} (${courseTitle}): ${ass.grade || 'Graded'} ${ass.score != null ? `(${ass.score}%)` : ''}`,
              type: 'grade',
              link: '/student/assignments'
            });
          }
        }

        if (record.finalScore != null) {
          await upsertNotification(userId, `final-${record._id}`, {
            title: 'Final Grade Published',
            message: `${courseTitle}: ${record.finalGrade || 'N/A'} (${record.finalScore}%)`,
            type: 'grade',
            link: '/student/results'
          });
        }

        const recentAtt = (record.attendance || []).slice(-3);
        for (const att of recentAtt) {
          if (att.status !== 'Present') {
            await upsertNotification(userId, `att-${record._id}-${att._id}`, {
              title: 'Attendance Alert',
              message: `${courseTitle}: marked ${att.status} on ${new Date(att.date).toLocaleDateString()}`,
              type: 'attendance',
              link: '/student/attendance'
            });
          }
        }
      }
    }

    if (role === 'instructor') {
      // Recent course enrollments cannot be timestamped per student easily; notify on instructor's recent courses
      const courses = await Course.find({ instructorId: userId }).sort({ createdAt: -1 }).limit(3);
      for (const c of courses) {
        await upsertNotification(userId, `inst-course-${c._id}`, {
          title: 'Course Active',
          message: `${c.title} has ${c.enrolledStudents?.length || 0} enrolled student(s).`,
          type: 'course',
          link: '/instructor/courses'
        });
      }
    }

    if (role === 'admin') {
      // Recent transactions
      const txns = await Transaction.find().sort({ createdAt: -1 }).limit(5);
      for (const t of txns) {
        const status = t.resultCode === 0 ? 'Paid' : t.resultCode === -1 ? 'Pending' : 'Failed';
        await upsertNotification(userId, `admin-txn-${t._id}-${t.resultCode}`, {
          title: `STK Transaction ${status}`,
          message: `KES ${t.amount || 0} • ${t.phoneNumber || ''} ${t.mpesaReceiptNumber ? `• ${t.mpesaReceiptNumber}` : ''}`,
          type: 'payment',
          link: '/admin/payments'
        });
      }

      // New users
      const users = await Staff.find().sort({ createdAt: -1 }).limit(3);
      for (const u of users) {
        await upsertNotification(userId, `admin-user-${u._id}`, {
          title: 'New User Registered',
          message: `${u.name || 'User'} (${u.role || 'student'}) joined LearnHub.`,
          type: 'user',
          link: '/admin/users'
        });
      }

      // New courses
      const courses = await Course.find().sort({ createdAt: -1 }).limit(3);
      for (const c of courses) {
        await upsertNotification(userId, `admin-course-${c._id}`, {
          title: 'New Course Created',
          message: `${c.title} (${c.category || 'General'})`,
          type: 'course',
          link: '/admin/courses'
        });
      }
    }
  } catch (err) {
    console.error('Notification sync error:', err.message);
  }
};

router.get('/', verifyToken, async (req, res) => {
  try {
    await syncNotificationsForUser(req.user);
    const notifications = await Notification.find({ recipient: req.user.id })
      .sort({ createdAt: -1 })
      .limit(20);
    res.json(notifications);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch notifications' });
  }
});

router.put('/:id/read', verifyToken, async (req, res) => {
  try {
    await Notification.findOneAndUpdate(
      { _id: req.params.id, recipient: req.user.id },
      { read: true }
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to mark notification read' });
  }
});

router.put('/read-all', verifyToken, async (req, res) => {
  try {
    await Notification.updateMany({ recipient: req.user.id, read: false }, { read: true });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to mark all read' });
  }
});

module.exports = router;