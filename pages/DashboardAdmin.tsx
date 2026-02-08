
import React, { useState, useEffect } from 'react';
import { getAdminStats } from '../api';
import { 
  Users, 
  Stethoscope, 
  Calendar, 
  TrendingUp,
  Loader2
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const DashboardAdmin: React.FC = () => {
  const [statsData, setStatsData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAdminStats().then(data => {
      setStatsData(data);
      setLoading(false);
    });
  }, []);

  if (loading) return (
    <div className="h-full flex items-center justify-center">
       <Loader2 className="animate-spin text-emerald-600" size={48} />
    </div>
  );

  const stats = [
    { label: 'Total Patients', value: statsData.patients, icon: <Users className="text-blue-500" />, bg: 'bg-blue-50' },
    { label: 'Total Doctors', value: statsData.doctors, icon: <Stethoscope className="text-emerald-500" />, bg: 'bg-emerald-50' },
    { label: 'Total Appointments', value: statsData.appointments, icon: <Calendar className="text-purple-500" />, bg: 'bg-purple-50' },
    { label: 'Revenue', value: '$' + statsData.revenue, icon: <TrendingUp className="text-orange-500" />, bg: 'bg-orange-50' },
  ];

  const COLORS = ['#3b82f6', '#10b981', '#a855f7', '#f97316'];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
        <p className="text-slate-500">Overview of hospital operations and management.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => (
          <div key={idx} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4 transition-all hover:shadow-md">
            <div className={`p-3 rounded-lg ${stat.bg}`}>
              {stat.icon}
            </div>
            <div>
              <p className="text-sm text-slate-500">{stat.label}</p>
              <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-3 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-semibold mb-6">Hospital Performance Metrics</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[{name: 'Staff', val: statsData.doctors}, {name: 'Capacity', val: 100}, {name: 'Patients', val: statsData.patients}]}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="val" radius={[4, 4, 0, 0]}>
                  {COLORS.map((c, i) => <Cell key={i} fill={c} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardAdmin;
