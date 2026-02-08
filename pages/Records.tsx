
import React, { useState, useEffect, useRef } from 'react';
import { fetchRecords, uploadReport } from '../api';
import { User } from '../types';
import { FileText, Download, Activity, Calendar, Loader2, Upload, Search, Filter } from 'lucide-react';

interface Props { user: User; }

const Records: React.FC<Props> = ({ user }) => {
  const [records, setRecords] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [query, setQuery] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchRecords(user.id).then(data => {
      setRecords(data);
      setFiltered(data);
      setLoading(false);
    });
  }, [user.id]);

  useEffect(() => {
    const results = records.filter(r => 
      r.diagnosis.toLowerCase().includes(query.toLowerCase()) || 
      r.prescription.toLowerCase().includes(query.toLowerCase())
    );
    setFiltered(results);
  }, [query, records]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result as string;
      const newRec = await uploadReport(user.id, { name: file.name, base64 });
      setRecords(prev => [newRec, ...prev]);
      setUploading(false);
    };
    reader.readAsDataURL(file);
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center p-20 gap-4">
      <Loader2 className="animate-spin text-emerald-600" size={48} />
      <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Opening Repository...</p>
    </div>
  );

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tighter">Medical Records</h1>
          <p className="text-slate-500 font-medium">Your complete health history and diagnostics.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-emerald-500 transition-colors" size={18} />
            <input 
              type="text" 
              placeholder="Search records..."
              className="pl-12 pr-6 py-4 bg-white border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all font-medium text-slate-800 w-64 md:w-80 shadow-sm"
              value={query}
              onChange={e => setQuery(e.target.value)}
            />
          </div>
          
          <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept=".pdf,image/*" />
          <button 
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="flex items-center gap-3 bg-slate-900 hover:bg-slate-800 text-white px-8 py-4 rounded-2xl font-black transition-all shadow-xl disabled:opacity-50"
          >
            {uploading ? <Loader2 className="animate-spin" size={20} /> : <Upload size={20} />}
            {uploading ? 'Processing' : 'Add Report'}
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white p-32 rounded-[3rem] border-2 border-dashed border-slate-100 text-center">
          <FileText size={48} className="text-slate-200 mx-auto mb-6" />
          <p className="text-slate-400 font-bold text-lg">{query ? 'No matching records found' : 'Your medical timeline is empty'}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8">
          {filtered.map((record, idx) => (
            <div key={record.id} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/40 hover:border-emerald-200 transition-all group relative overflow-hidden">
              <div className="absolute top-0 left-0 w-2 h-full bg-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-8">
                <div className="space-y-4 flex-1">
                  <div className="flex items-center gap-3">
                    <div className="px-4 py-1.5 bg-emerald-50 text-emerald-700 rounded-xl text-[10px] font-black uppercase tracking-widest border border-emerald-100">
                      Validated Diagnostic
                    </div>
                    <span className="text-slate-300 font-bold">•</span>
                    <div className="flex items-center gap-1.5 text-slate-400 font-bold text-xs">
                      <Calendar size={14} />
                      {record.date}
                    </div>
                  </div>
                  
                  <h3 className="text-3xl font-black text-slate-900 tracking-tight">{record.diagnosis}</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                     <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                           <Activity size={12} className="text-emerald-500" />
                           Clinical Prescription
                        </p>
                        <p className="text-slate-800 font-bold leading-relaxed">
                          {record.prescription}
                        </p>
                     </div>
                     <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Physician Details</p>
                        <p className="text-slate-800 font-bold">Dr. Sarah Smith</p>
                        <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">Chief Cardiologist</p>
                     </div>
                  </div>
                </div>
                
                {record.reportUrl && (
                  <div className="shrink-0 flex flex-col gap-3">
                    <a 
                      href={record.reportUrl} 
                      download={record.reportName || 'report.pdf'}
                      className="flex items-center justify-center gap-3 bg-blue-50 hover:bg-blue-100 text-blue-700 px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-sm border border-blue-100"
                    >
                      <Download size={18} />
                      Download Lab PDF
                    </a>
                    <button className="text-[10px] font-black text-slate-400 uppercase hover:text-emerald-600 transition-colors">
                      Share with specialist
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Records;
