
import React, { useState, useEffect } from 'react';
import { fetchUserAppointments, fetchNotifications, fetchBills, getDailyAdvice, fetchRecords, getHealthInsights } from '../api';
import { User, AppointmentStatus, MedicalRecord } from '../types';
import { 
  Calendar, FileText, Activity, CreditCard, Bell, 
  PlusCircle, ArrowRight, Loader2, Video, 
  Droplets, Footprints, Moon, Weight, Pill, Sparkles, Brain, HeartPulse, AlertTriangle
} from 'lucide-react';
// Corrected import source for Link
import { Link } from 'react-router-dom';

interface Props {
  user: User;
}

const DashboardPatient: React.FC<Props> = ({ user }) => {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [notifications, setNotifs] = useState<any[]>([]);
  const [bills, setBills] = useState<any[]>([]);
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [advice, setAdvice] = useState<string>('Loading...');
  const [insights, setInsights] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [apps, nots, bils, recs, aiAdvice] = await Promise.all([
          fetchUserAppointments(user.id, 'PATIENT'),
          fetchNotifications(user.id),
          fetchBills(user.id),
          fetchRecords(user.id),
          getDailyAdvice(user.name)
        ]);
        setAppointments(apps);
        setNotifs(nots);
        setBills(bils);
        setRecords(recs);
        setAdvice(aiAdvice);
        
        if (recs.length > 0) {
          const historyText = recs.map(r => r.diagnosis).join(', ');
          getHealthInsights(historyText).then(setInsights);
        }
      } catch (e) {
        console.error("Dashboard failed to load fully.");
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [user.id, user.name]);

  if (loading) return (
    <div className="h-full flex flex-col items-center justify-center gap-4">
      <Loader2 className="animate-spin text-emerald-600" size={60} />
      <p className="font-bold text-slate-400 animate-pulse tracking-widest text-xs uppercase">Syncing Health Data...</p>
    </div>
  );

  const upcoming = appointments.filter(a => a.status === 'PENDING' || a.status === 'APPROVED');
  const unpaidTotal = bills.filter(b => b.status === 'UNPAID').reduce((acc, b) => acc + b.totalAmount, 0);

  return (
    <div className="space-y-10 pb-20 animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      {/* Header with SOS */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
        <div className="space-y-1">
          <h1 className="text-5xl font-black text-slate-900 tracking-tighter">Health <span className="text-emerald-600">Hub</span></h1>
          <p className="text-slate-500 font-medium text-lg">Personalized care & insights for <span className="text-slate-900 font-bold">{user.name}</span>.</p>
        </div>
        
        <div className="flex items-center gap-4">
           <button className="flex items-center gap-3 bg-red-50 hover:bg-red-100 text-red-600 px-6 py-4 rounded-3xl font-black border-2 border-red-100 transition-all active:scale-95 group">
              <div className="w-10 h-10 bg-red-600 text-white rounded-2xl flex items-center justify-center shadow-lg group-hover:animate-pulse">
                <AlertTriangle size={20} />
              </div>
              <div className="text-left leading-tight">
                <p className="text-xs uppercase tracking-widest">Emergency</p>
                <p className="text-sm">Quick SOS</p>
              </div>
           </button>
           <Link to="/book" className="flex items-center gap-3 bg-slate-900 hover:bg-slate-800 text-white px-8 py-5 rounded-[2.5rem] font-black transition-all shadow-2xl hover:scale-[1.02] active:scale-95">
             <PlusCircle size={24} />
             Book New Visit
           </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* Main Column */}
        <div className="lg:col-span-8 space-y-10">
          
          {/* Smart Vitals Board */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { icon: <Footprints size={22} />, label: 'Steps', val: '9,120', unit: 'steps', color: 'bg-blue-600', sub: 'Goal: 10k' },
              { icon: <HeartPulse size={22} />, label: 'Pulse', val: '74', unit: 'bpm', color: 'bg-rose-600', sub: 'Resting' },
              { icon: <Droplets size={22} />, label: 'Water', val: '2.4', unit: 'liters', color: 'bg-cyan-500', sub: 'Goal: 3.5' },
              { icon: <Moon size={22} />, label: 'Sleep', val: '7.2', unit: 'hours', color: 'bg-indigo-600', sub: '92% Quality' },
            ].map((item, idx) => (
              <div key={idx} className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-200/40 group hover:border-emerald-200 transition-all cursor-default">
                <div className="flex items-center gap-3 mb-4">
                  <div className={`p-3 rounded-2xl text-white ${item.color} shadow-lg shadow-inner`}>{item.icon}</div>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{item.label}</span>
                </div>
                <div className="flex items-baseline gap-1">
                   <p className="text-3xl font-black text-slate-800">{item.val}</p>
                   <p className="text-xs font-bold text-slate-400">{item.unit}</p>
                </div>
                <p className="text-[10px] text-slate-400 font-bold mt-2 uppercase">{item.sub}</p>
              </div>
            ))}
          </div>

          {/* AI Health Intelligence (Unique) */}
          <div className="bg-gradient-to-br from-indigo-900 via-indigo-800 to-slate-900 rounded-[3rem] p-10 text-white shadow-3xl relative overflow-hidden group">
             <div className="absolute -top-20 -right-20 w-80 h-80 bg-emerald-500/20 rounded-full blur-3xl group-hover:scale-125 transition-transform duration-1000"></div>
             <div className="relative z-10 space-y-8">
                <div className="flex items-center justify-between">
                   <div className="flex items-center gap-4">
                      <div className="p-4 bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl">
                         <Brain size={32} className="text-emerald-400" />
                      </div>
                      <div>
                         <h3 className="text-2xl font-black tracking-tight">AI Wellness Intelligence</h3>
                         <p className="text-indigo-200 text-sm font-medium">Analyzing history for lifestyle optimization.</p>
                      </div>
                   </div>
                   <div className="px-4 py-2 bg-emerald-500 text-slate-900 rounded-full text-[10px] font-black uppercase tracking-widest animate-pulse">Live Analysis</div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                   {insights.length > 0 ? insights.map((insight, i) => (
                     <div key={i} className="bg-white/5 backdrop-blur-lg border border-white/10 p-6 rounded-[2rem] hover:bg-white/10 transition-colors">
                        <Sparkles size={20} className="text-amber-400 mb-4" />
                        <p className="text-sm font-bold leading-relaxed">{insight.replace(/^\d+\.\s*/, '')}</p>
                     </div>
                   )) : (
                     <div className="col-span-3 flex items-center justify-center py-10 text-indigo-300 font-medium italic opacity-60">
                        Analyzing your medical records for insights...
                     </div>
                   )}
                </div>
             </div>
          </div>

          {/* Visits Table */}
          <div className="bg-white rounded-[3rem] border border-slate-100 shadow-2xl shadow-slate-200/50 overflow-hidden">
             <div className="p-8 border-b border-slate-50 flex items-center justify-between bg-slate-50/50">
                <div className="flex items-center gap-3">
                   <Calendar size={24} className="text-emerald-600" />
                   <h3 className="text-xl font-black text-slate-800">Your Care Timeline</h3>
                </div>
                <Link to="/appointments" className="text-xs font-black text-emerald-600 uppercase tracking-widest hover:underline">View History</Link>
             </div>
             
             <div className="divide-y divide-slate-50">
                {upcoming.length === 0 ? (
                  <div className="p-24 text-center">
                     <Calendar size={48} className="text-slate-200 mx-auto mb-4" />
                     <p className="text-slate-400 font-bold italic">No upcoming visits scheduled.</p>
                  </div>
                ) : (
                  upcoming.map(app => (
                    <div key={app.id} className="p-10 flex flex-col md:flex-row md:items-center justify-between gap-8 hover:bg-slate-50/50 transition-all">
                       <div className="flex items-center gap-8">
                          <div className="w-20 h-20 bg-slate-100 rounded-3xl flex items-center justify-center font-black text-4xl text-slate-300">
                             {app.department.charAt(0)}
                          </div>
                          <div>
                             <h4 className="text-2xl font-black text-slate-900 leading-tight">{app.department}</h4>
                             <div className="flex items-center gap-3 mt-2">
                                <span className="text-slate-500 font-bold text-sm">{app.date}</span>
                                <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                                <span className="text-slate-500 font-bold text-sm">{app.time}</span>
                             </div>
                          </div>
                       </div>
                       <div className="flex items-center gap-4">
                          <span className={`px-6 py-2.5 rounded-2xl text-xs font-black uppercase tracking-widest ${
                            app.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                          }`}>
                            {app.status}
                          </span>
                          {app.status === 'APPROVED' && (
                            <Link to="/virtual-consult" className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-2xl font-black shadow-xl shadow-blue-200 transition-all hover:scale-[1.05]">
                               <Video size={18} />
                               JOIN CALL
                            </Link>
                          )}
                       </div>
                    </div>
                  ))
                )}
             </div>
          </div>
        </div>

        {/* Sidebar Column */}
        <div className="lg:col-span-4 space-y-10">
          
          {/* Smart Meds Cabinet (Unique) */}
          <div className="bg-white rounded-[3rem] p-10 border border-slate-100 shadow-2xl relative overflow-hidden group">
             <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
               <Pill size={120} />
             </div>
             <div className="flex items-center gap-4 mb-10">
                <div className="p-4 bg-purple-100 text-purple-600 rounded-2xl shadow-lg">
                   <Pill size={24} />
                </div>
                <h3 className="text-2xl font-black text-slate-800 tracking-tight">Meds Cabinet</h3>
             </div>

             <div className="space-y-6">
                {records.filter(r => r.prescription && r.prescription !== 'Awaiting doctor review of uploaded file.').length > 0 ? (
                  records.filter(r => r.prescription && r.prescription !== 'Awaiting doctor review of uploaded file.').slice(0, 3).map((rec, i) => (
                    <div key={i} className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100 group/item hover:border-purple-300 transition-all cursor-pointer">
                       <div className="flex items-center justify-between mb-2">
                          <span className="text-[10px] font-black text-purple-600 uppercase tracking-widest">Active RX</span>
                          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                       </div>
                       <p className="text-lg font-black text-slate-900 mb-1">{rec.prescription}</p>
                       <p className="text-xs font-bold text-slate-400 uppercase">{rec.diagnosis}</p>
                    </div>
                  ))
                ) : (
                  <div className="py-10 text-center text-slate-300 font-bold italic">No active prescriptions detected.</div>
                )}
             </div>

             <button className="w-full mt-10 py-5 bg-purple-50 hover:bg-purple-100 text-purple-700 font-black rounded-[2rem] transition-all border-2 border-dashed border-purple-200 text-sm uppercase tracking-widest">
                Refill Request
             </button>
          </div>

          {/* Billing & Wallet */}
          <div className="bg-slate-950 rounded-[3rem] p-10 text-white shadow-3xl relative overflow-hidden">
             <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-blue-500"></div>
             <CreditCard size={40} className="text-emerald-400 mb-8 opacity-50" />
             <p className="text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Unpaid Dues</p>
             <div className="flex items-baseline gap-2">
                <span className="text-5xl font-black">${unpaidTotal.toFixed(2)}</span>
             </div>
             <Link to="/invoices" className="mt-10 block w-full bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-black py-5 rounded-[2rem] text-center transition-all shadow-2xl shadow-emerald-500/30 active:scale-95 text-lg">
                Pay Securely
             </Link>
          </div>

          {/* Daily Advice Bubble */}
          <div className="bg-white rounded-[3rem] p-10 border border-slate-100 shadow-2xl">
             <div className="flex items-center gap-2 mb-6">
                <div className="bg-emerald-100 text-emerald-600 p-2 rounded-lg">
                   <Activity size={16} />
                </div>
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Doc's Daily Note</h4>
             </div>
             <p className="text-xl font-bold italic text-slate-800 leading-relaxed">
               "{advice}"
             </p>
             <div className="mt-8 flex items-center gap-4 border-t border-slate-50 pt-8">
                <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center font-black text-slate-400">S</div>
                <div>
                   <p className="text-sm font-black text-slate-900">Dr. Sarah Smith</p>
                   <p className="text-[10px] text-emerald-600 font-bold uppercase tracking-widest">Chief Medical Officer</p>
                </div>
             </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default DashboardPatient;
