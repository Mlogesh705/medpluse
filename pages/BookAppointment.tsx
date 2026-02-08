
import React, { useState, useEffect } from 'react';
// Import useNavigate from react-router to handle potential environment export issues
import { useNavigate } from 'react-router';
import { fetchDoctors, createAppointment, checkSymptoms } from '../api';
import { DEPARTMENTS } from '../constants';
import { ChevronLeft, CheckCircle2, Loader2, Sparkles, BrainCircuit, Calendar, Clock, UserCheck, ArrowRight } from 'lucide-react';
import { User } from '../types';

interface Props {
  user: User;
}

const BookAppointment: React.FC<Props> = ({ user }) => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loadingDocs, setLoadingDocs] = useState(false);
  const [checkingSymptoms, setCheckingSymptoms] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<{suggestion: string, department: string} | null>(null);
  
  const [formData, setFormData] = useState({
    symptoms: '',
    department: '',
    doctorId: '',
    date: '',
    time: '',
    reason: ''
  });

  useEffect(() => {
    if (formData.department) {
      setLoadingDocs(true);
      fetchDoctors(formData.department).then(data => {
        setDoctors(data);
        setLoadingDocs(false);
      });
    }
  }, [formData.department]);

  const handleAiCheck = async () => {
    if (!formData.symptoms.trim()) return;
    setCheckingSymptoms(true);
    const result = await checkSymptoms(formData.symptoms);
    setAiSuggestion(result);
    setFormData(prev => ({ ...prev, department: result.department }));
    setCheckingSymptoms(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await createAppointment({
      patientId: user.id,
      doctorId: formData.doctorId,
      date: formData.date,
      time: formData.time,
      department: formData.department,
      reason: formData.symptoms || formData.reason
    });
    setStep(4);
    setTimeout(() => navigate('/'), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto py-12 px-6">
      <button onClick={() => navigate(-1)} className="flex items-center gap-3 text-slate-400 hover:text-slate-900 mb-12 font-black text-xs uppercase tracking-widest transition-all group">
        <div className="w-8 h-8 rounded-full bg-white border border-slate-100 flex items-center justify-center group-hover:-translate-x-1 transition-transform">
          <ChevronLeft size={16} />
        </div>
        Return to Health Hub
      </button>

      <div className="bg-white rounded-[4rem] border border-slate-100 shadow-3xl overflow-hidden relative">
        {/* Animated Progress Tracker */}
        <div className="absolute top-0 left-0 right-0 h-3 bg-slate-50">
          <div 
            className="h-full bg-emerald-500 transition-all duration-1000 cubic-bezier(0.4, 0, 0.2, 1)" 
            style={{ width: `${(step / 4) * 100}%` }}
          ></div>
        </div>

        <div className="p-10 md:p-24">
          
          {step === 1 && (
            <div className="space-y-16 animate-in slide-in-from-bottom-12 duration-700">
              <div className="text-center space-y-4">
                <h2 className="text-6xl font-black text-slate-900 tracking-tighter">Feeling <span className="text-emerald-600">unwell?</span></h2>
                <p className="text-slate-500 font-medium text-xl">Describe your symptoms for an intelligent matching.</p>
              </div>

              {/* Symptom Analyzer (Gemini AI) */}
              <div className="bg-slate-50 p-10 rounded-[3rem] border border-slate-200/50 space-y-10 relative overflow-hidden group">
                <div className="flex items-center gap-4">
                  <div className="p-4 bg-emerald-600 text-white rounded-[1.5rem] shadow-2xl shadow-emerald-200">
                    <Sparkles size={24} />
                  </div>
                  <div>
                    <h3 className="text-xs font-black uppercase tracking-[0.2em] text-emerald-700">AI Diagnostic Assistant</h3>
                    <p className="text-slate-400 text-xs font-bold mt-1 uppercase">Instant Department Suggestion</p>
                  </div>
                </div>

                <div className="relative">
                  <textarea 
                    placeholder="Describe your symptoms in detail... (e.g. Sharp pain in lower back, persistent cough since Monday)"
                    className="w-full p-10 bg-white border-2 border-slate-100 rounded-[2.5rem] min-h-[220px] outline-none focus:border-emerald-500 transition-all text-slate-800 placeholder:text-slate-300 font-bold shadow-inner text-xl leading-relaxed"
                    value={formData.symptoms}
                    onChange={e => setFormData({...formData, symptoms: e.target.value})}
                  />
                  <button 
                    onClick={handleAiCheck}
                    disabled={checkingSymptoms || !formData.symptoms}
                    className="absolute bottom-8 right-8 bg-slate-900 hover:bg-slate-800 text-white px-10 py-5 rounded-[1.5rem] shadow-2xl transition-all disabled:opacity-40 disabled:grayscale flex items-center gap-3 font-black text-sm uppercase tracking-widest"
                  >
                    {checkingSymptoms ? <Loader2 className="animate-spin" size={20} /> : <BrainCircuit size={20} />}
                    {checkingSymptoms ? 'Analyzing...' : 'Analyze with AI'}
                  </button>
                </div>

                {aiSuggestion && (
                  <div className="bg-emerald-600 p-8 rounded-[2rem] text-white animate-in zoom-in-95 duration-500 shadow-3xl shadow-emerald-200">
                    <div className="flex items-center gap-3 mb-3">
                       <CheckCircle2 size={18} />
                       <p className="font-black text-[10px] uppercase tracking-[0.2em] opacity-80">AI Analysis Result</p>
                    </div>
                    <p className="text-3xl font-black mb-3">Suggested: {aiSuggestion.department}</p>
                    <p className="text-lg font-medium opacity-90 leading-relaxed italic">"{aiSuggestion.suggestion}"</p>
                  </div>
                )}
              </div>

              <div className="space-y-8">
                <div className="flex items-center gap-4 px-4">
                   <div className="h-px bg-slate-100 flex-1"></div>
                   <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Or select manually</span>
                   <div className="h-px bg-slate-100 flex-1"></div>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {DEPARTMENTS.map(dept => (
                    <button
                      key={dept}
                      onClick={() => setFormData({...formData, department: dept, doctorId: ''})}
                      className={`p-6 rounded-2xl border-2 text-xs font-black uppercase transition-all tracking-widest ${
                        formData.department === dept ? 'border-emerald-500 bg-emerald-50 text-emerald-700 shadow-xl' : 'border-slate-50 bg-slate-50 text-slate-400 hover:border-slate-200'
                      }`}
                    >
                      {dept}
                    </button>
                  ))}
                </div>
              </div>

              <button 
                disabled={!formData.department} 
                onClick={() => setStep(2)} 
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black py-8 rounded-[2.5rem] shadow-3xl shadow-emerald-200 transition-all hover:scale-[1.01] active:scale-95 disabled:opacity-30 flex items-center justify-center gap-4 text-xl"
              >
                Find Specialists
                <ArrowRight size={24} />
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-16 animate-in slide-in-from-right-12 duration-700">
              <div className="text-center space-y-4">
                <h2 className="text-5xl font-black text-slate-900 tracking-tighter">Pick a <span className="text-emerald-600">Specialist</span></h2>
                <p className="text-slate-500 font-medium text-xl">Top verified doctors in {formData.department}.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {loadingDocs ? (
                  <div className="col-span-full py-20 flex flex-col items-center gap-6 text-slate-400">
                     <Loader2 className="animate-spin text-emerald-600" size={50} />
                     <p className="font-black text-xs uppercase tracking-widest animate-pulse">Syncing Availability...</p>
                  </div>
                ) : doctors.length > 0 ? (
                  doctors.map(doc => (
                    <button
                      key={doc.id}
                      onClick={() => setFormData({...formData, doctorId: doc.id})}
                      className={`relative p-10 rounded-[3rem] border-2 text-left transition-all group ${
                        formData.doctorId === doc.id ? 'border-emerald-500 bg-emerald-50 shadow-2xl' : 'border-slate-100 bg-white hover:border-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-6 mb-6">
                        <div className="w-20 h-20 bg-slate-100 rounded-[1.5rem] flex items-center justify-center font-black text-3xl text-slate-400 border-4 border-white shadow-lg overflow-hidden">
                          {doc.name.split(' ').pop().charAt(0)}
                        </div>
                        <div>
                           <h4 className="text-2xl font-black text-slate-900 leading-tight">{doc.name}</h4>
                           <p className="text-xs font-bold text-emerald-600 uppercase tracking-[0.2em] mt-1">{doc.specialization}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex -space-x-2">
                           {[1,2,3].map(i => <div key={i} className="w-6 h-6 rounded-full bg-slate-200 border-2 border-white"></div>)}
                        </div>
                        <span className="text-[10px] font-black text-slate-400 uppercase ml-2 tracking-widest">40+ Recent Consults</span>
                      </div>
                      {formData.doctorId === doc.id && (
                        <div className="absolute top-8 right-8 p-3 bg-emerald-500 text-white rounded-full shadow-lg">
                          <UserCheck size={20} />
                        </div>
                      )}
                    </button>
                  ))
                ) : (
                  <div className="col-span-full py-32 text-center">
                     <p className="text-slate-300 font-black uppercase tracking-[0.3em]">No physicians found in this area</p>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-8 pt-8">
                 <button onClick={() => setStep(1)} className="py-7 bg-slate-100 text-slate-700 font-black rounded-[2.5rem] hover:bg-slate-200 transition-all uppercase tracking-widest text-sm">Return</button>
                 <button 
                  disabled={!formData.doctorId} 
                  onClick={() => setStep(3)} 
                  className="py-7 bg-emerald-600 text-white font-black rounded-[2.5rem] shadow-2xl hover:bg-emerald-700 transition-all disabled:opacity-30 uppercase tracking-widest text-sm"
                 >
                   Select Timing
                 </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <form onSubmit={handleSubmit} className="space-y-16 animate-in slide-in-from-right-12 duration-700">
              <div className="text-center space-y-4">
                <h2 className="text-6xl font-black text-slate-900 tracking-tighter">Your <span className="text-emerald-600">Schedule</span></h2>
                <p className="text-slate-500 font-medium text-xl">Pick a time slot for your consultation.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-4">
                  <div className="flex items-center gap-3 ml-4">
                     <Calendar size={18} className="text-emerald-600" />
                     <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Select Date</label>
                  </div>
                  <input 
                    type="date" 
                    required 
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-10 py-6 bg-slate-50 border-2 border-slate-100 rounded-[2.5rem] outline-none focus:border-emerald-500 transition-all font-bold text-slate-800 text-2xl shadow-inner" 
                    value={formData.date} 
                    onChange={e => setFormData({...formData, date: e.target.value})} 
                  />
                </div>
                <div className="space-y-4">
                  <div className="flex items-center gap-3 ml-4">
                     <Clock size={18} className="text-emerald-600" />
                     <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Select Time</label>
                  </div>
                  <input 
                    type="time" 
                    required 
                    className="w-full px-10 py-6 bg-slate-50 border-2 border-slate-100 rounded-[2.5rem] outline-none focus:border-emerald-500 transition-all font-bold text-slate-800 text-2xl shadow-inner" 
                    value={formData.time} 
                    onChange={e => setFormData({...formData, time: e.target.value})} 
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-8 pt-12">
                <button type="button" onClick={() => setStep(2)} className="py-7 bg-slate-100 text-slate-700 font-black rounded-[2.5rem] hover:bg-slate-200 transition-all uppercase tracking-widest text-sm">Back</button>
                <button 
                  type="submit" 
                  disabled={!formData.date || !formData.time}
                  className="py-7 bg-emerald-600 text-white font-black rounded-[2.5rem] shadow-3xl shadow-emerald-200 hover:bg-emerald-700 transition-all disabled:opacity-30 uppercase tracking-widest text-sm"
                >
                  Confirm Appointment
                </button>
              </div>
            </form>
          )}

          {step === 4 && (
            <div className="text-center py-24 space-y-10 animate-in zoom-in-95 duration-700">
              <div className="w-48 h-48 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-3xl shadow-emerald-50 border-[12px] border-white animate-bounce">
                <CheckCircle2 size={90} />
              </div>
              <div className="space-y-4">
                <h2 className="text-6xl font-black text-slate-900 tracking-tighter">Visit Confirmed!</h2>
                <p className="text-slate-500 text-2xl font-medium">Your request has been successfully queued.</p>
                <p className="text-xs text-emerald-600 font-black uppercase tracking-[0.3em] pt-12">Redirecting to Health Hub...</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BookAppointment;
