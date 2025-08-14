from app import app, db, Class, Division
import os

# Class and Division Information for Indian Schools
classes_data = [
    {"name": "Class 1", "divisions": ["A", "B", "C", "D", "E"]},
    {"name": "Class 2", "divisions": ["A", "B", "C", "D"]},
    {"name": "Class 3", "divisions": ["A", "B", "C", "D"]},
    {"name": "Class 4", "divisions": ["A", "B", "C"]},
    {"name": "Class 5", "divisions": ["A", "B", "C"]},
    {"name": "Class 6", "divisions": ["A", "B", "C", "D"]},
    {"name": "Class 7", "divisions": ["A", "B", "C"]},
    {"name": "Class 8", "divisions": ["A", "B", "C"]},
    {"name": "Class 9", "divisions": ["A", "B"]},
    {"name": "Class 10", "divisions": ["A", "B"]},
    {"name": "Class 11", "divisions": ["Science", "Commerce", "Arts"]},
    {"name": "Class 12", "divisions": ["Science", "Commerce", "Arts"]}
]

def seed_classes_divisions():
    with app.app_context():
        # Create all tables first
        print("Creating database tables...")
        db.create_all()
        print("Database tables created.")
        
        # Check if classes already exist
        if Class.query.count() > 0:
            print("Classes already exist in the database. Skipping seeding.")
            return
        
        print("Seeding classes and divisions...")
        
        # Add classes and divisions
        for class_info in classes_data:
            new_class = Class(name=class_info["name"])
            db.session.add(new_class)
            db.session.flush()  # To get the ID of the class
            
            for division_name in class_info["divisions"]:
                new_division = Division(name=division_name, class_id=new_class.id)
                db.session.add(new_division)
        
        db.session.commit()
        print(f"Added {len(classes_data)} classes with their respective divisions")

if __name__ == "__main__":
    seed_classes_divisions() 