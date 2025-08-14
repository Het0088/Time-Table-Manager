#!/usr/bin/env python3
import os
import sys
import subprocess
import time
from threading import Thread
import webbrowser

def run_command(command, cwd=None):
    try:
        process = subprocess.Popen(
            command,
            shell=True,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            universal_newlines=True,
            cwd=cwd
        )
        
        while True:
            output = process.stdout.readline()
            if output == '' and process.poll() is not None:
                break
            if output:
                print(output.strip())
                
        return process.poll()
    except Exception as e:
        print(f"Error running command: {e}")
        return 1

def setup_database():
    print("\n=== Setting up database ===")
    backend_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'backend')
    
    # Remove existing database if it exists
    db_path = os.path.join(backend_dir, 'instance', 'timetable.db')
    if os.path.exists(db_path):
        print(f"Removing existing database at {db_path}")
        try:
            os.remove(db_path)
            print("Existing database removed")
        except Exception as e:
            print(f"Warning: Could not remove database: {e}")
    
    # Create instance directory if it doesn't exist
    instance_dir = os.path.join(backend_dir, 'instance')
    if not os.path.exists(instance_dir):
        os.makedirs(instance_dir)
        print(f"Created instance directory at {instance_dir}")
    
    # Run database setup scripts
    print("Initializing classes and divisions...")
    run_command(f"{sys.executable} seed_classes_divisions.py", cwd=backend_dir)
    
    print("Initializing subjects...")
    run_command(f"{sys.executable} seed_data.py", cwd=backend_dir)
    
    print("Database setup complete!")

def start_backend():
    print("\n=== Starting backend server ===")
    backend_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'backend')
    
    # Check if requirements are installed
    print("Installing backend dependencies...")
    run_command(f"{sys.executable} -m pip install -r requirements.txt", cwd=backend_dir)
    
    # Start the Flask server
    print("Starting Flask server...")
    run_command(f"{sys.executable} app.py", cwd=backend_dir)

def start_frontend():
    print("\n=== Starting frontend server ===")
    frontend_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'frontend')
    
    # Check if dependencies are installed
    if not os.path.exists(os.path.join(frontend_dir, 'node_modules')):
        print("Installing frontend dependencies (this may take a few minutes)...")
        run_command("npm install", cwd=frontend_dir)
    
    # Start the React development server
    print("Starting React development server...")
    run_command("npm start", cwd=frontend_dir)

def wait_for_backend(url="http://localhost:5000/api/classes", max_attempts=10):
    import requests
    
    print("Waiting for backend server to start...")
    for i in range(max_attempts):
        try:
            response = requests.get(url)
            if response.status_code == 200:
                print("Backend server is ready!")
                return True
        except:
            pass
        
        time.sleep(1)
    
    print("Warning: Backend server didn't respond in time. Frontend might not work correctly.")
    return False

def open_browser():
    # Wait a bit for the frontend to start
    time.sleep(5)
    
    # Open browser
    print("Opening web browser...")
    webbrowser.open("http://localhost:3000")

if __name__ == "__main__":
    print("\n=== Timetable Management System Startup ===")
    print("Starting all services...")
    
    # Setup the database
    setup_database()
    
    # Start backend in a separate thread
    backend_thread = Thread(target=start_backend)
    backend_thread.daemon = True
    backend_thread.start()
    
    # Wait for backend to be ready
    wait_for_backend()
    
    # Start frontend in a separate thread
    frontend_thread = Thread(target=start_frontend)
    frontend_thread.daemon = True
    frontend_thread.start()
    
    # Open browser
    browser_thread = Thread(target=open_browser)
    browser_thread.daemon = True
    browser_thread.start()
    
    # Keep the main thread alive until user interrupts
    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        print("\nShutting down...")
        sys.exit(0) 