from app import app, db, Staff, StaffSchedule, Subject

# Staff members data
staff_members = [
    {"name": "Mrs. Patel", "position": "Senior Teacher", "department": "Languages", "contact": "patel@school.edu"},
    {"name": "Mr. Sharma", "position": "Senior Teacher", "department": "Mathematics", "contact": "sharma@school.edu"},
    {"name": "Mrs. Verma", "position": "Senior Teacher", "department": "Languages", "contact": "verma@school.edu"},
    {"name": "Ms. Shah", "position": "Teacher", "department": "Arts", "contact": "shah@school.edu"},
    {"name": "Mr. Desai", "position": "Senior Teacher", "department": "Science", "contact": "desai@school.edu"},
    {"name": "Mrs. Joshi", "position": "Teacher", "department": "Environmental Studies", "contact": "joshi@school.edu"},
    {"name": "Ms. Williams", "position": "Teacher", "department": "Languages", "contact": "williams@school.edu"},
    {"name": "Mr. Mehta", "position": "Teacher", "department": "Craft", "contact": "mehta@school.edu"},
    {"name": "Ms. Rao", "position": "Teacher", "department": "Arts", "contact": "rao@school.edu"},
    {"name": "Mr. Kumar", "position": "Principal", "department": "Administration", "contact": "principal@school.edu"},
    {"name": "Mrs. Gupta", "position": "Vice Principal", "department": "Administration", "contact": "viceprincipal@school.edu"},
    {"name": "Mr. Singh", "position": "Administrator", "department": "Administration", "contact": "admin@school.edu"},
    {"name": "Mrs. Reddy", "position": "Counselor", "department": "Student Affairs", "contact": "counselor@school.edu"},
    {"name": "Mr. Kapoor", "position": "Librarian", "department": "Library", "contact": "library@school.edu"}
]

# Function to seed the staff data and create their schedules based on the subject timetable
def seed_staff_data():
    with app.app_context():
        print("Creating staff records...")
        
        # Clear existing staff and schedules
        StaffSchedule.query.delete()
        Staff.query.delete()
        
        # Create staff records
        staff_records = {}
        for staff_data in staff_members:
            staff = Staff(**staff_data)
            db.session.add(staff)
            db.session.flush()
            staff_records[staff.name] = staff.id
        
        db.session.commit()
        print(f"✓ Added {len(staff_members)} staff members")
        
        # Get existing subjects to find corresponding teachers
        subjects = Subject.query.all()
        subject_by_teacher = {}
        subject_ids = {}
        
        for subject in subjects:
            subject_by_teacher[subject.teacher] = subject
            subject_ids[subject.name] = subject.id
        
        # Administrative Staff Schedule - fixed schedule
        admin_schedule = {
            "Mr. Kumar": [  # Principal
                {"day": "Monday", "time": "08:10-10:25", "task": "Administrative Duties", "location": "Principal's Office"},
                {"day": "Monday", "time": "10:25-11:55", "task": "Teacher Meetings", "location": "Conference Room"},
                {"day": "Monday", "time": "11:55-14:10", "task": "Administrative Duties", "location": "Principal's Office"},
                {"day": "Tuesday", "time": "08:10-11:10", "task": "Administrative Duties", "location": "Principal's Office"},
                {"day": "Tuesday", "time": "11:10-13:25", "task": "School Inspection", "location": "Campus"},
                {"day": "Wednesday", "time": "08:10-11:10", "task": "Parent Meetings", "location": "Principal's Office"},
                {"day": "Wednesday", "time": "11:10-14:10", "task": "Administrative Duties", "location": "Principal's Office"},
                {"day": "Thursday", "time": "08:10-11:10", "task": "Administrative Duties", "location": "Principal's Office"},
                {"day": "Thursday", "time": "11:10-13:25", "task": "Staff Meetings", "location": "Conference Room"},
                {"day": "Friday", "time": "08:10-11:10", "task": "Administrative Duties", "location": "Principal's Office"},
                {"day": "Friday", "time": "11:10-13:25", "task": "Community Outreach", "location": "Various"}
            ],
            "Mrs. Gupta": [  # Vice Principal
                {"day": "Monday", "time": "08:10-11:10", "task": "Administrative Duties", "location": "VP's Office"},
                {"day": "Monday", "time": "11:10-14:10", "task": "Student Discipline", "location": "VP's Office"},
                {"day": "Tuesday", "time": "08:10-10:25", "task": "Administrative Duties", "location": "VP's Office"},
                {"day": "Tuesday", "time": "10:25-13:25", "task": "Teacher Evaluations", "location": "Classrooms"},
                {"day": "Wednesday", "time": "08:10-11:10", "task": "Administrative Duties", "location": "VP's Office"},
                {"day": "Wednesday", "time": "11:10-14:10", "task": "Department Meetings", "location": "Conference Room"},
                {"day": "Thursday", "time": "08:10-11:10", "task": "Administrative Duties", "location": "VP's Office"},
                {"day": "Thursday", "time": "11:10-13:25", "task": "Student Affairs", "location": "VP's Office"},
                {"day": "Friday", "time": "08:10-11:10", "task": "Administrative Duties", "location": "VP's Office"},
                {"day": "Friday", "time": "11:10-13:25", "task": "Staff Development", "location": "Conference Room"}
            ],
            "Mr. Singh": [  # Administrator
                {"day": "Monday", "time": "08:10-14:10", "task": "Administrative Duties", "location": "Admin Office"},
                {"day": "Tuesday", "time": "08:10-14:10", "task": "Administrative Duties", "location": "Admin Office"},
                {"day": "Wednesday", "time": "08:10-14:10", "task": "Administrative Duties", "location": "Admin Office"},
                {"day": "Thursday", "time": "08:10-14:10", "task": "Administrative Duties", "location": "Admin Office"},
                {"day": "Friday", "time": "08:10-14:10", "task": "Administrative Duties", "location": "Admin Office"}
            ],
            "Mrs. Reddy": [  # Counselor
                {"day": "Monday", "time": "08:10-14:10", "task": "Student Counseling", "location": "Counseling Office"},
                {"day": "Tuesday", "time": "08:10-14:10", "task": "Student Counseling", "location": "Counseling Office"},
                {"day": "Wednesday", "time": "08:10-14:10", "task": "Student Counseling", "location": "Counseling Office"},
                {"day": "Thursday", "time": "08:10-14:10", "task": "Student Counseling", "location": "Counseling Office"},
                {"day": "Friday", "time": "08:10-14:10", "task": "Student Counseling", "location": "Counseling Office"}
            ],
            "Mr. Kapoor": [  # Librarian
                {"day": "Monday", "time": "08:10-14:10", "task": "Library Duties", "location": "Library"},
                {"day": "Tuesday", "time": "08:10-14:10", "task": "Library Duties", "location": "Library"},
                {"day": "Wednesday", "time": "08:10-14:10", "task": "Library Duties", "location": "Library"},
                {"day": "Thursday", "time": "08:10-14:10", "task": "Library Duties", "location": "Library"},
                {"day": "Friday", "time": "08:10-14:10", "task": "Library Duties", "location": "Library"}
            ]
        }
        
        # Add administrative staff schedules
        admin_schedules_count = 0
        for staff_name, schedules in admin_schedule.items():
            staff_id = staff_records.get(staff_name)
            if not staff_id:
                continue
                
            for schedule in schedules:
                start_time, end_time = schedule["time"].split("-")
                
                staff_schedule = StaffSchedule(
                    day=schedule["day"],
                    start_time=start_time,
                    end_time=end_time,
                    task=schedule["task"],
                    location=schedule["location"],
                    staff_id=staff_id
                )
                db.session.add(staff_schedule)
                admin_schedules_count += 1
        
        db.session.commit()
        print(f"✓ Added {admin_schedules_count} administrative staff schedules")
        
        # Now add teaching staff schedules based on subjects they teach
        from app import TimeSlot
        
        # Get all existing time slots
        time_slots = TimeSlot.query.all()
        teaching_schedules_count = 0
        
        for slot in time_slots:
            subject = slot.subject
            staff_name = subject.teacher
            staff_id = staff_records.get(staff_name)
            
            if staff_id:
                staff_schedule = StaffSchedule(
                    day=slot.day,
                    start_time=slot.start_time,
                    end_time=slot.end_time,
                    task=f"Teaching {subject.name}",
                    location="Classroom",
                    staff_id=staff_id,
                    subject_id=subject.id
                )
                db.session.add(staff_schedule)
                teaching_schedules_count += 1
        
        # Add teacher preparation periods and department meetings
        for staff_data in staff_members:
            if "Teacher" in staff_data["position"]:
                staff_id = staff_records.get(staff_data["name"])
                
                # Add prep period
                prep_schedule = StaffSchedule(
                    day="Monday",
                    start_time="14:10",
                    end_time="14:55",
                    task="Preparation Period",
                    location="Staff Room",
                    staff_id=staff_id
                )
                db.session.add(prep_schedule)
                
                # Add department meeting
                dept_schedule = StaffSchedule(
                    day="Friday",
                    start_time="13:25",
                    end_time="14:55",
                    task=f"{staff_data['department']} Department Meeting",
                    location="Conference Room",
                    staff_id=staff_id
                )
                db.session.add(dept_schedule)
                teaching_schedules_count += 2
                
        db.session.commit()
        print(f"✓ Added {teaching_schedules_count} teaching staff schedules")
        
        print("Staff timetable creation complete!")

if __name__ == "__main__":
    seed_staff_data() 