from app import app, db, Subject, Class
import random

# Primary School Subjects (Class 1-5)
primary_subjects = [
    {"name": "Gujarati", "code": "GUJ", "teacher": "Mrs. Patel"},
    {"name": "Hindi", "code": "HIN", "teacher": "Mrs. Verma"},
    {"name": "English", "code": "ENG", "teacher": "Ms. Williams"},
    {"name": "Mathematics", "code": "MAT", "teacher": "Mr. Sharma"},
    {"name": "Environmental Studies", "code": "EVS", "teacher": "Mrs. Joshi"},
    {"name": "General Knowledge", "code": "GK", "teacher": "Mr. Kumar"},
    {"name": "Computer", "code": "COM", "teacher": "Mr. Jain"},
    {"name": "Arts", "code": "ART", "teacher": "Ms. Shah"},
    {"name": "Drawing", "code": "DRW", "teacher": "Ms. Rao"},
    {"name": "Physical Education", "code": "PE", "teacher": "Mr. Singh"},
    {"name": "Moral Science", "code": "MS", "teacher": "Mrs. Gupta"}
]

# Middle School Subjects (Class 6-8)
middle_subjects = [
    {"name": "Gujarati", "code": "GUJ", "teacher": "Mrs. Patel"},
    {"name": "Hindi", "code": "HIN", "teacher": "Mrs. Verma"},
    {"name": "English", "code": "ENG", "teacher": "Ms. Williams"},
    {"name": "Mathematics", "code": "MAT", "teacher": "Mr. Sharma"},
    {"name": "Science", "code": "SCI", "teacher": "Mr. Desai"},
    {"name": "Social Science", "code": "SST", "teacher": "Mrs. Mishra"},
    {"name": "Sanskrit", "code": "SNS", "teacher": "Dr. Trivedi"},
    {"name": "Computer Science", "code": "CS", "teacher": "Mr. Jain"},
    {"name": "Arts", "code": "ART", "teacher": "Ms. Shah"},
    {"name": "Drawing", "code": "DRW", "teacher": "Ms. Rao"},
    {"name": "Physical Education", "code": "PE", "teacher": "Mr. Singh"}
]

# Secondary School Subjects (Class 9-10)
secondary_subjects = [
    {"name": "Gujarati", "code": "GUJ", "teacher": "Mrs. Patel"},
    {"name": "Hindi", "code": "HIN", "teacher": "Mrs. Verma"},
    {"name": "English", "code": "ENG", "teacher": "Ms. Williams"},
    {"name": "Mathematics", "code": "MAT", "teacher": "Mr. Sharma"},
    {"name": "Science", "code": "SCI", "teacher": "Mr. Desai"},
    {"name": "Social Science", "code": "SST", "teacher": "Mrs. Mishra"},
    {"name": "Information Technology", "code": "IT", "teacher": "Mr. Jain"},
    {"name": "Physical Education", "code": "PE", "teacher": "Mr. Singh"}
]

# Higher Secondary School Subjects (Class 11-12)
# Science Stream
science_subjects = [
    {"name": "English Core", "code": "ENGC", "teacher": "Ms. Williams"},
    {"name": "Physics", "code": "PHY", "teacher": "Dr. Kapoor"},
    {"name": "Chemistry", "code": "CHEM", "teacher": "Dr. Reddy"},
    {"name": "Mathematics", "code": "MAT", "teacher": "Mr. Sharma"},
    {"name": "Biology", "code": "BIO", "teacher": "Dr. Mehta"},
    {"name": "Computer Science", "code": "CS", "teacher": "Mr. Jain"},
    {"name": "Physical Education", "code": "PE", "teacher": "Mr. Singh"}
]

# Commerce Stream
commerce_subjects = [
    {"name": "English Core", "code": "ENGC", "teacher": "Ms. Williams"},
    {"name": "Accountancy", "code": "ACC", "teacher": "Mrs. Agarwal"},
    {"name": "Business Studies", "code": "BST", "teacher": "Mr. Bajaj"},
    {"name": "Economics", "code": "ECO", "teacher": "Dr. Sen"},
    {"name": "Mathematics", "code": "MAT", "teacher": "Mr. Sharma"},
    {"name": "Informatics Practices", "code": "IP", "teacher": "Mr. Jain"},
    {"name": "Physical Education", "code": "PE", "teacher": "Mr. Singh"}
]

# Arts Stream
arts_subjects = [
    {"name": "English Core", "code": "ENGC", "teacher": "Ms. Williams"},
    {"name": "History", "code": "HIS", "teacher": "Dr. Gupta"},
    {"name": "Political Science", "code": "POL", "teacher": "Mrs. Basu"},
    {"name": "Geography", "code": "GEO", "teacher": "Mr. Thakur"},
    {"name": "Psychology", "code": "PSY", "teacher": "Dr. Mohan"},
    {"name": "Sociology", "code": "SOC", "teacher": "Mrs. Naik"},
    {"name": "Physical Education", "code": "PE", "teacher": "Mr. Singh"}
]

# Function to add subjects to the database based on class
def seed_subjects():
    with app.app_context():
        # Create all tables first
        print("Ensuring database tables exist...")
        db.create_all()
        print("Database tables ensured.")
        
        # Check if subjects already exist
        if Subject.query.count() > 0:
            print("Subjects already exist in the database. Skipping seeding.")
            return
        
        print("Seeding subjects for different classes...")
        
        # Get all classes
        classes = Class.query.all()
        if not classes:
            print("No classes found in the database. Please run seed_classes_divisions.py first.")
            return
            
        class_dict = {cls.name: cls.id for cls in classes}
        
        # Add subjects based on class level
        for class_name, class_id in class_dict.items():
            if "Class 1" in class_name or "Class 2" in class_name or "Class 3" in class_name or "Class 4" in class_name or "Class 5" in class_name:
                subjects_to_add = primary_subjects
            elif "Class 6" in class_name or "Class 7" in class_name or "Class 8" in class_name:
                subjects_to_add = middle_subjects
            elif "Class 9" in class_name or "Class 10" in class_name:
                subjects_to_add = secondary_subjects
            else:  # Class 11 and 12
                # Handle the divisions appropriately
                if "11" in class_name or "12" in class_name:
                    # Get divisions for this class
                    class_obj = Class.query.get(class_id)
                    for division in class_obj.divisions:
                        if division.name == "Science":
                            # Add science subjects for this division
                            for subject_data in science_subjects:
                                subject_code = f"{subject_data['code']}{class_name[-2:]}"  # Add class number to code
                                subject = Subject(
                                    name=subject_data['name'],
                                    code=subject_code,
                                    teacher=subject_data['teacher'],
                                    class_id=class_id
                                )
                                db.session.add(subject)
                        elif division.name == "Commerce":
                            # Add commerce subjects for this division
                            for subject_data in commerce_subjects:
                                subject_code = f"{subject_data['code']}{class_name[-2:]}"  # Add class number to code
                                subject = Subject(
                                    name=subject_data['name'],
                                    code=subject_code,
                                    teacher=subject_data['teacher'],
                                    class_id=class_id
                                )
                                db.session.add(subject)
                        elif division.name == "Arts":
                            # Add arts subjects for this division
                            for subject_data in arts_subjects:
                                subject_code = f"{subject_data['code']}{class_name[-2:]}"  # Add class number to code
                                subject = Subject(
                                    name=subject_data['name'],
                                    code=subject_code,
                                    teacher=subject_data['teacher'],
                                    class_id=class_id
                                )
                                db.session.add(subject)
                    # Skip the default subject addition for Classes 11 and 12
                    continue
                
                # If we can't parse the class number, use secondary subjects as default
                subjects_to_add = secondary_subjects
            
            # Add the subjects for this class
            for subject_data in subjects_to_add:
                # Create a unique code by adding the class number
                class_num = ''.join(filter(str.isdigit, class_name))
                subject_code = f"{subject_data['code']}{class_num}"
                
                subject = Subject(
                    name=subject_data['name'],
                    code=subject_code,
                    teacher=subject_data['teacher'],
                    class_id=class_id
                )
                db.session.add(subject)
        
        db.session.commit()
        print("Subjects added successfully for all classes!")

# Example timetable distribution (for reference)
def suggested_timetable():
    # This is just a suggestion that can be printed out
    periods = ["08:10-08:55", "08:55-09:40", "09:40-10:25", "10:25-11:10", 
               "11:10-11:55", "11:55-12:40", "12:40-13:25", "13:25-14:10", "14:10-14:55"]
    days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
    
    print("\nSuggested Timetable Distribution:")
    print("=================================")
    
    for day in days:
        print(f"\n{day}:")
        for i, period in enumerate(periods):
            if i < 7:  # Only show 7 periods
                print(f"  {period}: Class Subject")
            else:
                print(f"  {period}: ---")

if __name__ == "__main__":
    seed_subjects()
    suggested_timetable() 