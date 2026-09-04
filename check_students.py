import sys
import os

sys.path.append(os.path.abspath('.'))

from backend.app import db
print("Students count:", db.students.count_documents({}))
print("Users count:", db.users.count_documents({}))
