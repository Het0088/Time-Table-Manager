from flask import Flask, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from datetime import datetime
import os

app = Flask(__name__)
CORS(app)

# Database configuration
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///timetable.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
db = SQLAlchemy(app)

# Models
class Class(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(20), nullable=False)  # Class 1, Class 2, etc.
    divisions = db.relationship('Division', backref='class_ref', lazy=True)

class Division(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(10), nullable=False)  # A, B, C, etc.
    class_id = db.Column(db.Integer, db.ForeignKey('class.id'), nullable=False)
    time_slots = db.relationship('TimeSlot', backref='division_ref', lazy=True)

class Subject(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    code = db.Column(db.String(20), unique=True, nullable=False)
    teacher = db.Column(db.String(100), nullable=False)
    class_id = db.Column(db.Integer, db.ForeignKey('class.id'), nullable=True)

class TimeSlot(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    day = db.Column(db.String(10), nullable=False)  # Monday, Tuesday, etc.
    start_time = db.Column(db.String(8), nullable=False)  # HH:MM format
    end_time = db.Column(db.String(8), nullable=False)  # HH:MM format
    subject_id = db.Column(db.Integer, db.ForeignKey('subject.id'), nullable=False)
    subject = db.relationship('Subject', backref=db.backref('time_slots', lazy=True))
    division_id = db.Column(db.Integer, db.ForeignKey('division.id'), nullable=False)

class Staff(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    position = db.Column(db.String(100), nullable=False)
    department = db.Column(db.String(100), nullable=False)
    contact = db.Column(db.String(100), nullable=True)
    qualification = db.Column(db.String(200), nullable=True)
    subjects = db.relationship('Subject', secondary='staff_subjects', backref='staff')

# Association table for staff subjects
staff_subjects = db.Table('staff_subjects',
    db.Column('staff_id', db.Integer, db.ForeignKey('staff.id'), primary_key=True),
    db.Column('subject_id', db.Integer, db.ForeignKey('subject.id'), primary_key=True)
)

class StaffSchedule(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    day = db.Column(db.String(10), nullable=False)  # Monday, Tuesday, etc.
    start_time = db.Column(db.String(8), nullable=False)  # HH:MM format
    end_time = db.Column(db.String(8), nullable=False)  # HH:MM format
    task = db.Column(db.String(200), nullable=True)
    location = db.Column(db.String(100), nullable=True)
    staff_id = db.Column(db.Integer, db.ForeignKey('staff.id'), nullable=False)
    staff = db.relationship('Staff', backref=db.backref('schedules', lazy=True))
    subject_id = db.Column(db.Integer, db.ForeignKey('subject.id'), nullable=True)
    subject = db.relationship('Subject', backref=db.backref('staff_schedules', lazy=True))
    division_id = db.Column(db.Integer, db.ForeignKey('division.id'), nullable=True)
    division = db.relationship('Division', backref=db.backref('staff_schedules', lazy=True))

# Routes
# Classes API
@app.route('/api/classes', methods=['GET'])
def get_classes():
    classes = Class.query.all()
    result = []
    
    for cls in classes:
        divisions_data = []
        for div in cls.divisions:
            divisions_data.append({
                'id': div.id,
                'name': div.name
            })
        
        result.append({
            'id': cls.id,
            'name': cls.name,
            'divisions': divisions_data
        })
    
    return jsonify(result)

@app.route('/api/classes', methods=['POST'])
def create_class():
    data = request.get_json()
    new_class = Class(
        name=data['name']
    )
    db.session.add(new_class)
    db.session.commit()
    return jsonify({'message': 'Class created successfully', 'id': new_class.id}), 201

# Divisions API
@app.route('/api/divisions', methods=['GET'])
def get_divisions():
    divisions = Division.query.all()
    result = []
    
    for div in divisions:
        cls = Class.query.get(div.class_id)
        result.append({
            'id': div.id,
            'name': div.name,
            'class_id': div.class_id,
            'class_name': cls.name if cls else None
        })
    
    return jsonify(result)

@app.route('/api/divisions', methods=['POST'])
def create_division():
    data = request.get_json()
    new_division = Division(
        name=data['name'],
        class_id=data['class_id']
    )
    db.session.add(new_division)
    db.session.commit()
    return jsonify({'message': 'Division created successfully', 'id': new_division.id}), 201

@app.route('/api/classes/<int:class_id>/divisions', methods=['GET'])
def get_class_divisions(class_id):
    cls = Class.query.get_or_404(class_id)
    result = []
    
    for div in cls.divisions:
        result.append({
            'id': div.id,
            'name': div.name
        })
    
    return jsonify(result)

@app.route('/api/subjects', methods=['GET'])
def get_subjects():
    subjects = Subject.query.all()
    return jsonify([{
        'id': subject.id,
        'name': subject.name,
        'code': subject.code,
        'teacher': subject.teacher,
        'class_id': subject.class_id
    } for subject in subjects])

@app.route('/api/subjects', methods=['POST'])
def create_subject():
    data = request.get_json()
    new_subject = Subject(
        name=data['name'],
        code=data['code'],
        teacher=data['teacher'],
        class_id=data.get('class_id')
    )
    db.session.add(new_subject)
    db.session.commit()
    return jsonify({'message': 'Subject created successfully', 'id': new_subject.id}), 201

@app.route('/api/timetable', methods=['GET'])
def get_timetable():
    division_id = request.args.get('division_id')
    
    if division_id:
        time_slots = TimeSlot.query.filter_by(division_id=division_id).all()
    else:
        time_slots = TimeSlot.query.all()
    
    result = []
    
    for slot in time_slots:
        division = Division.query.get(slot.division_id)
        class_name = None
        division_name = None
        
        if division:
            division_name = division.name
            cls = Class.query.get(division.class_id)
            if cls:
                class_name = cls.name
        
        result.append({
            'id': slot.id,
            'day': slot.day,
            'start_time': slot.start_time,
            'end_time': slot.end_time,
            'division_id': slot.division_id,
            'division_name': division_name,
            'class_name': class_name,
            'subject': {
                'id': slot.subject.id,
                'name': slot.subject.name,
                'code': slot.subject.code,
                'teacher': slot.subject.teacher
            }
        })
    
    return jsonify(result)

@app.route('/api/timetable', methods=['POST'])
def create_time_slot():
    data = request.get_json()
    
    # Check for faculty conflicts
    existing_slots = TimeSlot.query.filter_by(
        day=data['day'],
        start_time=data['start_time'],
        end_time=data['end_time']
    ).all()
    
    subject = Subject.query.get(data['subject_id'])
    
    for slot in existing_slots:
        if slot.subject.teacher == subject.teacher:
            division = Division.query.get(slot.division_id)
            division_name = division.name if division else ""
            cls = Class.query.get(division.class_id if division else None)
            class_name = cls.name if cls else ""
            
            return jsonify({
                'error': 'Faculty conflict detected',
                'message': f'Teacher {subject.teacher} is already scheduled during this time slot in {class_name} {division_name}'
            }), 400
    
    new_slot = TimeSlot(
        day=data['day'],
        start_time=data['start_time'],
        end_time=data['end_time'],
        subject_id=data['subject_id'],
        division_id=data['division_id']
    )
    db.session.add(new_slot)
    db.session.commit()
    return jsonify({'message': 'Time slot created successfully', 'id': new_slot.id}), 201

@app.route('/api/staff', methods=['GET'])
def get_staff():
    staff = Staff.query.all()
    return jsonify([{
        'id': s.id,
        'name': s.name,
        'position': s.position,
        'department': s.department,
        'contact': s.contact,
        'qualification': s.qualification,
        'subjects': [{
            'id': subject.id,
            'name': subject.name,
            'code': subject.code
        } for subject in s.subjects]
    } for s in staff])

@app.route('/api/staff', methods=['POST'])
def create_staff():
    data = request.get_json()
    new_staff = Staff(
        name=data['name'],
        position=data['position'],
        department=data['department'],
        contact=data.get('contact', ''),
        qualification=data.get('qualification', '')
    )
    db.session.add(new_staff)
    db.session.commit()
    
    # Add subject associations if provided
    if 'subject_ids' in data:
        for subject_id in data['subject_ids']:
            subject = Subject.query.get(subject_id)
            if subject:
                new_staff.subjects.append(subject)
        db.session.commit()
    
    return jsonify({'message': 'Staff member added successfully', 'id': new_staff.id}), 201

@app.route('/api/staff/<int:staff_id>/schedule', methods=['GET'])
def get_staff_schedule(staff_id):
    staff = Staff.query.get_or_404(staff_id)
    schedules = StaffSchedule.query.filter_by(staff_id=staff_id).all()
    
    result = []
    
    for schedule in schedules:
        division_data = None
        if schedule.division:
            division = schedule.division
            cls = Class.query.get(division.class_id)
            division_data = {
                'id': division.id,
                'name': division.name,
                'class_name': cls.name if cls else None
            }
        
        result.append({
            'id': schedule.id,
            'day': schedule.day,
            'start_time': schedule.start_time,
            'end_time': schedule.end_time,
            'task': schedule.task,
            'location': schedule.location,
            'subject': {
                'id': schedule.subject.id,
                'name': schedule.subject.name,
                'code': schedule.subject.code
            } if schedule.subject else None,
            'division': division_data
        })
    
    return jsonify(result)

@app.route('/api/staff/schedule', methods=['GET'])
def get_all_staff_schedules():
    schedules = StaffSchedule.query.all()
    
    result = []
    
    for schedule in schedules:
        division_data = None
        if schedule.division:
            division = schedule.division
            cls = Class.query.get(division.class_id)
            division_data = {
                'id': division.id,
                'name': division.name,
                'class_name': cls.name if cls else None
            }
        
        result.append({
            'id': schedule.id,
            'day': schedule.day,
            'start_time': schedule.start_time,
            'end_time': schedule.end_time,
            'task': schedule.task,
            'location': schedule.location,
            'staff': {
                'id': schedule.staff.id,
                'name': schedule.staff.name,
                'position': schedule.staff.position
            },
            'subject': {
                'id': schedule.subject.id,
                'name': schedule.subject.name,
                'code': schedule.subject.code
            } if schedule.subject else None,
            'division': division_data
        })
    
    return jsonify(result)

@app.route('/api/staff/schedule', methods=['POST'])
def create_staff_schedule():
    data = request.get_json()
    
    # Check for faculty conflicts
    existing_schedules = StaffSchedule.query.filter_by(
        day=data['day'],
        start_time=data['start_time'],
        end_time=data['end_time']
    ).all()
    
    for schedule in existing_schedules:
        if schedule.staff_id == data['staff_id']:
            return jsonify({
                'error': 'Schedule conflict detected',
                'message': f'Staff member is already scheduled during this time slot'
            }), 400
    
    new_schedule = StaffSchedule(
        day=data['day'],
        start_time=data['start_time'],
        end_time=data['end_time'],
        task=data.get('task', ''),
        location=data.get('location', ''),
        staff_id=data['staff_id'],
        subject_id=data.get('subject_id'),
        division_id=data.get('division_id')
    )
    
    db.session.add(new_schedule)
    db.session.commit()
    return jsonify({'message': 'Staff schedule created successfully', 'id': new_schedule.id}), 201

@app.route('/api/validate-timetable', methods=['GET'])
def validate_timetable():
    # Validates the timetable for conflicts
    errors = []
    warnings = []
    
    # 1. Check for faculty conflicts
    time_slots = TimeSlot.query.all()
    slot_dict = {}
    
    for slot in time_slots:
        key = f"{slot.day}_{slot.start_time}_{slot.end_time}"
        if key not in slot_dict:
            slot_dict[key] = []
        slot_dict[key].append(slot)
    
    for key, slots in slot_dict.items():
        teachers = {}
        for slot in slots:
            teacher = slot.subject.teacher
            if teacher in teachers:
                division1 = Division.query.get(teachers[teacher].division_id)
                division2 = Division.query.get(slot.division_id)
                
                class1 = Class.query.get(division1.class_id) if division1 else None
                class2 = Class.query.get(division2.class_id) if division2 else None
                
                class1_name = class1.name if class1 else ""
                class2_name = class2.name if class2 else ""
                
                division1_name = division1.name if division1 else ""
                division2_name = division2.name if division2 else ""
                
                errors.append({
                    'type': 'faculty_conflict',
                    'message': f"Teacher {teacher} is assigned to multiple classes at the same time: {key}",
                    'details': {
                        'teacher': teacher,
                        'time': key,
                        'first_assignment': f"{class1_name} {division1_name}",
                        'second_assignment': f"{class2_name} {division2_name}"
                    }
                })
            else:
                teachers[teacher] = slot
    
    # 2. Check for missing subjects
    divisions = Division.query.all()
    
    for division in divisions:
        subjects_taught = {}
        division_slots = TimeSlot.query.filter_by(division_id=division.id).all()
        
        for slot in division_slots:
            subject_id = slot.subject_id
            if subject_id not in subjects_taught:
                subjects_taught[subject_id] = 0
            subjects_taught[subject_id] += 1
        
        # Check for Arts and Drawing (requirements from TIMETABLE_GUIDE.md)
        arts_subject = Subject.query.filter_by(name='Arts').first()
        drawing_subject = Subject.query.filter_by(name='Drawing').first()
        
        cls = Class.query.get(division.class_id)
        class_name = cls.name if cls else ""
        
        if arts_subject and subjects_taught.get(arts_subject.id, 0) != 2:
            warnings.append({
                'type': 'subject_requirement',
                'message': f"Arts should have exactly 2 lectures per week for {class_name} {division.name}, but has {subjects_taught.get(arts_subject.id, 0)}"
            })
        
        if drawing_subject and subjects_taught.get(drawing_subject.id, 0) != 2:
            warnings.append({
                'type': 'subject_requirement',
                'message': f"Drawing should have exactly 2 lectures per week for {class_name} {division.name}, but has {subjects_taught.get(drawing_subject.id, 0)}"
            })
    
    return jsonify({
        'valid': len(errors) == 0,
        'errors': errors,
        'warnings': warnings
    })

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(debug=True) 