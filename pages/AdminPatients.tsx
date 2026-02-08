
import React, { useState, useEffect } from 'react';
import { fetchAllPatients, deleteUser } from '../api';
import { Patient } from '../types';
import { Search, UserMinus, Phone, Mail, Droplets, MapPin, Loader2, Users } from 'lucide-react';

const AdminPatients: React.FC = () => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  const loadData = async () => {
    setLoading(true);
    const data = await fetchAllPatients();
    setPatients(data);
    setLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  const handleDelete = async (id: string) => {
    if (window.confirm("Delete patient and all related data?")) {
      await deleteUser(id);
      loadData();
    }
  };

  const filtered = patients.filter(p => p.name.toLowerCase().includes(query.toLowerCase()) || p.email.toLowerCase().includes(query.toLowerCase()));

  if (loading) return <div className="h-full flex items-center justify-center"><Loader2 className="animate-spin text-emerald-600" size={48} /></div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Patient Management</h1>
          <p className="text-slate-500 font-medium">Browse and manage registered patients.</p>
        </div>
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Search patients..."
            className="pl-12 pr-6 py-3 bg-white border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all font-bold text-slate-700 w-full md:w-80"
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map(p => (
          <div key={p.id} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/40 group hover:border-emerald-200 transition-all relative overflow-hidden">
            <div className="flex items-center gap-5 mb-6">
               <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center text-2xl font-black text-slate-300 group-hover:text-emerald-500 transition-colors uppercase">
                  {p.name.charAt(0)}
               </div>
               <div>
                  <h3 className="text-xl font-black text-slate-900 leading-tight">{p.name}</h3>
                  <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mt-1">Patient ID: {p.id}</p>
               </div>
            </div>

            <div className="space-y-3 mb-8">
               <div className="flex items-center gap-3 text-slate-500 font-bold text-sm">
                  <Mail size={16} className="text-slate-400" /> {p.email}
               </div>
               <div className="flex items-center gap-3 text-slate-500 font-bold text-sm">
                  <Phone size={16} className="text-slate-400" /> {p.phone || 'N/A'}
               </div>
               <div className="flex items-center gap-3 text-slate-500 font-bold text-sm">
                  <Droplets size={16} className="text-rose-400" /> Blood Group: {p.bloodGroup}
               </div>
            </div>

            <button 
              onClick={() => handleDelete(p.id)}
              className="w-full flex items-center justify-center gap-2 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white font-black py-4 rounded-2xl transition-all active:scale-95"
            >
               <UserMinus size={18} />
               Remove Access
            </button>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="py-32 text-center bg-white rounded-[3rem] border-2 border-dashed border-slate-100">
           <Users size={64} className="mx-auto text-slate-100 mb-6" />
           <p className="text-slate-400 font-black uppercase tracking-widest">No matching patients found</p>
        </div>
      )}
    </div>
  );
};

export default AdminPatients;
