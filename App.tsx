
import React, { useState } from 'react';
import { HashRouter as Router } from 'react-router-dom';
import { Routes, Route, Navigate } from 'react-router';
import { User, UserRole } from './types';
import Login from './pages/Login';
import Register from './pages/Register';
import Layout from './components/Layout';
import DashboardAdmin from './pages/DashboardAdmin';
import DashboardPatient from './pages/DashboardPatient';
import DashboardDoctor from './pages/DashboardDoctor';
import DoctorAppointments from './pages/DoctorAppointments';
import DoctorPatients from './pages/DoctorPatients';
import BookAppointment from './pages/BookAppointment';
import Records from './pages/Records';
import Billing from './pages/Billing';
import Profile from './pages/Profile';
import AdminPatients from './pages/AdminPatients';
import AdminDoctors from './pages/AdminDoctors';
import AdminAppointments from './pages/AdminAppointments';
import AdminBilling from './pages/AdminBilling';
import { Video, Mic, PhoneOff, MessageSquare } from 'lucide-react';

const VirtualConsult: React.FC = () => {
  return (
    <div className="h-full flex flex-col items-center justify-center bg-slate-950 rounded-[3rem] p-10 overflow-hidden relative">
       <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent opacity-60 pointer-events-none"></div>
       <div className="relative z-10 w-full max-w-4xl h-full flex flex-col">
          <div className="flex-1 flex items-center justify-center">
             <div className="text-center">
                <div className="w-32 h-32 rounded-full bg-emerald-500 flex items-center justify-center text-4xl font-black text-white mx-auto mb-6 shadow-2xl shadow-emerald-500/50">S</div>
                <h2 className="text-3xl font-black text-white">Connecting to Dr. Sarah Smith</h2>
                <p className="text-emerald-400 font-bold mt-2 animate-pulse tracking-widest uppercase text-xs">Waiting for Physician...</p>
             </div>
          </div>
          <div className="mt-10 flex items-center justify-center gap-6">
             <button className="p-6 bg-slate-800 text-white rounded-full hover:bg-slate-700 transition-all"><Mic size={24}/></button>
             <button className="p-6 bg-slate-800 text-white rounded-full hover:bg-slate-700 transition-all"><Video size={24}/></button>
             <button className="p-8 bg-red-600 text-white rounded-full hover:bg-red-700 transition-all shadow-2xl shadow-red-600/50" onClick={() => window.history.back()}><PhoneOff size={32}/></button>
             <button className="p-6 bg-slate-800 text-white rounded-full hover:bg-slate-700 transition-all"><MessageSquare size={24}/></button>
          </div>
       </div>
    </div>
  );
};

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('hms_auth_user');
    return saved ? JSON.parse(saved) : null;
  });

  const handleLogin = (userData: User) => {
    setUser(userData);
    localStorage.setItem('hms_auth_user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('hms_auth_user');
  };

  const renderDashboard = () => {
    if (!user) return <Navigate to="/login" />;
    
    switch (user.role) {
      case UserRole.ADMIN:
        return <DashboardAdmin />;
      case UserRole.PATIENT:
        return <DashboardPatient user={user} />;
      case UserRole.DOCTOR:
        return <DashboardDoctor user={user} />;
      default:
        return <Navigate to="/login" />;
    }
  };

  return (
    <Router>
      <Routes>
        <Route 
          path="/login" 
          element={!user ? <Login onLogin={handleLogin} /> : <Navigate to="/" />} 
        />
        <Route 
          path="/register" 
          element={!user ? <Register /> : <Navigate to="/" />} 
        />
        
        <Route 
          path="/*" 
          element={
            user ? (
              <Layout user={user} onLogout={handleLogout}>
                <Routes>
                  <Route path="/" element={renderDashboard()} />
                  
                  {/* Admin Routes */}
                  <Route path="/patients" element={user.role === UserRole.ADMIN ? <AdminPatients /> : <Navigate to="/" />} />
                  <Route path="/doctors" element={user.role === UserRole.ADMIN ? <AdminDoctors /> : <Navigate to="/" />} />
                  <Route path="/appointments" element={user.role === UserRole.ADMIN ? <AdminAppointments /> : <Navigate to="/" />} />
                  <Route path="/billing" element={user.role === UserRole.ADMIN ? <AdminBilling /> : <Navigate to="/" />} />

                  {/* Patient Routes */}
                  <Route path="/book" element={user.role === UserRole.PATIENT ? <BookAppointment user={user} /> : <Navigate to="/" />} />
                  <Route path="/records" element={user.role === UserRole.PATIENT ? <Records user={user} /> : <Navigate to="/" />} />
                  <Route path="/invoices" element={user.role === UserRole.PATIENT ? <Billing user={user} /> : <Navigate to="/" />} />
                  <Route path="/profile" element={user.role === UserRole.PATIENT ? <Profile user={user} /> : <Navigate to="/" />} />
                  <Route path="/virtual-consult" element={<VirtualConsult />} />
                  
                  {/* Doctor Routes */}
                  <Route path="/assigned-patients" element={user.role === UserRole.DOCTOR ? <DoctorPatients user={user} /> : <Navigate to="/" />} />
                  <Route path="/schedule" element={user.role === UserRole.DOCTOR ? <DoctorAppointments user={user} /> : <Navigate to="/" />} />
                  
                  <Route path="*" element={<div className="p-20 text-center bg-white rounded-[3rem] border border-slate-100 font-black uppercase text-xs tracking-widest text-slate-400">Section Expanding Soon</div>} />
                </Routes>
              </Layout>
            ) : (
              <Navigate to="/login" />
            )
          } 
        />
      </Routes>
    </Router>
  );
};

export default App;
