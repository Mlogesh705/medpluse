
import React, { useState, useEffect } from 'react';
import { fetchDoctorPatients, addMedicalRecord } from '../api';
import { User } from '../types';
import { 
  Users, 
  Search, 
  FileText, 
  Plus, 
  Loader2,
  Activity,
  UserCircle,
  Stethoscope,
  X,
  Check
} from 'lucide-react';

interface Props { user: User; }

const DoctorPatients: React.FC<Props> = ({ user }) => {
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [diagnosisData, setDiagnosisData] = useState({
    diagnosis: '',
    prescription: ''
  });

  useEffect(() => {
    fetchDoctorPatients(user.id).then(data => {
      setPatients(data);
      setLoading(false);
    });
  }, [user.id]);

  const handleConsultation = (patient: any) => {
    setSelectedPatient(patient);
    setIsModalOpen(true);
  };

  const handleSaveDiagnosis = async () => {
    if (!diagnosisData.diagnosis || !diagnosisData.prescription) return;
    setLoading(true);
    await addMedicalRecord({
      patientId: selectedPatient.id,
      doctorId: user.id,
      diagnosis: diagnosisData.diagnosis,
      prescription: diagnosisData.prescription
    });
    setLoading(false);
    setIsModalOpen(false);
    setDiagnosisData({ diagnosis: '', prescription: '' });
  };

  const filteredPatients = patients.filter(p => 
    p.name.toLowerCase().includes(query.toLowerCase()) || 
    p.id.toString().includes(query)
  );

  if (loading && patients.length === 0) return <div className="h-full flex items-center justify-center"><Loader2 className="animate-spin text-emerald-600" size={48} /></div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Patient Registry</h1>
          <p className="text-slate-500 font-medium">List of patients assigned to your care.</p>
        </div>
        
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Search by name or ID..."
            className="pl-12 pr-6 py-3 bg-white border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all font-medium text-slate-800 w-full md:w-80 shadow-sm"
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPatients.length === 0 ? (
          <div className="col-span-full py-20 text-center text-slate-300 font-black uppercase tracking-widest">No patients assigned yet</div>
        ) : (
          filteredPatients.map(p => (
            <div key={p.id} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl hover:border-emerald-200 transition-all group">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center font-black text-slate-300 text-2xl">
                   {p.name.charAt(0)}
                </div>
                <div>
                   <h3 className="text-lg font-black text-slate-900">{p.name}</h3>
                   <p className="text-xs font-bold text-emerald-600 uppercase tracking-widest">{p.bloodGroup} Blood Group</p>
                </div>
              </div>

              <div className="space-y-3 mb-8">
                 <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
                    <Activity size={14} className="text-slate-400" />
                    ID: #{p.id}
                 </div>
                 <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
                    <UserCircle size={14} className="text-slate-400" />
                    {p.email}
                 </div>
              </div>

              <button 
                onClick={() => handleConsultation(p)}
                className="w-full flex items-center justify-center gap-3 bg-slate-100 hover:bg-emerald-600 hover:text-white text-slate-600 font-black py-4 rounded-2xl transition-all active:scale-95 group-hover:shadow-lg"
              >
                <Stethoscope size={18} />
                Create Diagnosis
              </button>
            </div>
          ))
        )}
      </div>

      {/* Diagnosis Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm animate-in fade-in duration-300">
           <div className="bg-white w-full max-w-2xl rounded-[3rem] shadow-3xl overflow-hidden animate-in slide-in-from-bottom-8 duration-500">
              <div className="p-8 border-b border-slate-50 flex items-center justify-between">
                 <div className="flex items-center gap-4">
                    <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl"><Stethoscope size={24} /></div>
                    <div>
                       <h3 className="text-xl font-black text-slate-900">Patient Consultation</h3>
                       <p className="text-sm text-slate-500 font-medium">Recording details for {selectedPatient?.name}</p>
                    </div>
                 </div>
                 <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full text-slate-400 transition-colors"><X size={24}/></button>
              </div>

              <div className="p-10 space-y-8">
                 <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Clinical Diagnosis</label>
                    <textarea 
                      placeholder="Symptoms observed, initial assessment, and primary diagnosis..."
                      className="w-full p-6 bg-slate-50 border-2 border-slate-100 rounded-[1.5rem] min-h-[140px] outline-none focus:border-emerald-500 transition-all font-bold text-slate-800 shadow-inner"
                      value={diagnosisData.diagnosis}
                      onChange={e => setDiagnosisData({...diagnosisData, diagnosis: e.target.value})}
                    />
                 </div>

                 <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Prescription & Advice</label>
                    <textarea 
                      placeholder="Medication names, dosage frequency, and follow-up instructions..."
                      className="w-full p-6 bg-slate-50 border-2 border-slate-100 rounded-[1.5rem] min-h-[140px] outline-none focus:border-emerald-500 transition-all font-bold text-slate-800 shadow-inner"
                      value={diagnosisData.prescription}
                      onChange={e => setDiagnosisData({...diagnosisData, prescription: e.target.value})}
                    />
                 </div>

                 <div className="flex gap-4">
                    <button onClick={() => setIsModalOpen(false)} className="flex-1 py-5 bg-slate-100 text-slate-600 font-black rounded-[2rem] hover:bg-slate-200 transition-all">Discard</button>
                    <button 
                      onClick={handleSaveDiagnosis}
                      disabled={!diagnosisData.diagnosis || !diagnosisData.prescription}
                      className="flex-1 py-5 bg-emerald-600 text-white font-black rounded-[2rem] shadow-2xl hover:bg-emerald-700 transition-all disabled:opacity-30 flex items-center justify-center gap-2"
                    >
                       <Check size={20} />
                       Finalize Entry
                    </button>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default DoctorPatients;
