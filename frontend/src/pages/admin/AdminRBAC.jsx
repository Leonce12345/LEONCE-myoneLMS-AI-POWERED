import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import api from '../../api/axios';
import { ArrowLeft, ShieldCheck, User, Users, Shield, Loader2 } from 'lucide-react';

const AdminRBAC = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user_data')) || { name: 'Alex Mwangi', role: 'admin' };

  const [stats, setStats] = useState({
    totalStudents: 0,
    totalInstructors: 0,
    totalAdmins: 1 // Default to 1 assuming the logged-in admin
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/admin/stats');
        setStats({
          totalStudents: res.data.totalStudents,
          totalInstructors: res.data.totalInstructors,
          totalAdmins: 1 // We can just hardcode or calculate this
        });
      } catch (error) {
        console.error("Error fetching RBAC stats:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="min-h-screen bg-[url('https://images.unsplash.com/photo-1557682250-33bd709cbe85?q=80&w=2029&auto=format&fit=crop')] bg-cover bg-center bg-fixed flex flex-col lg:flex-row">
      <Sidebar role="admin" user={user} />
      <div className="flex-1 w-full min-w-0 p-4 lg:p-6 overflow-y-auto h-screen">
        
        <div className="flex items-center gap-4 mb-6">
          <button onClick={() => navigate('/admin/dashboard')} className="bg-white/80 p-2 rounded-full hover:bg-white transition shadow-sm shrink-0">
            <ArrowLeft className="w-5 h-5 text-slate-700" />
          </button>
          <h1 className="text-xl lg:text-2xl font-bold text-slate-800 flex items-center gap-2 truncate">
            <ShieldCheck className="w-6 h-6 text-cyan-500 shrink-0" /> RBAC System
          </h1>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center h-64 text-cyan-500">
            <Loader2 className="w-8 h-8 animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Admin Card */}
            <div 
              onClick={() => navigate('/admin/users?q=admin')}
              className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 text-center cursor-pointer hover:shadow-md transition group"
            >
              <div className="bg-cyan-100 text-cyan-600 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition"><Shield className="w-6 h-6" /></div>
              <h3 className="font-bold text-slate-800 text-lg">Admin</h3>
              <p className="text-3xl font-bold text-cyan-600 my-2">{stats.totalAdmins}</p>
              <p className="text-xs text-slate-500 mt-1">Full system access</p>
            </div>

            {/* Instructor Card */}
            <div 
              onClick={() => navigate('/admin/users?q=instructor')}
              className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 text-center cursor-pointer hover:shadow-md transition group"
            >
              <div className="bg-blue-100 text-blue-600 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition"><Users className="w-6 h-6" /></div>
              <h3 className="font-bold text-slate-800 text-lg">Instructor</h3>
              <p className="text-3xl font-bold text-blue-600 my-2">{stats.totalInstructors}</p>
              <p className="text-xs text-slate-500 mt-1">Course & grading access</p>
            </div>

            {/* Student Card */}
            <div 
              onClick={() => navigate('/admin/users?q=student')}
              className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 text-center cursor-pointer hover:shadow-md transition group"
            >
              <div className="bg-green-100 text-green-600 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition"><User className="w-6 h-6" /></div>
              <h3 className="font-bold text-slate-800 text-lg">Student</h3>
              <p className="text-3xl font-bold text-green-600 my-2">{stats.totalStudents}</p>
              <p className="text-xs text-slate-500 mt-1">Learning access</p>
            </div>

          </div>
        )}
      </div>
    </div>
  );
};

export default AdminRBAC;