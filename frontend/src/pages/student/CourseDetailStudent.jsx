import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import api from '../../api/axios';
import { ArrowLeft, PlayCircle, FileText, Lock, Sparkles, Loader2, BookOpen } from 'lucide-react';

const CourseDetailStudent = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const user = JSON.parse(localStorage.getItem('user_data')) || { name: 'Grace', role: 'student' };
  
  const [course, setCourse] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('video');
  const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const response = await api.get(`/courses/${id}`);
        setCourse(response.data);
      } catch (error) {
        console.error("Error fetching course:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchCourse();
  }, [id]);

  if (isLoading) return <div className="min-h-screen flex items-center justify-center bg-slate-50"><Loader2 className="w-10 h-10 animate-spin text-cyan-500" /></div>;
  if (!course) return <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-4 text-center"><h2 className="text-2xl font-bold mb-2">Course not found</h2><button onClick={() => navigate('/student/courses')} className="text-cyan-500 hover:underline">Go back</button></div>;

  return (
    <div className="min-h-screen bg-[url('https://images.unsplash.com/photo-1557682250-33bd709cbe85?q=80&w=2029&auto=format&fit=crop')] bg-cover bg-center bg-fixed flex flex-col md:flex-row p-4 md:p-0 gap-4 md:gap-0 relative transition-colors duration-300">
      <Sidebar role="student" user={user} />
      
      <div className="flex-1 w-full min-w-0 overflow-y-auto h-screen p-0 md:p-6 relative z-10">
        <div className="flex items-center gap-4 mb-6">
          <button onClick={() => navigate('/student/courses')} className="bg-white/80 p-2 rounded-full hover:bg-white transition shadow-sm shrink-0">
            <ArrowLeft className="w-5 h-5 text-slate-700" />
          </button>
          <div className="min-w-0">
            <h1 className="text-xl lg:text-2xl font-bold text-slate-800 truncate">{course.title}</h1>
            <p className="text-sm text-slate-500 truncate">Instructor: {course.instructorId?.name || 'Instructor'}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4 min-w-0">
            <div className="bg-black rounded-2xl aspect-video flex items-center justify-center relative overflow-hidden border border-slate-800 shadow-xl">
              {activeTab === 'video' ? (
                course.videoUrl ? (
                  <video controls className="w-full h-full object-contain" src={`${BACKEND_URL}/${course.videoUrl.replace(/\\/g, '/')}`} />
                ) : (
                  <div className="text-white flex flex-col items-center opacity-50 p-4 text-center"><PlayCircle className="w-12 h-12 lg:w-16 lg:h-16 mb-2 shrink-0" /><p className="text-sm">No video uploaded.</p></div>
                )
              ) : activeTab === 'pdf' ? (
                course.documentUrl ? (
                  <iframe src={`${BACKEND_URL}/${course.documentUrl.replace(/\\/g, '/')}`} className="w-full h-full bg-white" title="PDF Document" />
                ) : (
                  <div className="text-white flex flex-col items-center opacity-50 p-4 text-center"><FileText className="w-12 h-12 lg:w-16 lg:h-16 mb-2 shrink-0" /><p className="text-sm">No PDF uploaded.</p></div>
                )
              ) : (
                <div className="w-full h-full bg-white p-6 lg:p-8 overflow-y-auto text-slate-800">
                  {course.textContent ? (
                    <div className="max-w-none">
                      <h2 className="text-xl font-bold mb-4 border-b border-slate-200 pb-2 flex items-center gap-2"><BookOpen className="w-5 h-5 text-cyan-500"/> Course Notes</h2>
                      <p className="whitespace-pre-wrap leading-relaxed text-sm lg:text-base">{course.textContent}</p>
                    </div>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-slate-400">
                      <BookOpen className="w-12 h-12 mb-2" />
                      <p>No text notes uploaded for this course.</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl p-2 shadow-sm border border-slate-100 flex flex-col sm:flex-row gap-2">
              <button 
                onClick={() => setActiveTab('video')} 
                className={`flex-1 py-3 rounded-xl font-medium flex items-center justify-center gap-2 transition truncate px-2 ${activeTab === 'video' ? 'bg-cyan-50 text-cyan-600' : 'text-slate-600 hover:bg-slate-50'}`}
              >
                <PlayCircle className="w-5 h-5 shrink-0" /> <span className="truncate">Video Lesson</span>
              </button>
              
              <button 
                onClick={() => setActiveTab('pdf')} 
                className={`flex-1 py-3 rounded-xl font-medium flex items-center justify-center gap-2 transition truncate px-2 ${activeTab === 'pdf' ? 'bg-cyan-50 text-cyan-600' : 'text-slate-600 hover:bg-slate-50'}`}
              >
                <FileText className="w-5 h-5 shrink-0" /> <span className="truncate">Reading Material (PDF)</span>
              </button>

              <button 
                onClick={() => setActiveTab('text')} 
                className={`flex-1 py-3 rounded-xl font-medium flex items-center justify-center gap-2 transition truncate px-2 ${activeTab === 'text' ? 'bg-cyan-50 text-cyan-600' : 'text-slate-600 hover:bg-slate-50'}`}
              >
                <BookOpen className="w-5 h-5 shrink-0" /> <span className="truncate">Text Notes</span>
              </button>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <h2 className="text-lg font-bold text-slate-800 mb-2">About this course</h2>
              <p className="text-sm text-slate-600 leading-relaxed break-words">{course.description}</p>
            </div>
          </div>
          
          <div className="col-span-1 space-y-4 min-w-0">
             <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
               <h3 className="font-bold text-slate-800 mb-4 truncate">Course Modules</h3>
               
               {/* UPDATED: Clickable Modules that change the active tab */}
               <div className="space-y-2 text-sm">
                 <button 
                   onClick={() => setActiveTab('video')} 
                   className={`w-full p-3 rounded-lg font-medium flex items-center gap-2 truncate transition-all ${
                     activeTab === 'video' 
                       ? 'bg-cyan-50 border border-cyan-100 text-cyan-700 shadow-sm' 
                       : 'bg-slate-50 border border-slate-100 text-slate-700 hover:bg-slate-100'
                   }`}
                 >
                   <PlayCircle className="w-4 h-4 shrink-0" /> <span className="truncate">1. Video Lesson</span>
                 </button>
                 
                 <button 
                   onClick={() => setActiveTab('pdf')} 
                   className={`w-full p-3 rounded-lg font-medium flex items-center gap-2 truncate transition-all ${
                     activeTab === 'pdf' 
                       ? 'bg-cyan-50 border border-cyan-100 text-cyan-700 shadow-sm' 
                       : 'bg-slate-50 border border-slate-100 text-slate-700 hover:bg-slate-100'
                   }`}
                 >
                   <FileText className="w-4 h-4 shrink-0" /> <span className="truncate">2. PDF Notes</span>
                 </button>
                 
                 <button 
                   onClick={() => setActiveTab('text')} 
                   className={`w-full p-3 rounded-lg font-medium flex items-center gap-2 truncate transition-all ${
                     activeTab === 'text' 
                       ? 'bg-cyan-50 border border-cyan-100 text-cyan-700 shadow-sm' 
                       : 'bg-slate-50 border border-slate-100 text-slate-700 hover:bg-slate-100'
                   }`}
                 >
                   <BookOpen className="w-4 h-4 shrink-0" /> <span className="truncate">3. Text Notes</span>
                 </button>
               </div>
             </div>

             <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-5 shadow-lg text-white cursor-pointer" onClick={() => navigate('/student/ai-assistant')}>
               <h3 className="font-bold flex items-center gap-2 mb-2 truncate"><Sparkles className="w-5 h-5 shrink-0"/> AI Assistant</h3>
               <p className="text-xs text-indigo-100 mb-4 break-words">Stuck? Ask the AI a question based on this module's notes.</p>
               <button className="w-full bg-white/20 hover:bg-white/30 text-white py-2 rounded-lg text-sm font-medium transition truncate">Ask Question</button>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default CourseDetailStudent;