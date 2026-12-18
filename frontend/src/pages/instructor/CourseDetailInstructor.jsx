import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createPortal } from 'react-dom';
import Sidebar from '../../components/Sidebar';
import api from '../../api/axios';
import { ArrowLeft, Video, FileText, CheckCircle2, Users, Loader2, Edit, X, Trash2, BookOpen } from 'lucide-react';

const CourseDetailInstructor = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const user = JSON.parse(localStorage.getItem('user_data')) || { name: 'Sarah Njoki', role: 'instructor' };
  
  const [course, setCourse] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // EDIT MODAL STATES
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editData, setEditData] = useState({ title: '', description: '', category: '', price: '', textContent: '' });
  const [editVideo, setEditVideo] = useState(null);
  const [editPdf, setEditPdf] = useState(null);
  const [removeVideo, setRemoveVideo] = useState(false);
  const [removePdf, setRemovePdf] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  // DELETE STATE
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchCourseDetail = async () => {
    try {
      const response = await api.get(`/courses/instructor/course/${id}`);
      setCourse(response.data);
    } catch (error) {
      console.error("Error fetching course details:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCourseDetail();
  }, [id]);

  const openEditModal = () => {
    setEditData({
      title: course.title,
      description: course.description,
      category: course.category,
      price: course.price,
      textContent: course.textContent || ''
    });
    setEditVideo(null);
    setEditPdf(null);
    setRemoveVideo(false);
    setRemovePdf(false);
    setIsEditModalOpen(true);
  };

  const handleUpdateCourse = async (e) => {
    e.preventDefault();
    setIsUpdating(true);
    try {
      const data = new FormData();
      data.append('title', editData.title);
      data.append('description', editData.description);
      data.append('category', editData.category);
      data.append('price', editData.price);
      data.append('textContent', editData.textContent);
      if (removeVideo) data.append('removeVideo', 'true');
      if (removePdf) data.append('removeDocument', 'true');
      if (editVideo) data.append('video', editVideo);
      if (editPdf) data.append('document', editPdf);

      const res = await api.put(`/courses/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
      setCourse(res.data.course);
      setIsEditModalOpen(false);
      alert('Course updated successfully!');
    } catch (error) {
      console.error(error);
      alert('Failed to update course');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteCourse = async () => {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete "${course.title}"?\n\nThis will remove the course, its uploaded files, AI knowledge chunks, and related academic records. Students will no longer see it. This cannot be undone.`
    );
    if (!confirmed) return;

    setIsDeleting(true);
    try {
      await api.delete(`/courses/${id}`);
      alert('Course deleted successfully.');
      navigate('/instructor/courses');
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || 'Failed to delete course');
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoading) return <div className="min-h-screen flex items-center justify-center bg-slate-50"><Loader2 className="w-10 h-10 animate-spin text-cyan-500" /></div>;
  if (!course) return <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-4 text-center"><h2 className="text-2xl font-bold mb-2">Course not found</h2><button onClick={() => navigate('/instructor/courses')} className="text-cyan-500 hover:underline">Go back</button></div>;

  const enrolledCount = course.enrolledStudents?.length || 0;

  return (
    <div className="min-h-screen bg-[url('https://images.unsplash.com/photo-1557682250-33bd709cbe85?q=80&w=2029&auto=format&fit=crop')] bg-cover bg-center bg-fixed flex flex-col md:flex-row p-4 md:p-0 gap-4 md:gap-0 relative transition-colors duration-300">
      <Sidebar role="instructor" user={user} />
      
      <div className="flex-1 w-full min-w-0 overflow-y-auto h-screen p-0 md:p-6 relative z-10">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-4 min-w-0">
            <button onClick={() => navigate('/instructor/courses')} className="bg-white/80 p-2 rounded-full hover:bg-white transition shadow-sm shrink-0">
              <ArrowLeft className="w-5 h-5 text-slate-700" />
            </button>
            <div className="min-w-0">
              <h1 className="text-xl lg:text-2xl font-bold text-slate-800 truncate">{course.title}</h1>
              <p className="text-sm text-slate-500">Course Management</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={handleDeleteCourse}
              disabled={isDeleting}
              className="bg-red-500 text-white px-4 py-2 rounded-xl font-medium text-sm shadow-md hover:bg-red-600 transition flex items-center gap-2 disabled:opacity-70"
            >
              {isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
              {isDeleting ? 'Deleting...' : 'Delete Course'}
            </button>
            <button onClick={openEditModal} className="bg-cyan-500 text-white px-4 py-2 rounded-xl font-medium text-sm shadow-md hover:bg-cyan-600 transition flex items-center gap-2">
              <Edit className="w-4 h-4" /> Edit Course
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 space-y-6 min-w-0">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <h2 className="text-lg font-bold text-slate-800 mb-4">Course Materials</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between bg-slate-50 p-3 rounded-lg border border-slate-100 min-w-0">
                  <div className="flex items-center gap-2 text-sm font-medium text-slate-700 truncate">
                    <Video className="w-4 h-4 text-cyan-500 shrink-0"/> <span className="truncate">{course.videoUrl ? 'Video Lesson' : 'No Video'}</span>
                  </div>
                  {course.videoUrl && <span className="text-xs text-green-600 flex items-center gap-1 font-medium shrink-0"><CheckCircle2 className="w-3 h-3"/> Uploaded</span>}
                </div>
                <div className="flex items-center justify-between bg-slate-50 p-3 rounded-lg border border-slate-100 min-w-0">
                  <div className="flex items-center gap-2 text-sm font-medium text-slate-700 truncate">
                    <FileText className="w-4 h-4 text-red-500 shrink-0"/> <span className="truncate">{course.documentUrl ? 'PDF Notes' : 'No Document'}</span>
                  </div>
                  {course.documentUrl && <span className="text-xs text-green-600 flex items-center gap-1 font-medium shrink-0"><CheckCircle2 className="w-3 h-3"/> Uploaded</span>}
                </div>
                <div className="flex items-center justify-between bg-slate-50 p-3 rounded-lg border border-slate-100 min-w-0">
                  <div className="flex items-center gap-2 text-sm font-medium text-slate-700 truncate">
                    <BookOpen className="w-4 h-4 text-blue-500 shrink-0"/> <span className="truncate">{course.textContent ? 'Text Content Added' : 'No Text Content'}</span>
                  </div>
                  {course.textContent && <span className="text-xs text-green-600 flex items-center gap-1 font-medium shrink-0"><CheckCircle2 className="w-3 h-3"/> Added</span>}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <h2 className="text-lg font-bold text-slate-800 mb-2">Course Overview</h2>
              <p className="text-sm text-slate-600 leading-relaxed mb-4 break-words">{course.description}</p>
              <div className="flex justify-between items-center border-t border-slate-100 pt-4">
                <span className="text-sm text-slate-500">Price</span>
                <span className="font-bold text-slate-800">KES {course.price}</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-6 min-w-0">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center bg-slate-50/50 gap-2">
                <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 truncate">
                  <Users className="w-5 h-5 text-cyan-500 shrink-0" /> Enrolled Students
                </h2>
                <span className="bg-cyan-100 text-cyan-700 font-bold px-3 py-1 rounded-full text-sm shrink-0">{enrolledCount} Total</span>
              </div>
              
              <div className="overflow-x-auto w-full">
                <table className="w-full text-left text-sm min-w-[600px]">
                  <thead className="bg-slate-50 text-slate-500 font-medium">
                    <tr><th className="px-6 py-4">Student Name</th><th className="px-6 py-4">Email Address</th><th className="px-6 py-4">Status</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {enrolledCount === 0 ? (
                      <tr><td colSpan="3" className="px-6 py-10 text-center text-slate-500">No students have enrolled yet.</td></tr>
                    ) : (
                      course.enrolledStudents.map((student) => (
                        <tr key={student._id} className="hover:bg-slate-50/50 transition">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-8 h-8 rounded-full bg-cyan-100 text-cyan-700 flex items-center justify-center font-bold text-xs shrink-0">{student.name ? student.name.charAt(0).toUpperCase() : 'S'}</div>
                              <p className="font-semibold text-slate-800 truncate">{student.name}</p>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-slate-600 truncate">{student.email}</td>
                          <td className="px-6 py-4"><span className="px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">Active</span></td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* EDIT COURSE MODAL */}
      {isEditModalOpen && createPortal(
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-[99999] p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl p-6 w-full max-w-2xl shadow-2xl relative my-8">
            <button onClick={() => setIsEditModalOpen(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600">
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-xl font-bold text-slate-800 mb-4">Edit Course Content</h2>
            
            <form onSubmit={handleUpdateCourse} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
                  <input type="text" required value={editData.title} onChange={e => setEditData({...editData, title: e.target.value})} className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-cyan-500 bg-slate-50 text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Price (KES)</label>
                  <input type="number" required value={editData.price} onChange={e => setEditData({...editData, price: e.target.value})} className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-cyan-500 bg-slate-50 text-sm" />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                  <input type="text" required value={editData.category} onChange={e => setEditData({...editData, category: e.target.value})} className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-cyan-500 bg-slate-50 text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                  <input type="text" required value={editData.description} onChange={e => setEditData({...editData, description: e.target.value})} className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-cyan-500 bg-slate-50 text-sm" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Course Content (Text)</label>
                <textarea rows="4" value={editData.textContent} onChange={e => setEditData({...editData, textContent: e.target.value})} className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-cyan-500 bg-slate-50 text-sm font-mono"></textarea>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <p className="text-sm font-bold text-slate-700 mb-2">Video Lesson</p>
                  {course.videoUrl ? (
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs text-green-600 font-medium">Current video exists</span>
                      <label className="flex items-center gap-1 text-xs text-red-600 cursor-pointer">
                        <input type="checkbox" checked={removeVideo} onChange={e => setRemoveVideo(e.target.checked)} /> Delete
                      </label>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 mb-2">No video uploaded</p>
                  )}
                  <input type="file" accept="video/*" onChange={e => setEditVideo(e.target.files[0])} className="w-full text-xs text-slate-500 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-cyan-100 file:text-cyan-700 hover:file:bg-cyan-200" />
                </div>

                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <p className="text-sm font-bold text-slate-700 mb-2">PDF Notes</p>
                  {course.documentUrl ? (
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs text-green-600 font-medium">Current PDF exists</span>
                      <label className="flex items-center gap-1 text-xs text-red-600 cursor-pointer">
                        <input type="checkbox" checked={removePdf} onChange={e => setRemovePdf(e.target.checked)} /> Delete
                      </label>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 mb-2">No PDF uploaded</p>
                  )}
                  <input type="file" accept=".pdf" onChange={e => setEditPdf(e.target.files[0])} className="w-full text-xs text-slate-500 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-red-100 file:text-red-700 hover:file:bg-red-200" />
                </div>
              </div>

              <button type="submit" disabled={isUpdating} className="w-full bg-cyan-500 text-white font-medium py-3 rounded-xl hover:bg-cyan-600 transition flex justify-center items-center mt-4 shadow-md">
                {isUpdating ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Save Changes'}
              </button>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
export default CourseDetailInstructor;