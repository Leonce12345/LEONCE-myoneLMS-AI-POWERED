const Staff = require('../models/Staff');
const Course = require('../models/Course');
const Transaction = require('../models/Transaction');
const AcademicRecord = require('../models/AcademicRecord');
const Message = require('../models/Message');

exports.getDashboardStats = async (req, res) => {
  try {
    // 1. Basic Counts
    const totalStudents = await Staff.countDocuments({ role: 'student' });
    const totalInstructors = await Staff.countDocuments({ role: 'instructor' });
    const totalCourses = await Course.countDocuments();

    // 2. Revenue Calculation (Only successful payments: resultCode === 0)
    const successfulTransactions = await Transaction.find({ resultCode: 0 });
    const totalRevenue = successfulTransactions.reduce((acc, curr) => acc + (curr.amount || 0), 0);

    // 3. Recent Transactions for Live Feed
    const recentTransactionsRaw = await Transaction.find().sort({ createdAt: -1 }).limit(5);
    const recentTransactions = recentTransactionsRaw.map(t => {
      const status = t.resultCode === 0 ? 'Paid' : t.resultCode === -1 ? 'Pending' : 'Failed';
      const ref = t.mpesaReceiptNumber || t.phoneNumber || 'TXN';
      return {
        status,
        label: `${status} ${ref}`,
        amount: `KES ${t.amount || 0}`
      };
    });

    // 4. Monthly Revenue for Chart (Current Year)
    const monthlyRevenue = await Transaction.aggregate([
      { $match: { resultCode: 0 } },
      {
        $group: {
          _id: { $month: "$createdAt" },
          value: { $sum: "$amount" }
        }
      },
      { $sort: { "_id": 1 } }
    ]);

    // Format monthly data for Recharts (Jan, Feb, etc.)
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const formattedRevenueData = monthlyRevenue.map(item => ({
      name: monthNames[item._id - 1],
      value: item.value
    }));

    // 5. Academic Records for Attendance & Results analytics
    const records = await AcademicRecord.find();

    let present = 0, absent = 0, late = 0;
    let gradeA = 0, gradeB = 0, gradeC = 0, gradeOther = 0;

    records.forEach(r => {
      (r.attendance || []).forEach(a => {
        if (a.status === 'Present') present++;
        else if (a.status === 'Absent') absent++;
        else if (a.status === 'Late') late++;
      });

      if (r.finalScore != null) {
        if (r.finalScore >= 80) gradeA++;
        else if (r.finalScore >= 65) gradeB++;
        else if (r.finalScore >= 50) gradeC++;
        else gradeOther++;
      }
    });

    const attTotal = present + absent + late || 1;
    const attendanceData = [
      { name: 'Present', value: Math.round((present / attTotal) * 100), color: '#06b6d4' },
      { name: 'Absent', value: Math.round((absent / attTotal) * 100), color: '#f59e0b' },
      { name: 'Late', value: Math.round((late / attTotal) * 100), color: '#eab308' }
    ];

    const resTotal = gradeA + gradeB + gradeC + gradeOther || 1;
    const resultsData = [
      { name: 'A', value: Math.round((gradeA / resTotal) * 100), color: '#0ea5e9' },
      { name: 'B', value: Math.round((gradeB / resTotal) * 100), color: '#38bdf8' },
      { name: 'C', value: Math.round((gradeC / resTotal) * 100), color: '#7dd3fc' }
    ];

    // 6. Payments analytics from all transactions
    const allTransactions = await Transaction.find();
    let paid = 0, pending = 0, failed = 0;
    allTransactions.forEach(t => {
      if (t.resultCode === 0) paid++;
      else if (t.resultCode === -1) pending++;
      else failed++;
    });
    const payTotal = allTransactions.length || 1;
    const paymentsData = [
      { name: 'Paid', value: Math.round((paid / payTotal) * 100), color: '#06b6d4' },
      { name: 'Pending', value: Math.round((pending / payTotal) * 100), color: '#e0f2fe' },
      { name: 'Failed', value: Math.round((failed / payTotal) * 100), color: '#94a3b8' }
    ];

    // 7. Pending STK summary
    const pendingList = allTransactions.filter(t => t.resultCode === -1);
    const pendingSTK = {
      count: pendingList.length,
      total: pendingList.reduce((sum, t) => sum + Number(t.amount || 0), 0),
      details: pendingList.slice(0, 3).map(t => Number(t.amount || 0)).join(' + ')
    };

    // 8. AI Usage by weekday from messages
    const messages = await Message.find().select('createdAt');
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const dayCounts = { Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0, Sun: 0 };
    messages.forEach(m => {
      const d = new Date(m.createdAt).getDay();
      dayCounts[dayNames[d]] = (dayCounts[dayNames[d]] || 0) + 1;
    });
    const aiUsageData = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(name => ({
      name,
      value: dayCounts[name] || 0
    }));

    // 9. Enrollment progress
    const courses = await Course.find().select('enrolledStudents');
    const totalEnrollments = courses.reduce((sum, c) => sum + (c.enrolledStudents?.length || 0), 0);
    const enrollmentProgress = totalStudents > 0
      ? Math.min(100, Math.round((totalEnrollments / totalStudents) * 100))
      : 0;

    res.status(200).json({
      totalStudents,
      totalInstructors,
      totalCourses,
      totalRevenue,
      totalRecords: records.length,
      recentTransactions,
      revenueData: formattedRevenueData,
      attendanceData,
      resultsData,
      paymentsData,
      pendingSTK,
      aiUsageData,
      enrollmentProgress
    });
  } catch (error) {
    console.error("Admin Stats Error:", error);
    res.status(500).json({ error: 'Failed to fetch dashboard stats' });
  }
};