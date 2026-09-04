import sys
import os

sys.path.append(os.path.abspath('.'))

from backend.app import db
print(db.users.find_one({'role': 'student'}))
