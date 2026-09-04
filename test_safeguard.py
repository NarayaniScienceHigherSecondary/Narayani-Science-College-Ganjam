import sys
import os

sys.path.append(os.path.abspath('.'))
from backend.app import ARRAY_KEYS

data = []
key = 'students'

if isinstance(data, list) and len(data) == 0 and key in ARRAY_KEYS:
    print(f"Blocked accidental wipe of collection: {key} (Empty Array)")
else:
    print("Allowed")
