
import { User, UserRole, Doctor, Patient, Appointment, MedicalRecord, Bill, AppointmentStatus } from './types';

const STORAGE_KEY = 'hms_data_v1';

interface DbSchema {
  users: User[];
  doctors: Doctor[];
  patients: Patient[];
  appointments: Appointment[];
  records: MedicalRecord[];
  bills: Bill[];
}

const initialData: DbSchema = {
  users: [
    { id: '1', name: 'Admin User', email: 'admin@medpulse.com', role: UserRole.ADMIN, password: 'password123' },
    { id: '2', name: 'Dr. Sarah Smith', email: 'sarah@medpulse.com', role: UserRole.DOCTOR, password: 'password123' },
    { id: '3', name: 'John Doe', email: 'john@gmail.com', role: UserRole.PATIENT, password: 'password123' }
  ],
  doctors: [
    { 
      id: '2', 
      name: 'Dr. Sarah Smith', 
      email: 'sarah@medpulse.com', 
      role: UserRole.DOCTOR, 
      department: 'Cardiology', 
      specialization: 'Interventional Cardiology',
      availability: ['Monday', 'Wednesday', 'Friday']
    }
  ],
  patients: [
    {
      id: '3',
      name: 'John Doe',
      email: 'john@gmail.com',
      role: UserRole.PATIENT,
      dob: '1990-05-15',
      gender: 'Male',
      bloodGroup: 'O+',
      phone: '+1 234 567 890',
      address: '123 Health St, Wellness City'
    }
  ],
  appointments: [],
  records: [
    {
      id: 'r1',
      patientId: '3',
      doctorId: '2',
      date: '2023-10-20',
      diagnosis: 'Mild Hypertension',
      prescription: 'Amolodipine 5mg - Once daily after breakfast'
    }
  ],
  bills: [
    {
      id: 'b1',
      patientId: '3',
      date: '2023-10-25',
      description: 'Cardiology Consultation',
      consultationFee: 50,
      medicineCharges: 25,
      totalAmount: 75,
      status: 'UNPAID'
    }
  ]
};

export const getDb = (): DbSchema => {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : initialData;
};

export const saveDb = (data: DbSchema) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

export const findUserByEmail = (email: string) => {
  const db = getDb();
  return db.users.find(u => u.email === email);
};

export const createAppointment = (app: Omit<Appointment, 'id' | 'status'>) => {
  const db = getDb();
  const newApp: Appointment = {
    ...app,
    id: Math.random().toString(36).substr(2, 9),
    status: AppointmentStatus.PENDING
  };
  db.appointments.push(newApp);
  saveDb(db);
  return newApp;
};

export const updateAppointmentStatus = (id: string, status: AppointmentStatus) => {
  const db = getDb();
  const index = db.appointments.findIndex(a => a.id === id);
  if (index !== -1) {
    db.appointments[index].status = status;
    saveDb(db);
  }
};

export const payBill = (billId: string) => {
  const db = getDb();
  const idx = db.bills.findIndex(b => b.id === billId);
  if (idx !== -1) {
    db.bills[idx].status = 'PAID';
    saveDb(db);
    return true;
  }
  return false;
};

export const updatePatientProfile = (userId: string, data: any) => {
  const db = getDb();
  const uIdx = db.users.findIndex(u => u.id === userId);
  if (uIdx !== -1) db.users[uIdx].name = data.name;
  
  const pIdx = db.patients.findIndex(p => p.id === userId);
  if (pIdx !== -1) {
    db.patients[pIdx].name = data.name;
    db.patients[pIdx].phone = data.phone;
    db.patients[pIdx].address = data.address;
  }
  saveDb(db);
};
