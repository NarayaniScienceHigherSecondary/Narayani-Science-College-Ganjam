import eventlet
eventlet.monkey_patch()

import os
import io
import gridfs
from bson.objectid import ObjectId
from werkzeug.utils import secure_filename
from flask import Flask, send_from_directory, request, jsonify, send_file, Response
from flask_socketio import SocketIO, emit
from pymongo import MongoClient

# Configure application
app = Flask(__name__, static_folder='../')
app.config['SECRET_KEY'] = 'college_secret_key'

# Initialize SocketIO with gevent for production deployment on Render
socketio = SocketIO(app, cors_allowed_origins="*", async_mode='eventlet')

# Configure MongoDB
MONGO_URI = "mongodb+srv://mishraranubala_db_user:VAyFxc8ASPbSljYT@cluster0.pwe9nug.mongodb.net/?appName=Cluster0"
try:
    client = MongoClient(MONGO_URI)
    db = client['college_management']
    fs = gridfs.GridFS(db)
    print("Connected to MongoDB successfully!")
except Exception as e:
    print(f"CRITICAL: Failed to connect to MongoDB! Error: {e}")
    db = None
    fs = None

# ---- GridFS REST API Endpoints ----
@app.route('/api/upload', methods=['POST'])
def upload_image():
    if not fs:
        return jsonify({'error': 'Database disconnected'}), 500
        
    if 'file' not in request.files:
        return jsonify({'error': 'No file part'}), 400
        
    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No selected file'}), 400
        
    # Delete old file if provided
    old_file_id = request.form.get('old_file_id')
    if old_file_id and old_file_id != 'null':
        try:
            fs.delete(ObjectId(old_file_id))
            print(f"Deleted old GridFS file: {old_file_id}")
        except Exception as e:
            print(f"Failed to delete old file {old_file_id}: {e}")
            
    # Save new file
    filename = secure_filename(file.filename)
    content_type = file.content_type
    
    file_id = fs.put(file, filename=filename, content_type=content_type)
    
    return jsonify({
        'success': True,
        'file_id': str(file_id),
        'url': f'/api/image/{str(file_id)}'
    })

@app.route('/api/image/<file_id>', methods=['GET'])
def get_image(file_id):
    if not fs:
        return "Database disconnected", 500
        
    try:
        grid_out = fs.get(ObjectId(file_id))
        return send_file(
            io.BytesIO(grid_out.read()),
            mimetype=grid_out.content_type,
            download_name=grid_out.filename
        )
    except Exception as e:
        return f"Image not found: {e}", 404

@app.route('/api/image/<file_id>', methods=['DELETE'])
def delete_image(file_id):
    if not fs:
        return jsonify({'error': 'Database disconnected'}), 500
        
    try:
        fs.delete(ObjectId(file_id))
        return jsonify({'success': True})
    except Exception as e:
        return jsonify({'error': str(e)}), 500
# -----------------------------------

# Define keys that are arrays vs objects
ARRAY_KEYS = [
    'users', 'students', 'staff', 'notices', 'holidays', 
    'attendance', 'exams', 'classTests', 'dcrSettings', 
    'dcrRecords', 'cashBookTransactions', 'scholarships', 'gallery'
]
OBJECT_KEYS = ['collegeInfo', 'cashBookSettings']

# Serve the static frontend
@app.route('/')
def serve_index():
    return send_from_directory('../', 'index.html')

@app.route('/<path:path>')
def serve_static(path):
    return send_from_directory('../', path)

@socketio.on('connect')
def handle_connect():
    print('Client connected')

@socketio.on('disconnect')
def handle_disconnect():
    print('Client disconnected')

@socketio.on('get_full_state')
def handle_get_full_state():
    """
    Sends the entire database state to the newly connected client.
    """
    print("Received get_full_state request...")
    try:
        state = {}
        
        for key in ARRAY_KEYS:
            # Fetch all documents, omit MongoDB's internal _id field
            cursor = db[key].find({}, {'_id': 0})
            state[key] = list(cursor)
            
        for key in OBJECT_KEYS:
            doc = db[key].find_one({}, {'_id': 0})
            state[key] = doc if doc else None
            
        print("Sending full_state_response with keys:", state.keys())
        emit('full_state_response', state)
    except Exception as e:
        print(f"CRITICAL ERROR IN get_full_state: {e}")

@socketio.on('update_state')
def handle_update_state(payload):
    """
    Generic handler to update a specific key in the state.
    Payload should be: {'key': 'students', 'data': [...]}
    """
    key = payload.get('key')
    data = payload.get('data')
    
    if key and data is not None:
        try:
            if key in ARRAY_KEYS:
                # Remove _id if it exists to avoid MongoDB Immutable _id errors
                for item in data:
                    item.pop('_id', None)
                
                # Replace entire collection
                db[key].delete_many({})
                if len(data) > 0:
                    db[key].insert_many(data)
            
            elif key in OBJECT_KEYS:
                if isinstance(data, dict):
                    data.pop('_id', None)
                    db[key].delete_many({})
                    db[key].insert_one(data)
                    
            # Broadcast the change to all OTHER clients so they can update their local state
            emit('state_updated', {'key': key, 'data': data}, broadcast=True, include_self=False)
            
        except Exception as e:
            print(f"Error updating state for {key}: {e}")

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 8080))
    print(f"Starting Flask-SocketIO Server on port {port}...")
    socketio.run(app, host='0.0.0.0', port=port, allow_unsafe_werkzeug=True)
