import os
from pymongo import MongoClient

# Use the same URI as app.py
MONGO_URI = os.environ.get('MONGO_URI', "mongodb+srv://mishraranubala_db_user:VAyFxc8ASPbSljYT@cluster0.pwe9nug.mongodb.net/?appName=Cluster0")
client = MongoClient(MONGO_URI)
db = client['college_management']

print("Connected to MongoDB.")

# Find Principal ID
principal_docs = list(db['staff'].find({"designation": "Principal"}))
if not principal_docs:
    print("Could not find a Principal in the database.")
else:
    for principal in principal_docs:
        principal_id = principal.get('id')
        print(f"Found Principal ID: {principal_id}")
        
        # Delete messages where recipient or sender is Principal
        result = db['messages'].delete_many({
            "$or": [
                {"recipientId": principal_id},
                {"senderId": principal_id}
            ]
        })
        print(f"Deleted {result.deleted_count} messages for Principal {principal_id}.")
