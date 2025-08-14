from app import app, db, Subject, TimeSlot

# Subjects as specified by the user
subjects = [
    {"name": "Gujarati", "code": "GUJ", "teacher": "Mrs. Patel"},
    {"name": "Maths", "code": "MTH", "teacher": "Mr. Sharma"},
    {"name": "Hindi", "code": "HIN", "teacher": "Mrs. Verma"},
    {"name": "Arts", "code": "ART", "teacher": "Ms. Shah"},
    {"name": "Science", "code": "SCI", "teacher": "Mr. Desai"},
    {"name": "EVS", "code": "EVS", "teacher": "Mrs. Joshi"},
    {"name": "English", "code": "ENG", "teacher": "Ms. Williams"},
    {"name": "Craft", "code": "CRF", "teacher": "Mr. Mehta"},
    {"name": "Drawing", "code": "DRW", "teacher": "Ms. Rao"}
]

# Our timetable structure - ensures Arts and Drawing each have 2 classes per week
# and other subjects are well distributed
timetable_structure = {
    "Monday": [
        {"time": "08:10-08:55", "subject": "Gujarati"},
        {"time": "08:55-09:40", "subject": "Maths"},
        {"time": "09:40-10:25", "subject": "Arts"},  # Arts - First class
        {"time": "10:25-11:10", "subject": "Science"},
        {"time": "11:10-11:55", "subject": "English"},
        {"time": "11:55-12:40", "subject": "Hindi"},
        {"time": "12:40-13:25", "subject": "EVS"},
        {"time": "13:25-14:10", "subject": "Craft"},
        {"time": "14:10-14:55", "subject": None},
    ],
    "Tuesday": [
        {"time": "08:10-08:55", "subject": "Maths"},
        {"time": "08:55-09:40", "subject": "English"},
        {"time": "09:40-10:25", "subject": "Science"},
        {"time": "10:25-11:10", "subject": "Drawing"},  # Drawing - First class
        {"time": "11:10-11:55", "subject": "Hindi"},
        {"time": "11:55-12:40", "subject": "Gujarati"},
        {"time": "12:40-13:25", "subject": "Craft"},
        {"time": "13:25-14:10", "subject": "EVS"},
        {"time": "14:10-14:55", "subject": None},
    ],
    "Wednesday": [
        {"time": "08:10-08:55", "subject": "English"},
        {"time": "08:55-09:40", "subject": "Science"},
        {"time": "09:40-10:25", "subject": "Maths"},
        {"time": "10:25-11:10", "subject": "Gujarati"},
        {"time": "11:10-11:55", "subject": "EVS"},
        {"time": "11:55-12:40", "subject": "Hindi"},
        {"time": "12:40-13:25", "subject": "Craft"},
        {"time": "13:25-14:10", "subject": None},
        {"time": "14:10-14:55", "subject": None},
    ],
    "Thursday": [
        {"time": "08:10-08:55", "subject": "Hindi"},
        {"time": "08:55-09:40", "subject": "Gujarati"},
        {"time": "09:40-10:25", "subject": "Arts"},  # Arts - Second class
        {"time": "10:25-11:10", "subject": "Maths"},
        {"time": "11:10-11:55", "subject": "Science"},
        {"time": "11:55-12:40", "subject": "English"},
        {"time": "12:40-13:25", "subject": "Craft"},
        {"time": "13:25-14:10", "subject": "EVS"},
        {"time": "14:10-14:55", "subject": None},
    ],
    "Friday": [
        {"time": "08:10-08:55", "subject": "Science"},
        {"time": "08:55-09:40", "subject": "EVS"},
        {"time": "09:40-10:25", "subject": "English"},
        {"time": "10:25-11:10", "subject": "Drawing"},  # Drawing - Second class
        {"time": "11:10-11:55", "subject": "Gujarati"},
        {"time": "11:55-12:40", "subject": "Maths"},
        {"time": "12:40-13:25", "subject": "Hindi"},
        {"time": "13:25-14:10", "subject": None},
        {"time": "14:10-14:55", "subject": None},
    ],
    "Saturday": [
        {"time": "08:10-08:55", "subject": "Hindi"},
        {"time": "08:55-09:40", "subject": "Gujarati"},
        {"time": "09:40-10:25", "subject": "Maths"},
        {"time": "10:25-11:10", "subject": "English"},
        {"time": "11:10-11:55", "subject": "Science"},
        {"time": "11:55-12:40", "subject": "EVS"},
        {"time": "12:40-13:25", "subject": None},
        {"time": "13:25-14:10", "subject": None},
        {"time": "14:10-14:55", "subject": None},
    ]
}

def seed_database():
    with app.app_context():
        # Clear existing data
        TimeSlot.query.delete()
        Subject.query.delete()
        
        # Add subjects and store their IDs
        subject_ids = {}
        for subject_data in subjects:
            subject = Subject(**subject_data)
            db.session.add(subject)
            db.session.flush()  # To get the ID before commit
            subject_ids[subject_data["name"]] = subject.id
        
        # Add timetable entries
        for day, slots in timetable_structure.items():
            for slot in slots:
                if slot["subject"] is not None:
                    subject_id = subject_ids[slot["subject"]]
                    start_time, end_time = slot["time"].split("-")
                    
                    time_slot = TimeSlot(
                        day=day,
                        start_time=start_time,
                        end_time=end_time,
                        subject_id=subject_id
                    )
                    db.session.add(time_slot)
        
        db.session.commit()
        print("✓ Timetable created successfully!")
        
        # Summary information
        print("\nTimetable Summary:")
        print("=================")
        
        # Count occurrences of each subject
        subject_counts = {}
        for day, slots in timetable_structure.items():
            for slot in slots:
                if slot["subject"]:
                    subject_counts[slot["subject"]] = subject_counts.get(slot["subject"], 0) + 1
        
        print("\nSubject distribution (weekly):")
        for subject_name, count in subject_counts.items():
            print(f"  {subject_name}: {count} classes")
            
        print("\nArts classes: Monday (3rd period), Thursday (3rd period)")
        print("Drawing classes: Tuesday (4th period), Friday (4th period)")

if __name__ == "__main__":
    seed_database() 