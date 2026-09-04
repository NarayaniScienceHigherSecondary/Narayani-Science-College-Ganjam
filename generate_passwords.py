import string
import random
import sys
import os

# Set up path to import backend
sys.path.append(os.path.abspath('.'))

from backend.app import db

def generate_random_password(length=6):
    characters = string.ascii_uppercase + string.digits
    return ''.join(random.choice(characters) for i in range(length))

students = list(db.users.find({'role': 'student'}))
updated_count = 0

for student in students:
    new_pass = generate_random_password()
    db.users.update_one({'_id': student['_id']}, {'$set': {'password': new_pass}})
    updated_count += 1

print(f"Successfully generated new random passwords for {updated_count} students.")
