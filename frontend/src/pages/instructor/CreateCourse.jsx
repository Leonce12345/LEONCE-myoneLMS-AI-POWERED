import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import api from '../../api/axios';
import { ArrowLeft, Upload, Video, FileText, CheckCircle2, Loader2 } from 'lucide-react';

const CreateCourse = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user_data')) || { name: 'Sarah Njoki', role: 'instructor' };

  const [formData, setFormData] = useState({ title: '', description: '', category: 'Data & ML', price: '', textContent: '' });
  const [pdfFile, setPdfFile] = useState(null);
  const [videoFile, setVideoFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const handleInputChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage('');
    try {
      const data = new FormData();
      data.append('title', formData.title);
      data.append('description', formData.description);
      data.append('category', formData.category);
      data.append('price', formData.price);
      data.append('textContent', formData.textContent);
      data.append('instructorId', user._id || user.id);
      if (videoFile) data.append('video', videoFile);
      if (pdfFile) data.append('document', pdfFile);

      const response = await api.post('/courses', data, { headers: { 'Content-Type': 'multipart/form-data' } });
      if (response.status === 201 || response.status === 200) {
        setMessage('Course created successfully!');
        setTimeout(() => navigate('/instructor/courses'), 1500);
      }
    } catch (error) {
      console.error(error);
      setMessage(error.response?.data?.message || 'Failed to create course. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[url('https://images.unsplash.com/photo-1557682250-33bd709cbe85?q=80&w=2029&auto=format&fit=crop')] bg-cover bg-center bg-fixed flex flex-col md:flex-row p-4 md:p-0 gap-4 md:gap-0 relative transition-colors duration-300">
      <Sidebar role="instructor" user={user} />

      <div className="flex-1 w-full min-w-0 overflow-y-auto h-screen p-0 md:p-6 relative z-10">
        <div className="flex items-center gap-4 mb-6">
          <button onClick={() => navigate('/instructor/dashboard')} className="bg-white/80 p-2 rounded-full hover:bg-white transition shadow-sm shrink-0">
            <ArrowLeft className="w-5 h-5 text-slate-700" />
          </button>
          <h1 className="text-xl lg:text-2xl font-bold text-slate-800 truncate">Create New Course</h1>
        </div>

        {message && (
          <div className={`p-4 mb-6 rounded-xl font-medium break-words ${message.includes('success') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{message}</div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6 min-w-0">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <h2 className="text-lg font-bold text-slate-800 mb-4">Course Details</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Course Title</label>
                  <input type="text" name="title" required value={formData.title} onChange={handleInputChange} placeholder="e.g. Intro to Data Science" className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-cyan-500 bg-slate-50" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                  <textarea name="description" required value={formData.description} onChange={handleInputChange} rows="3" placeholder="What will students learn?" className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-cyan-500 bg-slate-50"></textarea>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                    <select name="category" value={formData.category} onChange={handleInputChange} className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-cyan-500 bg-slate-50">
                      <option value="Data & ML">Data & ML</option>
                      <option value="Programming">Programming</option>
                      <option value="Design">Design</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Price (KES)</label>
                    <input type="number" name="price" required value={formData.price} onChange={handleInputChange} placeholder="1500" className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-cyan-500 bg-slate-50" />
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <h2 className="text-lg font-bold text-slate-800 mb-1">Course Content / Notes</h2>
              <p className="text-xs text-slate-500 mb-4">Type the main learning material or syllabus here.</p>
              <textarea 
                name="textContent" 
                value={formData.textContent} 
                onChange={handleInputChange} 
                rows="8" 
                placeholder="Write your course content here..." 
                className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:border-cyan-500 bg-slate-50 font-mono text-sm"
              ></textarea>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <h2 className="text-lg font-bold text-slate-800 mb-1">Course Materials (Files)</h2>
              <p className="text-xs text-slate-500 mb-4">Upload PDFs and videos.</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="border-2 border-dashed border-slate-300 rounded-xl p-6 text-center hover:border-cyan-500 hover:bg-cyan-50/50 transition cursor-pointer flex flex-col items-center justify-center min-w-0">
                  <input type="file" accept=".pdf" onChange={(e) => setPdfFile(e.target.files[0])} className="hidden" />
                  <FileText className={`w-8 h-8 mx-auto mb-3 shrink-0 ${pdfFile ? 'text-green-500' : 'text-cyan-500'}`} />
                  <p className="text-sm font-semibold text-slate-700 truncate w-full">{pdfFile ? pdfFile.name : 'Upload PDF Notes'}</p>
                </label>
                <label className="border-2 border-dashed border-slate-300 rounded-xl p-6 text-center hover:border-cyan-500 hover:bg-cyan-50/50 transition cursor-pointer flex flex-col items-center justify-center min-w-0">
                  <input type="file" accept="video/*" onChange={(e) => setVideoFile(e.target.files[0])} className="hidden" />
                  <Video className={`w-8 h-8 mx-auto mb-3 shrink-0 ${videoFile ? 'text-green-500' : 'text-cyan-500'}`} />
                  <p className="text-sm font-semibold text-slate-700 truncate w-full">{videoFile ? videoFile.name : 'Upload Video Lesson'}</p>
                </label>
              </div>
            </div>
          </div>

          <div className="space-y-6 min-w-0">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <h3 className="font-bold text-slate-800 mb-4">Publish Settings</h3>
              <div className="space-y-3 mb-6">
                <p className={`text-sm flex items-center gap-2 ${formData.title && formData.description ? 'text-slate-700' : 'text-slate-400'}`}><CheckCircle2 className={`w-4 h-4 shrink-0 ${formData.title && formData.description ? 'text-green-500' : 'text-slate-300'}`}/> Details Added</p>
                <p className={`text-sm flex items-center gap-2 ${videoFile || pdfFile || formData.textContent ? 'text-slate-700' : 'text-slate-400'}`}><CheckCircle2 className={`w-4 h-4 shrink-0 ${videoFile || pdfFile || formData.textContent ? 'text-green-500' : 'text-slate-300'}`}/> Materials Added</p>
              </div>
              <div className="space-y-3">
                <button type="submit" disabled={isSubmitting} className="w-full bg-cyan-500 text-white font-medium py-3 rounded-xl hover:bg-cyan-600 transition shadow-md flex items-center justify-center gap-2">
                  {isSubmitting ? <><Loader2 className="w-4 h-4 animate-spin"/> Publishing...</> : 'Publish Course'}
                </button>
                <button type="button" className="w-full bg-slate-100 text-slate-700 font-medium py-3 rounded-xl hover:bg-slate-200 transition">Save as Draft</button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
export default CreateCourse;