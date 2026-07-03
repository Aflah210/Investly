import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { logout, updateVirtualBalance } from '../store/authSlice';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Dropdown from '../components/ui/Dropdown';
import { toast } from '../components/ui/Toast';
import { 
  IoPerson, 
  IoLockClosed, 
  IoNotifications, 
  IoSparkles, 
  IoShield, 
  IoTrash, 
  IoDownload, 
  IoRefresh 
} from 'react-icons/io5';

const Settings = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector(state => state.auth);

  const [activeTab, setActiveTab] = useState('profile');
  
  // Profile state
  const [profileName, setProfileName] = useState(user?.name || 'Aflah Haami');
  const [profileEmail, setProfileEmail] = useState(user?.email || 'aflah@investly.in');
  const [profileLoading, setProfileLoading] = useState(false);

  // Security state
  const [currPassword, setCurrPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [securityLoading, setSecurityLoading] = useState(false);

  // AI preference state
  const [selectedModel, setSelectedModel] = useState('gemini-1.5-pro');

  const handleUpdateProfile = (e) => {
    e.preventDefault();
    setProfileLoading(true);
    setTimeout(() => {
      setProfileLoading(false);
      toast.success("Profile details updated successfully (Simulated).");
    }, 1000);
  };

  const handleUpdatePassword = (e) => {
    e.preventDefault();
    if (!newPassword.trim()) {
      toast.error("Password cannot be blank.");
      return;
    }
    setSecurityLoading(true);
    setTimeout(() => {
      setSecurityLoading(false);
      setCurrPassword('');
      setNewPassword('');
      toast.success("Password updated successfully (Simulated).");
    }, 1000);
  };

  const handleExportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({
      user,
      exportTimestamp: new Date().toISOString(),
      platform: 'Investly Premium Virtual Stock Engine'
    }, null, 2));
    
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `Investly_Profile_Dump_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    document.body.removeChild(downloadAnchor);
    toast.success("Successfully exported profile credentials JSON.");
  };

  const handleDeleteAccount = () => {
    if (!window.confirm("WARNING: This will permanently delete your Investly virtual account and clear all session data. This cannot be undone. Proceed?")) return;
    
    localStorage.removeItem('token');
    dispatch(logout());
    toast.error("Account session purged successfully.");
    navigate('/login');
  };

  const tabs = [
    { id: 'profile', label: 'User Profile', icon: IoPerson },
    { id: 'security', label: 'Security & Access', icon: IoLockClosed },
    { id: 'notifications', label: 'Alert Parameters', icon: IoNotifications },
    { id: 'ai', label: 'AI Customization', icon: IoSparkles },
    { id: 'system', label: 'Danger Zone & System', icon: IoShield }
  ];

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto select-none">
      
      {/* Title */}
      <div>
        <h1 className="text-3xl font-black text-text-primary tracking-tight">System Settings</h1>
        <p className="text-muted text-sm mt-1">Configure profile thresholds, AI models and system credentials.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        
        {/* Left Nav menu */}
        <div className="md:col-span-1 flex flex-col gap-1.5">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-3 text-xs font-bold uppercase tracking-wider rounded-lg transition-all text-left cursor-pointer ${
                  isActive 
                    ? 'bg-card-bg text-primary-accent border-l-2 border-primary-accent' 
                    : 'text-muted hover:text-text-primary hover:bg-card-bg/30'
                }`}
              >
                <Icon className="w-4.5 h-4.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Right Settings Pane */}
        <div className="md:col-span-3 space-y-6">
          
          {/* PROFILE SETTINGS */}
          {activeTab === 'profile' && (
            <Card title="User Information" subtitle="Update basic profile credentials">
              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input 
                    label="Full Name"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    disabled={profileLoading}
                  />
                  <Input 
                    label="Email Address"
                    type="email"
                    value={profileEmail}
                    onChange={(e) => setProfileEmail(e.target.value)}
                    disabled={profileLoading}
                  />
                </div>
                <div className="flex justify-end pt-2">
                  <Button type="submit" isLoading={profileLoading}>
                    Save Profile changes
                  </Button>
                </div>
              </form>
            </Card>
          )}

          {/* SECURITY SETTINGS */}
          {activeTab === 'security' && (
            <Card title="Account Password" subtitle="Change credentials">
              <form onSubmit={handleUpdatePassword} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input 
                    label="Current Password"
                    type="password"
                    placeholder="••••••••"
                    value={currPassword}
                    onChange={(e) => setCurrPassword(e.target.value)}
                    disabled={securityLoading}
                  />
                  <Input 
                    label="New Password"
                    type="password"
                    placeholder="••••••••"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    disabled={securityLoading}
                  />
                </div>
                <div className="flex justify-end pt-2">
                  <Button type="submit" isLoading={securityLoading}>
                    Modify Password
                  </Button>
                </div>
              </form>
            </Card>
          )}

          {/* ALERTS PARAMETERS */}
          {activeTab === 'notifications' && (
            <Card title="System Alerts" subtitle="Select notification preferences">
              <div className="space-y-4">
                {[
                  { id: '1', title: 'Real-time AI Trade Alerts', desc: 'Notify immediately when an asset hits a buy/sell indicator threshold.' },
                  { id: '2', title: 'Daily Market Ledger Digests', desc: 'Receive daily summary ledger logs updates directly in notifications dropdown.' },
                  { id: '3', title: 'Volume and Technical Breakouts', desc: 'Alert when a watchlisted stock experiences anomalous volume deviations.' }
                ].map((item) => (
                  <label key={item.id} className="flex gap-4 p-3 hover:bg-secondary-bg/30 border border-border-color/10 rounded-lg cursor-pointer transition-colors">
                    <input 
                      type="checkbox" 
                      defaultChecked 
                      className="accent-primary-accent mt-1" 
                    />
                    <div>
                      <p className="text-xs font-bold text-text-primary">{item.title}</p>
                      <p className="text-[10.5px] text-muted font-medium mt-0.5 leading-relaxed">{item.desc}</p>
                    </div>
                  </label>
                ))}
              </div>
            </Card>
          )}

          {/* AI CUSTOMIZATION */}
          {activeTab === 'ai' && (
            <Card title="AI Agent Engine Configuration" subtitle="Select model interfaces">
              <div className="space-y-4">
                <div className="max-w-md">
                  <Dropdown 
                    label="Select LLM model"
                    options={[
                      { value: 'gemini-1.5-pro', label: 'Gemini 1.5 Pro (Recommended)' },
                      { value: 'gemini-1.5-flash', label: 'Gemini 1.5 Flash' },
                      { value: 'gemini-1.0-pro', label: 'Gemini 1.0 Pro' }
                    ]}
                    value={selectedModel}
                    onChange={(val) => {
                      setSelectedModel(val);
                      toast.success(`Switched AI Model preference to ${val}.`);
                    }}
                  />
                </div>
                <div className="p-3 bg-secondary-bg/40 border border-border-color/30 rounded-lg">
                  <p className="text-[10px] font-bold text-secondary-accent uppercase tracking-wider">Agent Parameter Stats</p>
                  <p className="text-[11px] text-muted leading-relaxed font-medium mt-1">
                    Pro model allows thorough scanning and complex calculations; Flash is optimized for ultra-fast, lightweight summaries.
                  </p>
                </div>
              </div>
            </Card>
          )}

          {/* SYSTEM DANGER ZONE */}
          {activeTab === 'system' && (
            <div className="space-y-6">
              
              {/* Backups */}
              <Card title="System Utility Tasks" subtitle="Export data logs">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-3 bg-secondary-bg/30 border border-border-color/20 rounded-lg gap-4">
                  <div>
                    <p className="text-xs font-bold text-text-primary">Profile Data Backup</p>
                    <p className="text-[10.5px] text-muted font-medium mt-0.5 leading-relaxed">Save user configs, balances, and history dumps to a local JSON file.</p>
                  </div>
                  <Button variant="secondary" size="sm" onClick={handleExportData} icon={IoDownload}>
                    Export Data Profile
                  </Button>
                </div>
              </Card>

              {/* Danger */}
              <Card title="Account Maintenance Operations" subtitle="Danger actions" className="border border-negative/30">
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-3 bg-negative/5 border border-negative/10 rounded-lg gap-4">
                    <div>
                      <p className="text-xs font-bold text-text-primary">Purge Virtual Session</p>
                      <p className="text-[10.5px] text-muted font-medium mt-0.5 leading-relaxed">Permanently logs out and wipes local storage tokens.</p>
                    </div>
                    <Button variant="danger" size="sm" onClick={handleDeleteAccount} icon={IoTrash}>
                      Purge Credentials
                    </Button>
                  </div>
                </div>
              </Card>

            </div>
          )}

        </div>

      </div>

    </div>
  );
};

export default Settings;
