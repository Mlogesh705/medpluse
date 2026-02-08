
import React, { useState, useEffect } from 'react';
import { fetchProfile, updateProfile } from '../api';
import { User } from '../types';
// Added CheckCircle to fix the 'Cannot find name CheckCircle' error
import { UserCircle, Camera, Save, Loader2, ShieldCheck, Mail, Phone, MapPin, Droplets, CheckCircle } from 'lucide-react';

interface Props { user: User; }

const Profile: React.FC<Props> = ({ user }) => {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchProfile(user.id).then(data => {
      setProfile(data);
      setLoading(false);
    });
  }, [user.id]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile(user.id, profile);
      setMessage('Health profile updated successfully!');
      setTimeout(() => setMessage(''), 4000);
      
      // Update local storage identity so header matches
      const saved = localStorage.getItem('hms_auth_user');
      if (saved) {
        const u = JSON.parse(saved);
        u.name = profile.name;
        localStorage.setItem('hms_auth_user', JSON.stringify(u));
      }
    } catch (err) {
      setMessage('System update failed.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="h-full flex items-center justify-center p-20">
      <Loader2 className="animate-spin text-emerald-600" size={48} />
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto space-y-12 animate-in slide-in-from-bottom-8 duration-700 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-5xl font-black text-slate-900 tracking-tighter">Your Profile</h1>
          <p className="text-slate-500 font-medium text-lg">Manage your identity and health credentials.</p>
        </div>
        <div className="flex items-center gap-2 bg-emerald-100 text-emerald-700 px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-[0.2em]">
           <ShieldCheck size={18} />
           Verified Account
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Profile Sidebar */}
        <div className="lg:col-span-4 space-y-8">
          <div className="bg-white p-12 rounded-[4rem] border border-slate-100 shadow-3xl text-center relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-full h-2 bg-emerald-500"></div>
            <div className="relative inline-block mb-8">
              <div className="w-40 h-40 rounded-[3rem] bg-slate-50 flex items-center justify-center text-slate-200 border-8 border-white shadow-2xl transition-transform group-hover:scale-105">
                <UserCircle size={100} />
              </div>
              <button className="absolute -bottom-2 -right-2 p-4 bg-slate-900 text-white rounded-2xl border-4 border-white hover:bg-emerald-600 transition-all shadow-xl active:scale-95">
                <Camera size={20} />
              </button>
            </div>
            <h3 className="text-3xl font-black text-slate-900 tracking-tight">{profile.name}</h3>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-2 italic">MP-IDENTITY: 000{user.id}</p>
            
            <div className="mt-10 grid grid-cols-2 gap-4">
               <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Blood Type</p>
                  <p className="text-xl font-black text-rose-600">{profile.bloodGroup}</p>
               </div>
               <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Status</p>
                  <p className="text-xl font-black text-emerald-600">Active</p>
               </div>
            </div>
          </div>

          <div className="bg-slate-950 p-10 rounded-[3rem] text-white shadow-3xl relative overflow-hidden">
             <div className="relative z-10">
                <h4 className="text-lg font-black tracking-tight mb-4 flex items-center gap-3">
                   <ShieldCheck className="text-emerald-400" />
                   Security Protocol
                </h4>
                <p className="text-slate-400 text-sm leading-relaxed font-medium">
                  Your medical profile is protected via end-to-end hardware encryption. Only you and your assigned physicians can access this data.
                </p>
             </div>
             <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-emerald-500 opacity-5 blur-3xl"></div>
          </div>
        </div>

        {/* Edit Form */}
        <div className="lg:col-span-8 bg-white p-12 md:p-16 rounded-[4rem] border border-slate-100 shadow-3xl">
          <form onSubmit={handleUpdate} className="space-y-10">
            {message && (
              <div className="p-6 bg-emerald-50 text-emerald-700 text-sm font-black rounded-3xl border border-emerald-100 animate-in zoom-in-95 flex items-center gap-3">
                <CheckCircle size={20} />
                {message}
              </div>
            )}
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2 flex items-center gap-2">
                  <UserCircle size={14} className="text-emerald-500" /> Full Name
                </label>
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) => setProfile({...profile, name: e.target.value})}
                  className="w-full px-8 py-5 bg-slate-50 border-2 border-slate-100 rounded-[2rem] outline-none focus:border-emerald-500 transition-all font-bold text-slate-800 text-lg shadow-inner"
                />
              </div>
              <div className="space-y-4 opacity-70 cursor-not-allowed">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2 flex items-center gap-2">
                  <Mail size={14} className="text-slate-400" /> Email (Immutable)
                </label>
                <input
                  type="email"
                  disabled
                  value={profile.email}
                  className="w-full px-8 py-5 bg-slate-100 border-2 border-slate-100 rounded-[2rem] outline-none font-bold text-slate-400 text-lg shadow-inner"
                />
              </div>
              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2 flex items-center gap-2">
                  <Phone size={14} className="text-emerald-500" /> Mobile Number
                </label>
                <input
                  type="tel"
                  value={profile.phone}
                  onChange={(e) => setProfile({...profile, phone: e.target.value})}
                  className="w-full px-8 py-5 bg-slate-50 border-2 border-slate-100 rounded-[2rem] outline-none focus:border-emerald-500 transition-all font-bold text-slate-800 text-lg shadow-inner"
                />
              </div>
              <div className="space-y-4 opacity-70">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2 flex items-center gap-2">
                  <Droplets size={14} className="text-rose-500" /> Blood Group
                </label>
                <input
                  type="text"
                  disabled
                  value={profile.bloodGroup}
                  className="w-full px-8 py-5 bg-slate-100 border-2 border-slate-100 rounded-[2rem] outline-none font-bold text-slate-400 text-lg shadow-inner"
                />
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2 flex items-center gap-2">
                <MapPin size={14} className="text-emerald-500" /> Residential Address
              </label>
              <textarea
                value={profile.address}
                onChange={(e) => setProfile({...profile, address: e.target.value})}
                className="w-full px-10 py-8 bg-slate-50 border-2 border-slate-100 rounded-[3rem] outline-none focus:border-emerald-500 transition-all font-bold text-slate-800 text-lg shadow-inner min-h-[160px] leading-relaxed"
              />
            </div>

            <div className="pt-10 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-4 bg-emerald-600 hover:bg-emerald-700 text-white font-black py-6 px-12 rounded-[2.5rem] transition-all shadow-3xl shadow-emerald-200 active:scale-95 disabled:opacity-50 text-xl"
              >
                {saving ? <Loader2 className="animate-spin" size={24} /> : <Save size={24} />}
                {saving ? 'Syncing Profile' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
