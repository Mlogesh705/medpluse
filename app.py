
from flask import Flask, request, jsonify, session, send_from_directory
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
from werkzeug.utils import secure_filename
import os
from datetime import datetime

app = Flask(__name__)
app.secret_key = 'medpulse_secret_key_99'
CORS(app, supports_credentials=True)

# Database Configuration
basedir = os.path.abspath(os.path.dirname(__file__))
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///' + os.path.join(basedir, 'hospital.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['UPLOAD_FOLDER'] = os.path.join(basedir, 'static/uploads')

if not os.path.exists(app.config['UPLOAD_FOLDER']):
    os.makedirs(app.config['UPLOAD_FOLDER'])

db = SQLAlchemy(app)

# --- Database Models ---

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(100), unique=True, nullable=False)
    password = db.Column(db.String(200), nullable=False)
    role = db.Column(db.String(20), nullable=False) # ADMIN, DOCTOR, PATIENT

class Patient(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    dob = db.Column(db.String(20))
    gender = db.Column(db.String(10))
    blood_group = db.Column(db.String(5))
    phone = db.Column(db.String(20))
    address = db.Column(db.Text)

class Doctor(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    department = db.Column(db.String(50))
    specialization = db.Column(db.String(100))
    availability = db.Column(db.String(200))

class Appointment(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    patient_id = db.Column(db.Integer, db.ForeignKey('user.id'))
    doctor_id = db.Column(db.Integer, db.ForeignKey('user.id'))
    date = db.Column(db.String(20))
    time = db.Column(db.String(20))
    department = db.Column(db.String(50))
    status = db.Column(db.String(20), default='PENDING') 
    reason = db.Column(db.Text)
    doctor_notes = db.Column(db.Text)
    vitals = db.Column(db.String(100))

class MedicalRecord(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    patient_id = db.Column(db.Integer, db.ForeignKey('user.id'))
    doctor_id = db.Column(db.Integer, db.ForeignKey('user.id'))
    date = db.Column(db.String(20))
    diagnosis = db.Column(db.Text)
    prescription = db.Column(db.Text)
    report_name = db.Column(db.String(200))
    report_url = db.Column(db.Text)

class Bill(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    patient_id = db.Column(db.Integer, db.ForeignKey('user.id'))
    date = db.Column(db.String(20))
    description = db.Column(db.String(200))
    consultation_fee = db.Column(db.Float, default=0.0)
    medicine_charges = db.Column(db.Float, default=0.0)
    total_amount = db.Column(db.Float, default=0.0)
    status = db.Column(db.String(20), default='UNPAID') # PAID, UNPAID

# --- Initialization & Seeding ---
with app.app_context():
    db.create_all()
    if not User.query.filter_by(email='admin@medpulse.com').first():
        # Create Hashed Passwords
        pwd = generate_password_hash('password123')
        
        admin_u = User(name='Admin Manager', email='admin@medpulse.com', password=pwd, role='ADMIN')
        doctor_u = User(name='Dr. Sarah Smith', email='sarah@medpulse.com', password=pwd, role='DOCTOR')
        patient_u = User(name='John Doe', email='john@gmail.com', password=pwd, role='PATIENT')
        
        db.session.add_all([admin_u, doctor_u, patient_u])
        db.session.commit()
        
        doc = Doctor(user_id=doctor_u.id, department='Cardiology', specialization='Heart Specialist', availability='Mon, Wed, Fri')
        pat = Patient(user_id=patient_u.id, dob='1990-01-01', gender='Male', blood_group='O+', phone='9876543210', address='Central Park, NY')
        
        db.session.add_all([doc, pat])
        db.session.commit()

# --- Auth Routes ---

@app.route('/api/register', methods=['POST'])
def register():
    data = request.json
    if User.query.filter_by(email=data.get('email')).first():
        return jsonify({'error': 'Email already exists'}), 400
    
    new_user = User(
        name=data.get('name'),
        email=data.get('email'),
        password=generate_password_hash(data.get('password')),
        role='PATIENT'
    )
    db.session.add(new_user)
    db.session.commit()
    
    new_patient = Patient(user_id=new_user.id, phone=data.get('phone', ''))
    db.session.add(new_patient)
    db.session.commit()
    
    return jsonify({'message': 'Registration successful', 'id': str(new_user.id)})

@app.route('/api/login', methods=['POST'])
def login():
    data = request.json
    user = User.query.filter_by(email=data.get('email')).first()
    if user and check_password_hash(user.password, data.get('password')):
        return jsonify({
            'id': str(user.id),
            'name': user.name,
            'email': user.email,
            'role': user.role
        })
    return jsonify({'error': 'Invalid credentials'}), 401

# --- Admin Routes ---

@app.route('/api/admin/patients', methods=['GET'])
def get_all_patients():
    patients = db.session.query(User, Patient).join(Patient, User.id == Patient.user_id).all()
    return jsonify([{
        'id': str(u.id),
        'name': u.name,
        'email': u.email,
        'role': u.role,
        'phone': p.phone,
        'bloodGroup': p.blood_group,
        'address': p.address
    } for u, p in patients])

@app.route('/api/admin/doctors', methods=['GET', 'POST'])
def manage_doctors():
    if request.method == 'POST':
        data = request.json
        u = User(name=data['name'], email=data['email'], password=generate_password_hash('password123'), role='DOCTOR')
        db.session.add(u)
        db.session.commit()
        d = Doctor(user_id=u.id, department=data['department'], specialization=data['specialization'])
        db.session.add(d)
        db.session.commit()
        return jsonify({'message': 'Doctor added'})
    
    doctors = db.session.query(User, Doctor).join(Doctor, User.id == Doctor.user_id).all()
    return jsonify([{
        'id': str(u.id),
        'name': u.name,
        'email': u.email,
        'department': d.department,
        'specialization': d.specialization
    } for u, d in doctors])

@app.route('/api/admin/users/<user_id>', methods=['DELETE'])
def delete_user(user_id):
    u = User.query.get(user_id)
    if u:
        # Delete related records
        Patient.query.filter_by(user_id=user_id).delete()
        Doctor.query.filter_by(user_id=user_id).delete()
        Appointment.query.filter_by(patient_id=user_id).delete()
        Appointment.query.filter_by(doctor_id=user_id).delete()
        db.session.delete(u)
        db.session.commit()
        return jsonify({'message': 'User deleted'})
    return jsonify({'error': 'Not found'}), 404

# --- Billing Routes ---

@app.route('/api/admin/bills', methods=['POST'])
def create_bill():
    data = request.json
    total = float(data['consultationFee']) + float(data['medicineCharges'])
    new_bill = Bill(
        patient_id=data['patientId'],
        date=datetime.now().strftime('%Y-%m-%d'),
        description=data['description'],
        consultation_fee=data['consultationFee'],
        medicine_charges=data['medicineCharges'],
        total_amount=total,
        status='UNPAID'
    )
    db.session.add(new_bill)
    db.session.commit()
    return jsonify({'message': 'Bill generated'})

@app.route('/api/bills', methods=['GET'])
def get_user_bills():
    user_id = request.args.get('userId')
    bills = Bill.query.filter_by(patient_id=user_id).all()
    return jsonify([{
        'id': str(b.id),
        'date': b.date,
        'description': b.description,
        'amount': b.total_amount,
        'totalAmount': b.total_amount,
        'status': b.status
    } for b in bills])

@app.route('/api/bills/pay/<bill_id>', methods=['POST'])
def pay_bill(bill_id):
    bill = Bill.query.get(bill_id)
    if bill:
        bill.status = 'PAID'
        db.session.commit()
        return jsonify({'message': 'Success'})
    return jsonify({'error': 'Not found'}), 404

# --- Appointment Routes ---

@app.route('/api/appointments', methods=['GET', 'POST'])
def manage_appointments():
    if request.method == 'POST':
        data = request.json
        appo = Appointment(
            patient_id=data['patientId'],
            doctor_id=data.get('doctorId'),
            date=data['date'],
            time=data['time'],
            department=data['department'],
            reason=data.get('reason', '')
        )
        db.session.add(appo)
        db.session.commit()
        return jsonify({'message': 'Success', 'id': str(appo.id)})
    
    user_id = request.args.get('userId')
    role = request.args.get('role')
    
    query = db.session.query(Appointment, User.name.label('patient_name')).join(User, Appointment.patient_id == User.id)
    
    if role == 'PATIENT':
        apps = query.filter(Appointment.patient_id == user_id).all()
    elif role == 'DOCTOR':
        apps = query.filter(Appointment.doctor_id == user_id).all()
    else:
        apps = query.all()
        
    return jsonify([{
        'id': str(a.Appointment.id),
        'patientId': str(a.Appointment.patient_id),
        'patientName': a.patient_name,
        'date': a.Appointment.date,
        'time': a.Appointment.time,
        'department': a.Appointment.department,
        'status': a.Appointment.status,
        'reason': a.Appointment.reason,
        'notes': a.Appointment.doctor_notes,
        'vitals': a.Appointment.vitals
    } for a in apps])

@app.route('/api/appointments/<app_id>', methods=['PATCH', 'DELETE'])
def update_appointment(app_id):
    appo = Appointment.query.get(app_id)
    if not appo: return jsonify({'error': 'Not found'}), 404
    if request.method == 'DELETE':
        db.session.delete(appo)
        db.session.commit()
        return jsonify({'message': 'Deleted'})
    
    data = request.json
    if 'status' in data: appo.status = data['status']
    if 'notes' in data: appo.doctor_notes = data['notes']
    if 'vitals' in data: appo.vitals = data['vitals']
    db.session.commit()
    return jsonify({'message': 'Updated'})

# --- Medical Records ---

@app.route('/api/doctor/records', methods=['POST'])
def add_record():
    data = request.json
    rec = MedicalRecord(
        patient_id=data['patientId'],
        doctor_id=data['doctorId'],
        date=datetime.now().strftime('%Y-%m-%d'),
        diagnosis=data['diagnosis'],
        prescription=data['prescription']
    )
    db.session.add(rec)
    db.session.commit()
    return jsonify({'message': 'Record added'})

@app.route('/api/medical-records', methods=['GET'])
def get_records():
    u_id = request.args.get('userId')
    recs = MedicalRecord.query.filter_by(patient_id=u_id).all()
    return jsonify([{
        'id': str(r.id),
        'date': r.date,
        'diagnosis': r.diagnosis,
        'prescription': r.prescription,
        'reportUrl': r.report_url,
        'reportName': r.report_name
    } for r in recs])

# --- Stats & Global ---

@app.route('/api/admin/stats', methods=['GET'])
def admin_stats():
    p_count = User.query.filter_by(role='PATIENT').count()
    d_count = User.query.filter_by(role='DOCTOR').count()
    a_count = Appointment.query.count()
    revenue = db.session.query(db.func.sum(Bill.total_amount)).filter(Bill.status == 'PAID').scalar() or 0
    return jsonify({'patients': p_count, 'doctors': d_count, 'appointments': a_count, 'revenue': revenue})

@app.route('/api/doctors', methods=['GET'])
def get_doctors_list():
    dept = request.args.get('department')
    query = db.session.query(User, Doctor).join(Doctor, User.id == Doctor.user_id)
    if dept:
        query = query.filter(Doctor.department == dept)
    results = query.all()
    return jsonify([{
        'id': str(u.id),
        'name': u.name,
        'department': d.department,
        'specialization': d.specialization
    } for u, d in results])

@app.route('/api/patient/profile/<u_id>', methods=['GET', 'POST'])
def patient_profile(u_id):
    p = Patient.query.filter_by(user_id=u_id).first()
    u = User.query.get(u_id)
    if request.method == 'POST':
        data = request.json
        u.name = data.get('name', u.name)
        p.phone = data.get('phone', p.phone)
        p.address = data.get('address', p.address)
        db.session.commit()
        return jsonify({'message': 'Updated'})
    
    return jsonify({
        'name': u.name,
        'email': u.email,
        'phone': p.phone,
        'address': p.address,
        'bloodGroup': p.blood_group or 'N/A'
    })

if __name__ == '__main__':
    app.run(debug=True, port=5000)
