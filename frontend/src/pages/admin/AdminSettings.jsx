import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import api from '../../api/axios';
import { ArrowLeft, Settings as SettingsIcon, Save, Loader2 } from 'lucide-react';

const AdminSettings = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user_data')) || { name: 'Alex Mwangi', role: 'admin' };

  const [settings, setSettings] = useState({
    platformName: '',
    supportEmail: '',
    maintenanceMode: 'Disabled'
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await api.get('/settings');
        setSettings(res.data);
      } catch (error) {
        console.error("Error fetching settings:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await api.put('/settings', settings);
      alert('Settings saved successfully!');
    } catch (error) {
      console.error(error);
      alert('Failed to save settings');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[url('https://images.unsplash.com/photo-1557682250-33bd709cbe85?q=80&w=2029&auto=format&fit=crop')] bg-cover bg-center bg-fixed flex flex-col lg:flex-row">
      <Sidebar role="admin" user={user} />
      <div className="flex-1 w-full min-w-0 p-4 lg:p-6 overflow-y-auto h-screen">
        <div className="flex items-center gap-4 mb-6">
          <button onClick={() => navigate('/admin/dashboard')} className="bg-white/80 p-2 rounded-full hover:bg-white transition shadow-sm shrink-0">
            <ArrowLeft className="w-5 h-5 text-slate-700" />
          </button>
          <h1 className="text-xl lg:text-2xl font-bold text-slate-800 flex items-center gap-2 truncate">
            <SettingsIcon className="w-6 h-6 text-cyan-500 shrink-0" /> Platform Settings
          </h1>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center h-64 text-cyan-500">
            <Loader2 className="w-8 h-8 animate-spin" />
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 max-w-3xl">
            <h2 className="text-lg font-bold text-slate-800 mb-4">General Configuration</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Platform Name</label>
                <input 
                  type="text" 
                  value={settings.platformName} 
                  onChange={(e) => setSettings({...settings, platformName: e.target.value})}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-cyan-500 bg-slate-50" 
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Support Email</label>
                <input 
                  type="email" 
                  value={settings.supportEmail} 
                  onChange={(e) => setSettings({...settings, supportEmail: e.target.value})}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-cyan-500 bg-slate-50" 
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Maintenance Mode</label>
                <select 
                  value={settings.maintenanceMode} 
                  onChange={(e) => setSettings({...settings, maintenanceMode: e.target.value})}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-cyan-500 bg-slate-50"
                >
                  <option value="Disabled">Disabled</option>
                  <option value="Enabled">Enabled</option>
                </select>
              </div>
              <button 
                onClick={handleSave} 
                disabled={isSaving}
                className="bg-cyan-500 text-white px-6 py-2 rounded-xl font-medium shadow-md hover:bg-cyan-600 transition flex items-center justify-center gap-2 mt-4 min-w-[140px]"
              >
                {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} 
                {isSaving ? 'Saving...' : 'Save Settings'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminSettings;