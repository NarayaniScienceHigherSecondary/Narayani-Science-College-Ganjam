import json
try:
    with open('backend/database.json', 'r') as f:
        data = json.load(f)
        for s in data.get('students', [])[:5]:
            print(f"year: {s.get('year')}")
except Exception as e:
    import pymongo
    client = pymongo.MongoClient('mongodb://localhost:27017/')
    db = client['college_management']
    for s in db.students.find().limit(5):
        print(f"year: {s.get('year')}")
