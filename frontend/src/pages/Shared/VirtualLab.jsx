import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import api from '../../api/axios';
import { ArrowLeft, Play, Lock, FlaskConical, Loader2, Plus, X } from 'lucide-react';

const VirtualLab = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user_data')) || { name: 'User', role: 'student' };

  const [labs, setLabs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    icon: '🧪',
    labUrl: '',
    status: 'Available'
  });

  useEffect(() => {
    fetchLabs();
  }, []);

  const fetchLabs = async () => {
    try {
      const res = await api.get('/labs');
      setLabs(res.data);
    } catch (error) {
      console.error("Error fetching labs:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLaunch = (url) => {
    if (url) {
      window.open(url, '_blank', 'noopener,noreferrer');
    } else {
      alert("No URL provided for this lab.");
    }
  };

  const handleCreateLab = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await api.post('/labs', formData);
      setShowModal(false);
      setFormData({ title: '', description: '', icon: '🧪', labUrl: '', status: 'Available' });
      fetchLabs(); 
    } catch (error) {
      console.error("Error creating lab:", error);
      alert(error.response?.data?.error || "Failed to create lab");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[url('https://images.unsplash.com/photo-1557682250-33bd709cbe85?q=80&w=2029&auto=format&fit=crop')] bg-cover bg-center bg-fixed flex flex-col lg:flex-row">
      <Sidebar role={user.role} user={user} />
      
      {/* CHANGED: Added w-full min-w-0 */}
      <div className="flex-1 w-full min-w-0 p-4 lg:p-6 overflow-y-auto h-screen relative">
        
        {/* CHANGED: Header stacks on mobile */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate(`/${user.role}/dashboard`)} className="bg-white/80 p-2 rounded-full hover:bg-white transition shadow-sm shrink-0">
              <ArrowLeft className="w-5 h-5 text-slate-700" />
            </button>
            <h1 className="text-xl lg:text-2xl font-bold text-slate-800 flex items-center gap-2 truncate">
              <FlaskConical className="w-6 h-6 text-cyan-500 shrink-0" /> Virtual Labs
            </h1>
          </div>

          {(user.role === 'admin' || user.role === 'instructor') && (
            <button 
              onClick={() => setShowModal(true)}
              className="w-full sm:w-auto bg-cyan-500 text-white px-4 py-2 rounded-xl font-medium shadow-md hover:bg-cyan-600 transition flex items-center justify-center gap-2 shrink-0"
            >
              <Plus className="w-5 h-5" /> Create Lab
            </button>
          )}
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center h-64 text-cyan-500">
            <Loader2 className="w-8 h-8 animate-spin" />
          </div>
        ) : labs.length === 0 ? (
          <div className="bg-white/80 rounded-2xl p-10 text-center text-slate-500 max-w-2xl mx-auto">
            No virtual labs have been added yet. 
            {(user.role === 'admin' || user.role === 'instructor') && " Click 'Create Lab' to add one."}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {labs.map((lab) => (
              <div key={lab._id} className={`bg-white rounded-2xl p-6 shadow-sm border border-slate-100 relative overflow-hidden group transition hover:shadow-md ${lab.status === 'Locked' ? 'opacity-80' : ''}`}>
                {lab.status === 'Locked' && (
                  <div className="absolute top-4 right-4 bg-slate-100 p-1.5 rounded-full"><Lock className="w-4 h-4 text-slate-500"/></div>
                )}
                
                <div className="text-4xl mb-4">{lab.icon}</div>
                <h3 className="font-bold text-slate-800 text-lg mb-2 truncate">{lab.title}</h3>
                <p className="text-sm text-slate-500 mb-6 h-10 line-clamp-2 break-words">{lab.description}</p>
                
                <button 
                  disabled={lab.status === 'Locked'}
                  onClick={() => handleLaunch(lab.labUrl)}
                  className={`w-full py-2.5 rounded-xl font-medium flex items-center justify-center gap-2 transition ${
                    lab.status === 'Locked' 
                      ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
                      : 'bg-cyan-500 text-white hover:bg-cyan-600 shadow-md shadow-cyan-100'
                  }`}
                >
                  {lab.status === 'Locked' ? <><Lock className="w-4 h-4"/> Locked</> : <><Play className="w-4 h-4"/> Launch Lab</>}
                </button>
              </div>
            ))}
          </div>
        )}

        {/* CREATE LAB MODAL */}
        {showModal && (
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden relative">
              <div className="flex justify-between items-center p-5 border-b border-slate-100">
                <h2 className="text-lg font-bold text-slate-800 pr-6">Create New Virtual Lab</h2>
                <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-red-500 transition">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <form onSubmit={handleCreateLab} className="p-5 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Lab Title</label>
                  <input type="text" required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full px-3 py-2 border rounded-lg text-sm bg-slate-50 focus:border-cyan-500 outline-none" placeholder="e.g. Python Data Science Lab" />
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Description</label>
                  <textarea required rows="2" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full px-3 py-2 border rounded-lg text-sm bg-slate-50 focus:border-cyan-500 outline-none resize-none" placeholder="Brief description of the lab..." />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Icon (Emoji)</label>
                    <input type="text" required value={formData.icon} onChange={e => setFormData({...formData, icon: e.target.value})} className="w-full px-3 py-2 border rounded-lg text-sm bg-slate-50 focus:border-cyan-500 outline-none" placeholder="🐍" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Status</label>
                    <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})} className="w-full px-3 py-2 border rounded-lg text-sm bg-slate-50 focus:border-cyan-500 outline-none">
                      <option value="Available">Available</option>
                      <option value="Locked">Locked</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Lab URL (Launch Link)</label>
                  <input type="url" required value={formData.labUrl} onChange={e => setFormData({...formData, labUrl: e.target.value})} className="w-full px-3 py-2 border rounded-lg text-sm bg-slate-50 focus:border-cyan-500 outline-none" placeholder="https://jupyter.org" />
                </div>

                <button type="submit" disabled={isSubmitting} className="w-full bg-cyan-500 text-white font-medium py-2.5 rounded-lg hover:bg-cyan-600 transition flex justify-center items-center gap-2 mt-2">
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin"/> : 'Create Lab'}
                </button>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default VirtualLab;