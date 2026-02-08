
import React, { useState, useEffect } from 'react';
import { fetchAllAppointments, updateAppointmentStatus, deleteAppointment } from '../api';
import { Appointment } from '../types';
import { Calendar, Clock, CheckCircle, XCircle, Trash2, Loader2, Filter, Activity } from 'lucide-react';

const AdminAppointments: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');

  const loadData = async () => {
    setLoading(true);
    const data = await fetchAllAppointments();
    setAppointments(data);
    setLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  const handleStatus = async (id: string, status: any) => {
    await updateAppointmentStatus(id, { status });
    loadData();
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Remove appointment record?")) {
      await deleteAppointment(id);
      loadData();
    }
  };

  const filtered = appointments.filter(a => filter === 'ALL' || a.status === filter);

  if (loading) return <div className="h-full flex items-center justify-center"><Loader2 className="animate-spin text-emerald-600" size={48} /></div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Visit Management</h1>
          <p className="text-slate-500 font-medium">Monitor and regulate all hospital appointments.</p>
        </div>
        <div className="flex bg-white p-1 rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
           {['ALL', 'PENDING', 'APPROVED', 'COMPLETED'].map(f => (
             <button 
              key={f} onClick={() => setFilter(f)}
              className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                filter === f ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'
              }`}
             >
               {f}
             </button>
           ))}
        </div>
      </div>

      <div className="bg-white rounded-[3rem] border border-slate-100 shadow-2xl overflow-hidden">
         <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50/50 border-b border-slate-100">
               <tr>
                  <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Patient Details</th>
                  <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Department</th>
                  <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Date & Time</th>
                  <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Current Status</th>
                  <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
               </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
               {filtered.map(app => (
                 <tr key={app.id} className="hover:bg-slate-50/30 transition-colors group">
                    <td className="px-8 py-6">
                       <p className="font-black text-slate-900">Patient #{app.patientId}</p>
                       <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Reason: {app.reason?.slice(0, 20)}...</p>
                    </td>
                    <td className="px-8 py-6 font-bold text-slate-600">{app.department}</td>
                    <td className="px-8 py-6 font-bold text-slate-500">{app.date} @ {app.time}</td>
                    <td className="px-8 py-6">
                       <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest ${
                         app.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-700' : 
                         app.status === 'COMPLETED' ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700'
                       }`}>
                          {app.status}
                       </span>
                    </td>
                    <td className="px-8 py-6 text-right">
                       <div className="flex items-center justify-end gap-2">
                          {app.status === 'PENDING' && (
                             <button onClick={() => handleStatus(app.id, 'APPROVED')} className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl hover:bg-emerald-600 hover:text-white transition-all"><CheckCircle size={18} /></button>
                          )}
                          <button onClick={() => handleDelete(app.id)} className="p-2.5 bg-red-50 text-red-600 rounded-xl hover:bg-red-600 hover:text-white transition-all"><Trash2 size={18} /></button>
                       </div>
                    </td>
                 </tr>
               ))}
            </tbody>
         </table>
         {filtered.length === 0 && <div className="py-24 text-center text-slate-300 italic">No appointments match the criteria.</div>}
      </div>
    </div>
  );
};

export default AdminAppointments;
