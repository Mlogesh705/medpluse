
import React, { useState, useEffect } from 'react';
import { fetchDoctorStats, fetchUserAppointments } from '../api';
import { User, Appointment } from '../types';
import { 
  Users, 
  Calendar, 
  Activity, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  Loader2,
  ArrowRight
} from 'lucide-react';
import { Link } from 'react-router-dom';

interface Props { user: User; }

const DashboardDoctor: React.FC<Props> = ({ user }) => {
  const [stats, setStats] = useState<any>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [statsData, appData] = await Promise.all([
          fetchDoctorStats(user.id),
          fetchUserAppointments(user.id, 'DOCTOR')
        ]);
        setStats(statsData);
        setAppointments(appData);
      } catch (e) {
        console.error("Dashboard failed to load");
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [user.id]);

  if (loading) return <div className="h-full flex items-center justify-center"><Loader2 className="animate-spin text-emerald-600" size={48} /></div>;

  const todayStr = new Date().toISOString().split('T')[0];
  const todayApps = appointments.filter(a => a.date === todayStr);
  const pendingApps = appointments.filter(a => a.status === 'PENDING');

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Doctor Portal</h1>
          <p className="text-slate-500 font-medium">Welcome back, {user.name}. Here is your schedule today.</p>
        </div>
        <div className="flex items-center gap-3">
           <span className="bg-emerald-100 text-emerald-700 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest">Active Shift</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-xl flex items-center gap-6">
           <div className="p-4 bg-blue-50 text-blue-600 rounded-2xl"><Users size={32} /></div>
           <div>
              <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Assigned Patients</p>
              <p className="text-3xl font-black text-slate-800">{stats?.totalPatients || 0}</p>
           </div>
        </div>
        <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-xl flex items-center gap-6">
           <div className="p-4 bg-purple-50 text-purple-600 rounded-2xl"><Calendar size={32} /></div>
           <div>
              <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Today's Visits</p>
              <p className="text-3xl font-black text-slate-800">{todayApps.length}</p>
           </div>
        </div>
        <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-xl flex items-center gap-6">
           <div className="p-4 bg-amber-50 text-amber-600 rounded-2xl"><AlertCircle size={32} /></div>
           <div>
              <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Pending Requests</p>
              <p className="text-3xl font-black text-slate-800">{pendingApps.length}</p>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-[2.5rem] border border-slate-100 shadow-2xl overflow-hidden">
           <div className="p-8 border-b border-slate-50 flex items-center justify-between bg-slate-50/30">
              <h3 className="text-xl font-black text-slate-800">Today's Appointments</h3>
              <Link to="/schedule" className="text-xs font-black text-emerald-600 uppercase tracking-widest hover:underline">View Full Schedule</Link>
           </div>
           <div className="divide-y divide-slate-50">
              {todayApps.length === 0 ? (
                <div className="p-20 text-center text-slate-300 italic font-medium">No appointments scheduled for today.</div>
              ) : (
                todayApps.map(app => (
                  <div key={app.id} className="p-8 flex items-center justify-between hover:bg-slate-50/50 transition-colors">
                     <div className="flex items-center gap-6">
                        <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center font-black text-slate-400 text-xl">
                           {app.time.charAt(0)}
                        </div>
                        <div>
                           <h4 className="font-black text-slate-900 leading-tight">Patient #{app.patientId}</h4>
                           <p className="text-sm text-slate-500 font-medium flex items-center gap-2 mt-1">
                              <Clock size={14} /> {app.time}
                           </p>
                        </div>
                     </div>
                     <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest ${
                        app.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
                     }`}>
                        {app.status}
                     </span>
                  </div>
                ))
              )}
           </div>
        </div>

        <div className="space-y-6">
           <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white shadow-3xl">
              <Activity size={32} className="text-emerald-400 mb-6" />
              <h3 className="text-xl font-black mb-2">Physician Quick Start</h3>
              <p className="text-slate-400 text-sm font-medium mb-8 leading-relaxed">Need to log a quick diagnosis or update patient vitals from a walk-in?</p>
              <Link to="/assigned-patients" className="block w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black py-4 rounded-2xl text-center transition-all shadow-xl shadow-emerald-500/20 active:scale-95">
                 Manage Records
              </Link>
           </div>

           <div className="bg-white border border-slate-100 rounded-[2.5rem] p-8 shadow-xl">
              <h4 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-6">Department Metrics</h4>
              <div className="space-y-4">
                 <div className="flex justify-between items-center text-sm">
                    <span className="font-bold text-slate-600">Bed Occupancy</span>
                    <span className="font-black text-slate-900">84%</span>
                 </div>
                 <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-blue-500 h-full w-[84%]"></div>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardDoctor;
