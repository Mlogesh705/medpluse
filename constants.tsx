
import React from 'react';
import { 
  LayoutDashboard, 
  Users, 
  UserPlus, 
  Calendar, 
  FileText, 
  CreditCard, 
  Settings, 
  LogOut, 
  Stethoscope, 
  UserCircle 
} from 'lucide-react';

export const DEPARTMENTS = [
  'Cardiology',
  'Neurology',
  'Pediatrics',
  'Orthopedics',
  'General Medicine',
  'Dermatology',
  'Psychiatry'
];

export const NAV_ITEMS = {
  ADMIN: [
    { label: 'Dashboard', path: '/', icon: <LayoutDashboard size={20} /> },
    { label: 'Patients', path: '/patients', icon: <Users size={20} /> },
    { label: 'Doctors', path: '/doctors', icon: <Stethoscope size={20} /> },
    { label: 'Appointments', path: '/appointments', icon: <Calendar size={20} /> },
    { label: 'Billing', path: '/billing', icon: <CreditCard size={20} /> },
  ],
  DOCTOR: [
    { label: 'Dashboard', path: '/', icon: <LayoutDashboard size={20} /> },
    { label: 'My Patients', path: '/assigned-patients', icon: <Users size={20} /> },
    { label: 'Schedule', path: '/schedule', icon: <Calendar size={20} /> },
  ],
  PATIENT: [
    { label: 'Dashboard', path: '/', icon: <LayoutDashboard size={20} /> },
    { label: 'Book Appointment', path: '/book', icon: <Calendar size={20} /> },
    { label: 'Medical Records', path: '/records', icon: <FileText size={20} /> },
    { label: 'Invoices', path: '/invoices', icon: <CreditCard size={20} /> },
    { label: 'Profile', path: '/profile', icon: <UserCircle size={20} /> },
  ]
};
