import sys
import os

sys.path.append(os.path.abspath('.'))

from backend.app import db
import urllib3
urllib3.disable_warnings()

users = list(db.users.find({'role': 'student'}))
current_students = list(db.students.find({}))

if len(current_students) == 0:
    print(f"Rebuilding {len(users)} students from users collection...")
    student_docs = []
    for u in users:
        student_docs.append({
            'id': u.get('id', u.get('rollNo', '')),
            'name': u.get('name', ''),
            'rollNo': u.get('rollNo', u.get('id', '')),
            'year': u.get('year', '+2 1st year'),
            'mobile': '',
            'email': u.get('email', ''),
            'gender': '',
            'dob': '',
            'imageUrl': ''
        })
    if student_docs:
        db.students.insert_many(student_docs)
    print("Done!")
else:
    print(f"Students collection already has {len(current_students)} docs.")
