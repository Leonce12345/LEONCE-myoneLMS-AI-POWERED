import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, BookOpen, Users, FileText, BarChart3, 
  FlaskConical, CreditCard, MessageSquare, User, Settings, 
  HelpCircle, LogOut, ShieldCheck, Video, Upload, Sparkles, Award,
  Menu, X, Calendar
} from 'lucide-react';

const Sidebar = ({ role, user }) => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const getAvatarUrl = (path, name) => {
    if (!path) return `https://ui-avatars.com/api/?name=${name}&background=random`;
    if (path.startsWith('/uploads/')) return `${(import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000').replace(/\/$/, '')}${path}`;
    return path;
  };

  const handleLogout = async () => {
    try {
      const backend = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      await fetch(`${backend}/api/auth/logout`, { method: 'POST', credentials: 'include' });
    } catch (error) {
      console.error('Logout request failed:', error);
    }
    localStorage.removeItem('jwt_token');
    localStorage.removeItem('token');
    localStorage.removeItem('user_data');
    localStorage.removeItem('user');
    sessionStorage.removeItem('app_password_reset_email');
    sessionStorage.removeItem('app_password_reset_token');
    navigate('/login', { replace: true });
  };

  const menus = {
    admin: [
      { name: 'Switch Dashboard', icon: LayoutDashboard, path: '/dashboard' },
      { name: 'Calendar', icon: Calendar, path: '/admin/calendar' },
      { type: 'label', text: 'Main' },
      { name: 'Attendance', icon: FileText, path: '/admin/attendance' },
      { name: 'Assignments', icon: FileText, path: '/admin/assignments' },
      { name: 'Results', icon: BarChart3, path: '/admin/results' },
      { name: 'Virtual Lab', icon: FlaskConical, path: '/admin/virtual-lab' },
      { name: 'Payments STK', icon: CreditCard, path: '/admin/payments' },
      { name: 'Messages', icon: MessageSquare, path: '/admin/messages' },
      { name: 'AI Assistant', icon: Sparkles, path: '/admin/ai-assistant' },
      { type: 'label', text: 'Admin' },
      { name: 'Settings', icon: Settings, path: '/admin/settings', badge: '8' },
      { name: 'Profile', icon: User, path: '/admin/profile' },
      { name: 'RBAC System', icon: ShieldCheck, path: '/admin/rbac' },
    ],
    instructor: [
      { name: 'Switch Dashboard', icon: LayoutDashboard, path: '/dashboard' },
      { name: 'Calendar', icon: Calendar, path: '/instructor/calendar' },
      { type: 'label', text: 'Main' },
      { name: 'Attendance', icon: FileText, path: '/instructor/attendance' },
      { name: 'My Courses', icon: BookOpen, path: '/instructor/courses' },
      { name: 'Students', icon: Users, path: '/instructor/students' },
      { name: 'Assignments', icon: FileText, path: '/instructor/assignments' },
      { name: 'Results', icon: BarChart3, path: '/instructor/results' },
      { name: 'Virtual Lab', icon: FlaskConical, path: '/instructor/virtual-lab' },
      { name: 'Payments', icon: CreditCard, path: '/instructor/payments' },
      { name: 'Messages', icon: MessageSquare, path: '/instructor/messages' },
      { name: 'Profile', icon: User, path: '/instructor/profile' },
      { name: 'View Student', icon: LayoutDashboard, path: '/student/dashboard' },
      { name: 'Help & Support', icon: HelpCircle, path: '/instructor/help' },
    ],
    student: [
      { name: 'Dashboard', icon: LayoutDashboard, path: '/student/dashboard' },
      { name: 'Calendar', icon: Calendar, path: '/student/calendar' },
      { name: 'My Courses', icon: BookOpen, path: '/student/courses' },
      { name: 'Assignments', icon: FileText, path: '/student/assignments' },
      { name: 'Exams & Results', icon: BarChart3, path: '/student/results' },
      { name: 'Virtual Lab', icon: FlaskConical, path: '/student/virtual-lab' },
      { name: 'Payments', icon: CreditCard, path: '/student/payments' },
      { name: 'Certificates', icon: Award, path: '/student/certificates' }, 
      { name: 'Messages', icon: MessageSquare, path: '/student/messages' },
      { name: 'Profile', icon: User, path: '/student/profile' },
    ]
  };

  return (
    <div className="w-full md:w-64 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md rounded-2xl shadow-lg p-4 flex flex-col h-auto md:h-screen md:sticky md:top-0 md:left-0 md:m-0 md:rounded-none md:rounded-r-2xl overflow-y-auto border border-white/50 dark:border-slate-700 md:border-l-0 md:border-t-0 md:border-b-0 transition-colors duration-300 shrink-0 z-30">
      <div className="flex md:hidden justify-between items-center">
        <span className="font-bold text-slate-800 dark:text-white">Navigation Menu</span>
        <button onClick={() => setIsOpen(!isOpen)} className="p-2 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-600 dark:text-slate-300">
          {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      <div className={`${isOpen ? 'flex' : 'hidden'} md:flex flex-col flex-1 mt-4 md:mt-0`}>
        {role === 'instructor' && (
          <div className="flex flex-col items-center mb-6 pt-2 md:pt-4 border-b dark:border-slate-700 pb-4">
            <img src={getAvatarUrl(user?.avatar, user?.name)} alt="Profile" className="w-20 h-20 rounded-full border-4 border-blue-400 mb-2 object-cover" />
            <h3 className="font-bold text-slate-800 dark:text-white text-lg break-words text-center">{user?.name || 'Sarah Njoki'}</h3>
            <span className="text-blue-500 text-xs font-semibold uppercase tracking-wider">Instructor</span>
          </div>
        )}
        {role === 'student' && (
          <div className="mb-4">
            <span className="bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 font-bold px-3 py-1.5 rounded-lg text-sm w-full block text-center border border-blue-200 dark:border-blue-800">RBAC • Student</span>
          </div>
        )}
        <nav className="flex-1 space-y-1">
          {menus[role].map((item, index) => {
            if (item.type === 'label') {
              return <div key={index} className="text-xs font-bold text-slate-400 dark:text-slate-500 mt-4 mb-2 uppercase tracking-wider pl-2">{item.text}</div>;
            }
            return (
              <NavLink
                key={index}
                to={item.path}
                onClick={() => setIsOpen(false)}
                className={({ isActive }) => 
                  `flex items-center justify-between px-3 py-2.5 rounded-xl transition-all duration-200 ${
                    isActive 
                      ? 'bg-cyan-400 text-white font-medium shadow-md shadow-cyan-200 dark:shadow-none' 
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                  }`
                }
              >
                <div className="flex items-center gap-3 min-w-0">
                  <item.icon className="w-5 h-5 shrink-0" />
                  <span className="text-sm truncate">{item.name}</span>
                </div>
                {item.badge && <span className="bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full shrink-0">{item.badge}</span>}
              </NavLink>
            );
          })}
        </nav>
        <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all text-sm font-medium">
            <LogOut className="w-5 h-5 shrink-0" />
            <span className="truncate">Logout</span>
          </button>
        </div>
      </div>
    </div>
  );
};
export default Sidebar;