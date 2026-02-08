
export enum UserRole {
  ADMIN = 'ADMIN',
  DOCTOR = 'DOCTOR',
  PATIENT = 'PATIENT'
}

export enum AppointmentStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  password?: string;
  avatar?: string;
}

export interface Doctor extends User {
  department: string;
  specialization: string;
  availability: string[];
}

export interface Patient extends User {
  dob: string;
  gender: 'Male' | 'Female' | 'Other';
  bloodGroup: string;
  assignedDoctorId?: string;
  phone: string;
  address: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  doctorId: string;
  date: string;
  time: string;
  department: string;
  status: AppointmentStatus;
  reason?: string;
  meetingLink?: string; // Added for virtual consults
  // Added optional fields for clinical sessions
  notes?: string;
  vitals?: string;
}

export interface MedicalRecord {
  id: string;
  patientId: string;
  doctorId: string;
  date: string;
  diagnosis: string;
  prescription: string;
  reportUrl?: string;
  reportName?: string;
}

export interface Bill {
  id: string;
  patientId: string;
  date: string;
  description: string;
  consultationFee: number;
  medicineCharges: number;
  totalAmount: number;
  status: 'PAID' | 'UNPAID';
}

export interface WellnessData {
  steps: number;
  water: number;
  sleep: number;
  weight: number;
}
