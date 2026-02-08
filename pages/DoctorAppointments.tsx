
import React, { useState, useEffect } from 'react';
import { fetchUserAppointments, updateAppointmentStatus, deleteAppointment } from '../api';
import { User, Appointment } from '../types';
import { 
  Calendar, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Loader2,
  Search,
  Activity,
  Trash2,
  ClipboardList,
  Save,
  X,
  ChevronRight,
  Edit3,
  Stethoscope,
  Info
} from 'lucide-react';

interface Props { user: User; }

const DoctorAppointments: React.FC<Props> = ({ user }) => {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'PENDING' | 'APPROVED' | 'COMPLETED' | 'CANCELLED'>('PENDING');
  const [searchQuery, setSearchQuery] = useState('');
  const [processingId, setProcessingId] = useState<string | null>(null);
  
  // Modals
  const [selectedApp, setSelectedApp] = useState<any | null>(null);
  const [isConsultModalOpen, setIsConsultModalOpen] = useState(false);
  const [isRescheduleModalOpen, setIsRescheduleModalOpen] = useState(false);
  
  // Form Data
  const [consultData, setConsultData] = useState({ notes: '', vitals: '' });
  const [rescheduleData, setRescheduleData] = useState({ date: '', time: '' });

  const loadApps = async () => {
    setLoading(true);
    try {
      const data = await fetchUserAppointments(user.id, 'DOCTOR');
      setAppointments(data);
    } catch (e) {
      console.error("Failed to load schedule");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadApps(); }, [user.id]);

  const handleStatusChange = async (appId: string, status: string) => {
    setProcessingId(appId);
    try {
      await updateAppointmentStatus(appId, { status });
      await loadApps();
    } finally {
      setProcessingId(null);
    }
  };

  const handleOpenConsultation = (app: any) => {
    setSelectedApp(app);
    setConsultData({ notes: app.notes || '', vitals: app.vitals || '' });
    setIsConsultModalOpen(true);
  };

  const handleOpenReschedule = (app: any) => {
    setSelectedApp(app);
    setRescheduleData({ date: app.date, time: app.time });
    setIsRescheduleModalOpen(true);
  };

  const handleSaveConsultation = async () => {
    if (!selectedApp) return;
    setProcessingId(selectedApp.id);
    try {
      await updateAppointmentStatus(selectedApp.id, { 
        status: 'COMPLETED',
        notes: consultData.notes,
        vitals: consultData.vitals
      });
      setIsConsultModalOpen(false);
      await loadApps();
    } finally {
      setProcessingId(null);
    }
  };

  const handleSaveReschedule = async () => {
    if (!selectedApp) return;
    setProcessingId(selectedApp.id);
    try {
      await updateAppointmentStatus(selectedApp.id, { 
        date: rescheduleData.date,
        time: rescheduleData.time,
        status: 'APPROVED'
      });
      setIsRescheduleModalOpen(false);
      await loadApps();
    } finally {
      setProcessingId(null);
    }
  };

  const handleDelete = async (appId: string) => {
    if (!window.confirm("Remove this appointment from your schedule permanently?")) return;
    setProcessingId(appId);
    try {
      await deleteAppointment(appId);
      await loadApps();
    } finally {
      setProcessingId(null);
    }
  };

  const filteredApps = appointments.filter(a => {
    const matchesStatus = a.status === activeTab;
    const matchesSearch = (a.patientName || '').toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (a.reason || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-700 max-w-7xl mx-auto">
      {/* Header with Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tighter">Medical Schedule</h1>
          <p className="text-slate-500 font-medium">Coordinate visits and finalize clinical findings.</p>
        </div>
        
        <div className="flex flex-col sm:flex-row items-center gap-4">
           <div className="relative w-full sm:w-80">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="Find patient or symptom..."
                className="w-full pl-12 pr-6 py-3.5 bg-white border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all font-bold text-slate-700"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
           </div>
           
           <div className="bg-white p-1 rounded-2xl border border-slate-200 shadow-sm flex overflow-hidden">
              {(['PENDING', 'APPROVED', 'COMPLETED', 'CANCELLED'] as const).map(status => (
                <button
                 key={status}
                 onClick={() => setActiveTab(status)}
                 className={`px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                   activeTab === status ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'
                 }`}
                >
                  {status}
                </button>
              ))}
           </div>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
         {[
           { label: 'Pending', count: appointments.filter(a => a.status === 'PENDING').length, color: 'text-amber-600', bg: 'bg-amber-50' },
           { label: 'Upcoming', count: appointments.filter(a => a.status === 'APPROVED').length, color: 'text-blue-600', bg: 'bg-blue-50' },
           { label: 'Finished', count: appointments.filter(a => a.status === 'COMPLETED').length, color: 'text-emerald-600', bg: 'bg-emerald-50' },
           { label: 'Cancelled', count: appointments.filter(a => a.status === 'CANCELLED').length, color: 'text-red-600', bg: 'bg-red-50' },
         ].map((stat, i) => (
           <div key={i} className={`${stat.bg} ${stat.color} p-4 rounded-2xl border border-slate-100 flex items-center justify-between`}>
              <span className="text-[10px] font-black uppercase tracking-widest">{stat.label}</span>
              <span className="text-xl font-black">{stat.count}</span>
           </div>
         ))}
      </div>

      {/* Schedule List */}
      <div className="grid grid-cols-1 gap-6">
        {loading ? (
          <div className="py-20 flex flex-col items-center gap-4 text-slate-300">
             <Loader2 className="animate-spin" size={48} />
             <p className="font-black uppercase tracking-widest text-xs">Syncing Queue...</p>
          </div>
        ) : filteredApps.length === 0 ? (
          <div className="bg-white rounded-[3rem] border-2 border-dashed border-slate-100 p-32 text-center">
             <Calendar size={64} className="text-slate-100 mx-auto mb-6" />
             <p className="text-slate-300 font-black uppercase tracking-widest text-sm">No appointments in this category</p>
          </div>
        ) : (
          filteredApps.map(app => (
            <div key={app.id} className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/40 hover:border-emerald-200 transition-all p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-10 group relative overflow-hidden">
               <div className="absolute top-0 left-0 w-1.5 h-full bg-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
               
               <div className="flex items-center gap-8">
                  <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center font-black text-slate-300 text-3xl group-hover:text-emerald-500 transition-colors">
                     {app.patientName.charAt(0)}
                  </div>
                  <div className="space-y-1">
                     <h3 className="text-2xl font-black text-slate-900 tracking-tight">{app.patientName}</h3>
                     <div className="flex items-center gap-4 text-slate-400 font-bold text-xs uppercase tracking-widest">
                        <div className="flex items-center gap-1.5"><Calendar size={14} className="text-emerald-500" /> {app.date}</div>
                        <div className="flex items-center gap-1.5"><Clock size={14} className="text-blue-500" /> {app.time}</div>
                     </div>
                  </div>
               </div>

               <div className="flex-1 lg:max-w-md">
                  <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1.5 flex items-center gap-2">
                     <Info size={12} /> Chief Complaint
                  </p>
                  <p className="text-slate-700 font-medium leading-relaxed">"{app.reason || 'General wellness exam.'}"</p>
               </div>

               <div className="flex items-center gap-3 shrink-0">
                  {app.status === 'PENDING' && (
                    <>
                       <button 
                        onClick={() => handleStatusChange(app.id, 'APPROVED')}
                        disabled={processingId === app.id}
                        className="bg-emerald-600 text-white hover:bg-emerald-700 px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-lg flex items-center gap-2"
                       >
                          {processingId === app.id ? <Loader2 className="animate-spin" size={16} /> : <CheckCircle size={16} />}
                          Confirm
                       </button>
                       <button 
                        onClick={() => handleStatusChange(app.id, 'CANCELLED')}
                        disabled={processingId === app.id}
                        className="p-4 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white rounded-2xl transition-all border border-red-100"
                       >
                          <XCircle size={18} />
                       </button>
                    </>
                  )}

                  {app.status === 'APPROVED' && (
                    <>
                       <button 
                        onClick={() => handleOpenConsultation(app)}
                        disabled={processingId === app.id}
                        className="bg-slate-900 text-white hover:bg-emerald-600 px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-xl flex items-center gap-2 group/btn"
                       >
                          <Stethoscope size={16} />
                          Examine
                          <ChevronRight size={16} className="group-hover/btn:translate-x-1 transition-transform" />
                       </button>
                       <button 
                        onClick={() => handleOpenReschedule(app)}
                        className="p-4 bg-slate-50 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-2xl transition-all"
                        title="Reschedule"
                       >
                          <Edit3 size={18} />
                       </button>
                    </>
                  )}

                  {app.status === 'COMPLETED' && (
                    <button onClick={() => handleOpenConsultation(app)} className="bg-slate-50 text-slate-400 hover:text-slate-900 px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all border border-slate-100 flex items-center gap-2">
                       <ClipboardList size={16} />
                       View Notes
                    </button>
                  )}

                  {app.status === 'CANCELLED' && (
                    <button 
                      onClick={() => handleDelete(app.id)}
                      className="p-4 bg-slate-50 text-slate-300 hover:text-red-600 rounded-2xl transition-all"
                    >
                       <Trash2 size={18} />
                    </button>
                  )}
               </div>
            </div>
          ))
        )}
      </div>

      {/* Consultation Modal */}
      {isConsultModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm animate-in fade-in">
           <div className="bg-white w-full max-w-3xl rounded-[3rem] shadow-3xl overflow-hidden animate-in slide-in-from-bottom-12">
              <div className="p-10 border-b border-slate-50 flex items-center justify-between bg-slate-50/20">
                 <div className="flex items-center gap-4">
                    <div className="p-4 bg-emerald-600 text-white rounded-2xl shadow-xl"><Activity size={24} /></div>
                    <div>
                       <h3 className="text-2xl font-black text-slate-900 tracking-tight">Visit Record: {selectedApp?.patientName}</h3>
                       <p className="text-sm text-slate-500 font-medium">{selectedApp?.date} @ {selectedApp?.time}</p>
                    </div>
                 </div>
                 <button onClick={() => setIsConsultModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full"><X size={24}/></button>
              </div>
              <div className="p-10 space-y-8">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Vital Signs</label>
                       <input 
                        type="text" 
                        placeholder="BP: 120/80, HR: 72, Temp: 98.6"
                        className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:border-emerald-500 font-bold"
                        value={consultData.vitals}
                        onChange={e => setConsultData({...consultData, vitals: e.target.value})}
                       />
                    </div>
                    <div className="p-4 bg-blue-50 text-blue-700 rounded-2xl flex items-center gap-3">
                       <Info size={20} />
                       <p className="text-[10px] font-black uppercase tracking-widest">Saved to Electronic Health Record</p>
                    </div>
                 </div>
                 <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Physician Findings & Prescription</label>
                    <textarea 
                      placeholder="Symptoms, Diagnosis, and Treatment plan..."
                      className="w-full p-8 bg-slate-50 border border-slate-100 rounded-[2rem] min-h-[220px] outline-none focus:border-emerald-500 font-bold text-slate-800 leading-relaxed"
                      value={consultData.notes}
                      onChange={e => setConsultData({...consultData, notes: e.target.value})}
                    />
                 </div>
                 <div className="pt-6 flex gap-4">
                    <button onClick={() => setIsConsultModalOpen(false)} className="flex-1 py-6 bg-slate-100 text-slate-600 font-black rounded-3xl hover:bg-slate-200">Close</button>
                    {selectedApp?.status !== 'COMPLETED' && (
                      <button 
                        onClick={handleSaveConsultation}
                        disabled={processingId === selectedApp?.id}
                        className="flex-[2] py-6 bg-emerald-600 text-white font-black rounded-3xl shadow-xl hover:bg-emerald-700 flex items-center justify-center gap-3 uppercase tracking-widest text-sm"
                      >
                         {processingId === selectedApp?.id ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
                         Finalize Visit
                      </button>
                    )}
                 </div>
              </div>
           </div>
        </div>
      )}

      {/* Reschedule Modal */}
      {isRescheduleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm animate-in fade-in">
           <div className="bg-white w-full max-w-md rounded-[3rem] shadow-3xl overflow-hidden animate-in zoom-in-95">
              <div className="p-10 border-b border-slate-50 text-center">
                 <h3 className="text-2xl font-black text-slate-900 tracking-tight">Reschedule Visit</h3>
                 <p className="text-sm text-slate-500 font-medium">Updating {selectedApp?.patientName}'s session.</p>
              </div>
              <div className="p-10 space-y-6">
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">New Date</label>
                    <input type="date" className="w-full px-6 py-4 bg-slate-50 border rounded-2xl font-bold" value={rescheduleData.date} onChange={e => setRescheduleData({...rescheduleData, date: e.target.value})} />
                 </div>
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">New Time</label>
                    <input type="time" className="w-full px-6 py-4 bg-slate-50 border rounded-2xl font-bold" value={rescheduleData.time} onChange={e => setRescheduleData({...rescheduleData, time: e.target.value})} />
                 </div>
                 <div className="pt-6 flex flex-col gap-3">
                    <button 
                      onClick={handleSaveReschedule}
                      disabled={processingId === selectedApp?.id}
                      className="w-full py-5 bg-slate-900 text-white font-black rounded-3xl hover:bg-slate-800 transition-all shadow-xl"
                    >
                       {processingId === selectedApp?.id ? <Loader2 className="animate-spin" size={18} /> : 'Apply Schedule Update'}
                    </button>
                    <button onClick={() => setIsRescheduleModalOpen(false)} className="w-full py-4 text-slate-400 font-bold text-xs uppercase tracking-widest">Cancel</button>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default DoctorAppointments;
