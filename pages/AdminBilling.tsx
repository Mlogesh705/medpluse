
import React, { useState, useEffect } from 'react';
import { fetchAllPatients, generateBill, getAdminStats } from '../api';
import { Patient } from '../types';
import { CreditCard, DollarSign, Plus, Loader2, UserCircle, X, Check, TrendingUp } from 'lucide-react';

const AdminBilling: React.FC = () => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ patientId: '', description: '', consultationFee: 50, medicineCharges: 0 });

  const loadData = async () => {
    setLoading(true);
    const [pats, sData] = await Promise.all([fetchAllPatients(), getAdminStats()]);
    setPatients(pats);
    setStats(sData);
    setLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await generateBill(formData);
    setIsModalOpen(false);
    loadData();
  };

  if (loading) return <div className="h-full flex items-center justify-center"><Loader2 className="animate-spin text-emerald-600" size={48} /></div>;

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
         <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">Financial Center</h1>
            <p className="text-slate-500 font-medium">Manage hospital revenue and patient invoicing.</p>
         </div>
         <button 
           onClick={() => setIsModalOpen(true)}
           className="flex items-center gap-3 bg-slate-900 text-white px-8 py-4 rounded-2xl font-black transition-all hover:bg-emerald-600 shadow-xl"
         >
           <Plus size={20} />
           Generate Invoice
         </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
         <div className="bg-emerald-600 p-10 rounded-[3rem] text-white shadow-3xl flex flex-col justify-between">
            <div className="flex items-center justify-between mb-8">
               <TrendingUp size={32} className="opacity-50" />
               <span className="text-[10px] font-black uppercase tracking-widest bg-white/20 px-3 py-1 rounded-full">Annual Revenue</span>
            </div>
            <div>
               <p className="text-5xl font-black tracking-tighter">${stats?.revenue || 0}</p>
               <p className="text-emerald-100/60 font-medium text-xs mt-2 uppercase tracking-widest">Total Collected</p>
            </div>
         </div>
         <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-xl flex flex-col justify-between">
            <DollarSign size={32} className="text-emerald-500 mb-8" />
            <div>
               <p className="text-4xl font-black text-slate-900">{stats?.appointments || 0}</p>
               <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest mt-1">Billable Sessions</p>
            </div>
         </div>
         <div className="bg-slate-950 p-10 rounded-[3rem] text-white shadow-xl flex flex-col justify-between">
            <CreditCard size={32} className="text-blue-400 mb-8" />
            <div>
               <p className="text-4xl font-black">98%</p>
               <p className="text-slate-500 font-bold text-[10px] uppercase tracking-widest mt-1">Payment Success Rate</p>
            </div>
         </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm animate-in fade-in">
           <div className="bg-white w-full max-w-xl rounded-[3.5rem] shadow-3xl overflow-hidden animate-in slide-in-from-bottom-12">
              <div className="p-10 border-b border-slate-50 flex items-center justify-between">
                 <h3 className="text-2xl font-black text-slate-900">Create New Bill</h3>
                 <button onClick={() => setIsModalOpen(false)} className="p-3 hover:bg-slate-100 rounded-full"><X size={24}/></button>
              </div>
              <form onSubmit={handleSubmit} className="p-10 space-y-6">
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Select Patient</label>
                    <select required className="w-full px-6 py-4 bg-slate-50 border rounded-2xl font-bold" value={formData.patientId} onChange={e => setFormData({...formData, patientId: e.target.value})}>
                       <option value="">Choose Patient...</option>
                       {patients.map(p => <option key={p.id} value={p.id}>{p.name} (#{p.id})</option>)}
                    </select>
                 </div>
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Service Description</label>
                    <input type="text" required className="w-full px-6 py-4 bg-slate-50 border rounded-2xl font-bold" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="Standard Consultation / Lab Work" />
                 </div>
                 <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Consultation Fee ($)</label>
                       <input type="number" required className="w-full px-6 py-4 bg-slate-50 border rounded-2xl font-bold" value={formData.consultationFee} onChange={e => setFormData({...formData, consultationFee: Number(e.target.value)})} />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Medicine Charges ($)</label>
                       <input type="number" required className="w-full px-6 py-4 bg-slate-50 border rounded-2xl font-bold" value={formData.medicineCharges} onChange={e => setFormData({...formData, medicineCharges: Number(e.target.value)})} />
                    </div>
                 </div>
                 <div className="bg-emerald-50 p-6 rounded-3xl border border-emerald-100 flex items-center justify-between">
                    <span className="text-sm font-black text-emerald-800 uppercase tracking-widest">Grand Total</span>
                    <span className="text-2xl font-black text-emerald-900">${formData.consultationFee + formData.medicineCharges}</span>
                 </div>
                 <button type="submit" className="w-full py-6 bg-slate-900 text-white font-black rounded-3xl shadow-xl hover:bg-emerald-600 transition-all flex items-center justify-center gap-3 uppercase tracking-widest text-sm mt-6">
                    <Check size={20} />
                    Issue Invoice
                 </button>
              </form>
           </div>
        </div>
      )}
    </div>
  );
};

export default AdminBilling;
