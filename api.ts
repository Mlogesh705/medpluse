
import { User, Appointment, Doctor, Patient, AppointmentStatus, MedicalRecord, Bill, UserRole } from './types';
import * as localDb from './db';
import { GoogleGenAI } from "@google/genai";

const API_BASE = 'http://localhost:5000/api';

async function tryFetch(url: string, options?: RequestInit) {
  const response = await fetch(url, options);
  if (!response.ok) {
    const errData = await response.json();
    throw new Error(errData.error || 'API Error');
  }
  return await response.json();
}

export const loginUser = async (email: string, password: string): Promise<User> => {
  return await tryFetch(`${API_BASE}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
};

export const registerUser = async (userData: any) => {
  return await tryFetch(`${API_BASE}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData)
  });
};

// Admin Management APIs
export const fetchAllPatients = async (): Promise<Patient[]> => {
  return await tryFetch(`${API_BASE}/admin/patients`);
};

export const fetchAllDoctors = async (): Promise<Doctor[]> => {
  return await tryFetch(`${API_BASE}/admin/doctors`);
};

export const addDoctor = async (docData: any) => {
  return await tryFetch(`${API_BASE}/admin/doctors`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(docData)
  });
};

export const deleteUser = async (userId: string) => {
  return await tryFetch(`${API_BASE}/admin/users/${userId}`, { method: 'DELETE' });
};

export const generateBill = async (billData: any) => {
  return await tryFetch(`${API_BASE}/admin/bills`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(billData)
  });
};

export const fetchAllAppointments = async (): Promise<Appointment[]> => {
  return await tryFetch(`${API_BASE}/appointments?role=ADMIN`);
};

export const fetchDoctorStats = async (doctorId: string) => {
  // Stats are derived from the global stats for now or custom logic
  const stats = await tryFetch(`${API_BASE}/admin/stats`);
  return { totalPatients: stats.patients, todayAppointments: 0, pendingRequests: 0 };
};

export const fetchDoctorPatients = async (doctorId: string) => {
  return await tryFetch(`${API_BASE}/admin/patients`);
};

export const updateAppointmentStatus = async (appId: string, payload: any) => {
  return await tryFetch(`${API_BASE}/appointments/${appId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
};

export const deleteAppointment = async (appId: string) => {
  return await tryFetch(`${API_BASE}/appointments/${appId}`, { method: 'DELETE' });
};

export const fetchProfile = async (userId: string) => {
  return await tryFetch(`${API_BASE}/patient/profile/${userId}`);
};

export const updateProfile = async (userId: string, data: any) => {
  return await tryFetch(`${API_BASE}/patient/profile/${userId}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
};

export const fetchRecords = async (userId: string) => {
  return await tryFetch(`${API_BASE}/medical-records?userId=${userId}`);
};

export const fetchBills = async (userId: string) => {
  return await tryFetch(`${API_BASE}/bills?userId=${userId}`);
};

export const payBill = async (billId: string) => {
  return await tryFetch(`${API_BASE}/bills/pay/${billId}`, { method: 'POST' });
};

export const fetchDoctors = async (dept?: string) => {
  const url = dept ? `${API_BASE}/doctors?department=${dept}` : `${API_BASE}/doctors`;
  return await tryFetch(url);
};

export const createAppointment = async (app: any) => {
  return await tryFetch(`${API_BASE}/appointments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(app)
  });
};

export const fetchUserAppointments = async (userId: string, role: string) => {
  return await tryFetch(`${API_BASE}/appointments?userId=${userId}&role=${role}`);
};

export const getAdminStats = async () => {
  return await tryFetch(`${API_BASE}/admin/stats`);
};

export const addMedicalRecord = async (recordData: any) => {
  return await tryFetch(`${API_BASE}/doctor/records`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(recordData)
  });
};

// --- AI & Extra Utilities ---

export const checkSymptoms = async (description: string) => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `Identify hospital department for: "${description}". Cardiology, Neurology, Pediatrics, Orthopedics, General Medicine, Dermatology, Psychiatry. Format: Dept | Reason.`,
    });
    const parts = (response.text || "").split('|');
    return { department: (parts[0] || "General Medicine").trim(), suggestion: (parts[1] || "").trim() };
  } catch (err) { 
    return { suggestion: "Consult General Medicine.", department: "General Medicine" }; 
  }
};

export const getHealthInsights = async (history: string) => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `Provide 3 health tips based on history: "${history}".`,
    });
    return (response.text || "").split('\n').filter(l => l.length > 5).slice(0, 3);
  } catch (err) { 
    return ["Stay hydrated", "Regular exercise", "Enough sleep"]; 
  }
};

export const getDailyAdvice = async (name: string) => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const res = await ai.models.generateContent({ model: 'gemini-3-flash-preview', contents: `Short health tip for ${name}.` });
    return res.text || "Stay active!";
  } catch { 
    return "Eat healthy!"; 
  }
};

export const fetchNotifications = async (id: string) => {
  return [{ id: 1, message: 'Welcome to MedPulse!', createdAt: new Date().toISOString() }];
};

export const uploadReport = async (userId: string, fileData: any) => {
  // Simulated upload - in real app would send multipart form data to app.py upload route
  const db = localDb.getDb();
  const newRec: MedicalRecord = { id: Math.random().toString(36).substr(2,9), patientId: userId, doctorId: '2', date: new Date().toISOString().split('T')[0], diagnosis: 'Report: ' + fileData.name, prescription: 'Awaiting Review', reportUrl: fileData.base64, reportName: fileData.name };
  db.records.push(newRec);
  localDb.saveDb(db);
  return newRec;
};
