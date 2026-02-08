
import React, { useState, useEffect } from 'react';
import { fetchAllDoctors, addDoctor, deleteUser } from '../api';
import { Doctor } from '../types';
import { DEPARTMENTS } from '../constants';
import { Plus, Trash2, Mail, Stethoscope, Briefcase, Loader2, X, Check } from 'lucide-react';

const AdminDoctors: React.FC = () => {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', department: DEPARTMENTS[0], specialization: '' });

  const loadData = async () => {
    setLoading(true);
    const data = await fetchAllDoctors();
    setDoctors(data);
    setLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await addDoctor(formData);
    setIsModalOpen(false);
    loadData();
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Remove this doctor from system?")) {
      await deleteUser(id);
      loadData();
    }
  };

  if (loading) return <div className="h-full flex items-center justify-center"><Loader2 className="animate-spin text-emerald-600" size={48} /></div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Staff Management</h1>
          <p className="text-slate-500 font-medium">Onboard and manage hospital physicians.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-3 bg-slate-900 text-white px-8 py-4 rounded-2xl font-black transition-all hover:bg-emerald-600 shadow-xl"
        >
          <Plus size={20} />
          Add Doctor
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {doctors.map(doc => (
          <div key={doc.id} className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-xl group relative overflow-hidden">
             <div className="flex items-center gap-6 mb-8">
                <div className="w-20 h-20 bg-emerald-50 rounded-3xl flex items-center justify-center text-3xl font-black text-emerald-300 border-4 border-white shadow-lg uppercase">
                   {doc.name.charAt(0)}
                </div>
                <div>
                   <h3 className="text-2xl font-black text-slate-900 tracking-tight">{doc.name}</h3>
                   <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest">
                      {doc.department}
                   </span>
                </div>
             </div>

             <div className="space-y-4 mb-10">
                <div className="flex items-center gap-3 text-slate-500 font-bold">
                   <Mail size={18} className="text-slate-400" /> {doc.email}
                </div>
                <div className="flex items-center gap-3 text-slate-500 font-bold">
                   <Briefcase size={18} className="text-slate-400" /> {doc.specialization}
                </div>
             </div>

             <button 
               onClick={() => handleDelete(doc.id)}
               className="w-full flex items-center justify-center gap-2 text-slate-300 hover:text-red-600 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all hover:bg-red-50"
             >
                <Trash2 size={16} />
                Terminate Account
             </button>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm animate-in fade-in">
           <div className="bg-white w-full max-w-xl rounded-[3.5rem] shadow-3xl overflow-hidden animate-in slide-in-from-bottom-12">
              <div className="p-10 border-b border-slate-50 flex items-center justify-between">
                 <h3 className="text-2xl font-black text-slate-900">Add New Physician</h3>
                 <button onClick={() => setIsModalOpen(false)} className="p-3 hover:bg-slate-100 rounded-full"><X size={24}/></button>
              </div>
              <form onSubmit={handleSubmit} className="p-10 space-y-6">
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Full Professional Name</label>
                    <input 
                      type="text" required 
                      className="w-full px-8 py-5 bg-slate-50 border rounded-2xl font-bold" 
                      value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
                      placeholder="Dr. Gregory House"
                    />
                 </div>
                 <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Email Address</label>
                       <input type="email" required className="w-full px-6 py-4 bg-slate-50 border rounded-2xl font-bold" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Department</label>
                       <select className="w-full px-6 py-4 bg-slate-50 border rounded-2xl font-bold" value={formData.department} onChange={e => setFormData({...formData, department: e.target.value})}>
                          {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                       </select>
                    </div>
                 </div>
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Specialization Details</label>
                    <input type="text" required className="w-full px-8 py-5 bg-slate-50 border rounded-2xl font-bold" value={formData.specialization} onChange={e => setFormData({...formData, specialization: e.target.value})} />
                 </div>
                 <button type="submit" className="w-full py-6 bg-emerald-600 text-white font-black rounded-3xl shadow-xl hover:bg-emerald-700 transition-all flex items-center justify-center gap-3 uppercase tracking-widest text-sm mt-6">
                    <Check size={20} />
                    Onboard Staff
                 </button>
              </form>
           </div>
        </div>
      )}
    </div>
  );
};

export default AdminDoctors;
