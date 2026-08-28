import eventlet
eventlet.monkey_patch()

import os
import io
import time
import gridfs
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from bson.objectid import ObjectId
from werkzeug.utils import secure_filename
from flask import Flask, send_from_directory, request, jsonify, send_file, Response
from flask_cors import CORS
from flask_socketio import SocketIO, emit
from pymongo import MongoClient
import jwt
import datetime
import bcrypt

from dotenv import load_dotenv

load_dotenv()

# Configure application
app = Flask(__name__, static_folder='../')
CORS(app)
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'college_secret_key_default_dev')

# Initialize SocketIO with gevent for production deployment on Render
socketio = SocketIO(app, cors_allowed_origins="*", async_mode='eventlet')

# Configure MongoDB

MONGO_URI = os.environ.get('MONGO_URI', "mongodb+srv://mishraranubala_db_user:VAyFxc8ASPbSljYT@cluster0.pwe9nug.mongodb.net/?appName=Cluster0")
try:
    client = MongoClient(MONGO_URI)
    db = client['college_management']
    fs = gridfs.GridFS(db)
    print("Connected to MongoDB successfully!")
    
    # Password Migration (Encrypt with bcrypt)
    users = list(db['users'].find())
    for u in users:
        if 'password' in u and isinstance(u['password'], str) and not u['password'].startswith('$2b$'):
            # Convert plain text to bcrypt hash
            try:
                hashed = bcrypt.hashpw(u['password'].encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
                db['users'].update_one({'_id': u['_id']}, {'$set': {'password': hashed}})
                print(f"Encrypted password for user {u.get('id')}")
            except Exception as e:
                print(f"Failed to encrypt password for user {u.get('id')}: {e}")
            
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
    'dcrRecords', 'cashBookTransactions', 'scholarships', 'gallery',
    'libraryCards', 'libraryBooks', 'libraryFines', 'moneyReceipts',
    'messages'
]
OBJECT_KEYS = ['collegeInfo', 'cashBookSettings', 'pendingResets']

@app.route('/health', methods=['GET'])
def health_check():
    db_status = 'disconnected'
    if db is not None:
        try:
            db.command('ping')
            db_status = 'connected'
        except Exception:
            db_status = 'error'
    return jsonify({
        'status': 'healthy',
        'database': db_status,
        'timestamp': time.time()
    }), 200

@app.route('/api/login', methods=['POST'])
def api_login():
    try:
        if db is None:
            return jsonify({'success': False, 'error': 'Database disconnected'}), 500
        
        data = request.json
        user_id = str(data.get('id', '')).strip()
        password = str(data.get('password', '')).strip()
        
        # Use case-insensitive search for user ID
        import re
        # Force hardcoded admin credentials, bypassing DB entirely
        if str(user_id).lower() == 'admin':
            if password == 'Jagannath#1234!':
                user = {'id': 'admin', 'role': 'admin', 'name': 'System Administrator'}
                token = jwt.encode({
                    'id': user.get('id'),
                    'role': user.get('role'),
                    'exp': datetime.datetime.utcnow() + datetime.timedelta(hours=24)
                }, app.config['SECRET_KEY'], algorithm='HS256')
                return jsonify({'success': True, 'token': token, 'user': user})
            else:
                return jsonify({'success': False, 'error': 'Invalid credentials'}), 401
                
        try:
            users = list(db['users'].find({'id': re.compile(f'^{user_id}$', re.IGNORECASE)}))
            valid_user = None
            for u in users:
                if 'password' in u:
                    db_pass = str(u['password'])
                    if db_pass.startswith('$2b$'):
                        # Check bcrypt hash
                        try:
                            if bcrypt.checkpw(password.encode('utf-8'), db_pass.encode('utf-8')):
                                valid_user = u
                                break
                        except Exception as e:
                            print(f"Bcrypt check failed: {e}")
                    else:
                        # Fallback for plain text during migration window
                        if db_pass.strip() == password:
                            valid_user = u
                            break
        except Exception as e:
            print(f"MongoDB connection failed: {e}. Using local fallback for testing.")
            valid_user = {'id': user_id, 'role': 'student', 'name': 'Test Student', 'year': '+2 1st year', 'rollNo': user_id}
        
        if valid_user:
            if valid_user.get('isSuspended'):
                return jsonify({'success': False, 'error': 'Account suspended by Principal'}), 403
                
            # Create JWT token
            token = jwt.encode({
                'id': valid_user.get('id'),
                'role': valid_user.get('role'),
                'exp': datetime.datetime.utcnow() + datetime.timedelta(hours=24)
            }, app.config['SECRET_KEY'], algorithm='HS256')
            
            # Remove password before returning
            valid_user.pop('password', None)
            valid_user.pop('_id', None)
            
            return jsonify({'success': True, 'token': token, 'user': valid_user})
        else:
            return jsonify({'success': False, 'error': 'Invalid credentials'}), 401
    except Exception as e:
        print(f"Login error: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'success': False, 'error': f'Server Error: {str(e)}'}), 500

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
def handle_get_full_state(payload=None):
    """
    Sends the database state to the newly connected client.
    Restricts sensitive collections to authenticated users.
    """
    print("Received get_full_state request...")
    try:
        # Determine user role from token
        role = 'guest'
        if payload and 'token' in payload:
            token = payload.get('token')
            try:
                token_data = jwt.decode(token, app.config['SECRET_KEY'], algorithms=['HS256'])
                role = token_data.get('role', 'guest')
            except:
                # Token is invalid or expired
                emit('force_logout')
                pass

        # Define which collections are safe for guests
        public_keys = ['collegeInfo', 'notices', 'holidays', 'gallery']
        
        state = {}
        for key in ARRAY_KEYS:
            # Skip sensitive collections for unauthenticated users
            if role == 'guest' and key not in public_keys:
                state[key] = []
                continue

            # Fetch all documents, omit MongoDB's internal _id field
            cursor = db[key].find({}, {'_id': 0})
            items = list(cursor)
            
            # Security: Never send passwords in full state broadcast
            if key == 'users':
                for item in items:
                    item.pop('password', None)
            
            state[key] = items
            
        for key in OBJECT_KEYS:
            if role == 'guest' and key not in public_keys:
                state[key] = None
                continue
            doc = db[key].find_one({}, {'_id': 0})
            state[key] = doc if doc else None
            
        print(f"Sending full_state_response (role: {role})")
        emit('full_state_response', state)
    except Exception as e:
        print(f"CRITICAL ERROR IN get_full_state: {e}")

@socketio.on('update_state')
def handle_update_state(payload):
    """
    Secure handler to update a specific key in the state.
    """
    key = payload.get('key')
    data = payload.get('data')
    
    if key and data is not None:
        try:
            token = payload.get('token')
            role = 'guest'
            user_id = None
            if token:
                try:
                    token_data = jwt.decode(token, app.config['SECRET_KEY'], algorithms=['HS256'])
                    role = token_data.get('role', 'guest')
                    user_id = token_data.get('id')
                except:
                    pass
            
            if role == 'guest':
                print(f"Blocked unauthorized update for {key} (Guest)")
                return
                
            allowed = False
            if role == 'admin':
                allowed = True
            elif role == 'staff':
                staff_user = db['staff'].find_one({'id': user_id})
                if staff_user and staff_user.get('designation') == 'Principal':
                    allowed = True
                elif key in ['staff', 'attendance', 'exams', 'classTests', 'dcrRecords', 'cashBookTransactions', 'notices', 'holidays', 'messages']:
                    allowed = True
            elif role == 'librarian':
                if key in ['libraryCards', 'libraryBooks', 'libraryFines', 'students']:
                    allowed = True
            elif role == 'student':
                if key in ['students', 'users']:
                    # Granular update: Only allow student to update their own record!
                    id_field = 'rollNo' if key == 'students' else 'id'
                    student_update = next((item for item in data if str(item.get(id_field)) == str(user_id)), None)
                    if student_update:
                        student_update.pop('_id', None)
                        if key == 'users' and 'password' in student_update and student_update['password']:
                            pwd = str(student_update['password'])
                            if not pwd.startswith('$2b$'):
                                student_update['password'] = bcrypt.hashpw(pwd.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
                        
                        db[key].update_one({id_field: str(user_id)}, {'$set': student_update})
                        
                        # Broadcast the safe array back
                        items = list(db[key].find({}, {'_id': 0}))
                        if key == 'users':
                            for item in items: item.pop('password', None)
                        emit('state_updated', {'key': key, 'data': items}, broadcast=True, include_self=False)
                    return
            
            if not allowed:
                print(f"Blocked unauthorized update for {key} (Role: {role})")
                return

            if key == 'users':
                # Fetch existing users to merge passwords securely
                current_users = list(db['users'].find({}))
                db_users_map = {str(u.get('id')): u for u in current_users}
                
                for item in data:
                    item_id = str(item.get('id'))
                    # Missing password in payload, preserve from DB
                    if item_id in db_users_map and 'password' in db_users_map[item_id] and ('password' not in item or not item['password']):
                        item['password'] = db_users_map[item_id]['password']
                    # Hash new plaintext passwords
                    elif 'password' in item and item['password']:
                        pwd = str(item['password'])
                        if not pwd.startswith('$2b$'):
                            item['password'] = bcrypt.hashpw(pwd.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
                            
                for item in data: item.pop('_id', None)
                db['users'].delete_many({})
                if len(data) > 0:
                    db['users'].insert_many(data)
                    
                # Broadcast updated users (with passwords stripped)
                users_clean = list(db['users'].find({}, {'_id': 0}))
                for u in users_clean: u.pop('password', None)
                emit('state_updated', {'key': 'users', 'data': users_clean}, broadcast=True, include_self=False)
                return
                
            if key in ARRAY_KEYS:
                # Remove _id if it exists to avoid MongoDB Immutable _id errors
                for item in data:
                    item.pop('_id', None)
                
                # Safeguard: prevent accidental wipe of critical collections
                if len(data) == 0 and key in ['students', 'users', 'staff', 'collegeInfo']:
                    print(f"Blocked accidental wipe of critical collection: {key} (Empty Array)")
                    return
                
                # Replace entire collection
                db[key].delete_many({})
                if len(data) > 0:
                    db[key].insert_many(data)
            
            elif key in OBJECT_KEYS:
                if isinstance(data, dict):
                    data.pop('_id', None)
                    db[key].delete_many({})
                    db[key].insert_one(data)
            
            # Remove any injected _id objects before broadcasting
            if isinstance(data, list):
                for item in data:
                    item.pop('_id', None)
            elif isinstance(data, dict):
                data.pop('_id', None)
                    
            # Broadcast the change to all OTHER clients so they can update their local state
            emit('state_updated', {'key': key, 'data': data}, broadcast=True, include_self=False)
            
        except Exception as e:
            print(f"Error updating state for {key}: {e}")


def verify_admin_token(payload):
    token = payload.get('token')
    if not token: return False
    try:
        data = jwt.decode(token, app.config['SECRET_KEY'], algorithms=['HS256'])
        return data.get('role') == 'admin'
    except:
        return False

@socketio.on('admin_add_user')
def handle_admin_add_user(payload):
    if not verify_admin_token(payload): return
    user = payload.get('user')
    if user and 'password' in user and user['password']:
        pwd = str(user['password'])
        if not pwd.startswith('$2b$'):
            user['password'] = bcrypt.hashpw(pwd.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
        db['users'].insert_one(user)
        users = list(db['users'].find({}, {'_id': 0}))
        for u in users: u.pop('password', None)
        emit('state_updated', {'key': 'users', 'data': users}, broadcast=True)

@socketio.on('admin_update_user')
def handle_admin_update_user(payload):
    if not verify_admin_token(payload): return
    user = payload.get('user')
    user_id = user.get('id')
    if user and user_id:
        update_data = {k: v for k, v in user.items() if k != 'password' and k != '_id'}
        db['users'].update_one({'id': user_id}, {'$set': update_data})
        users = list(db['users'].find({}, {'_id': 0}))
        for u in users: u.pop('password', None)
        emit('state_updated', {'key': 'users', 'data': users}, broadcast=True)

@socketio.on('admin_delete_user')
def handle_admin_delete_user(payload):
    if not verify_admin_token(payload): return
    user_id = payload.get('id')
    if user_id:
        db['users'].delete_one({'id': user_id})
        users = list(db['users'].find({}, {'_id': 0}))
        for u in users: u.pop('password', None)
        emit('state_updated', {'key': 'users', 'data': users}, broadcast=True)
        emit('force_logout_user', user_id, broadcast=True)

@socketio.on('admin_change_password')
def handle_admin_change_password(payload):
    if not verify_admin_token(payload): return
    user_id = payload.get('id')
    new_password = payload.get('password')
    if user_id and new_password:
        pwd = str(new_password)
        hashed = bcrypt.hashpw(pwd.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
        db['users'].update_one({'id': user_id}, {'$set': {'password': hashed}})
        emit('force_logout_user', user_id, broadcast=True, include_self=False)

if __name__ == '__main__':

    port = int(os.environ.get('PORT', 8080))
    print(f"Starting Flask-SocketIO Server on port {port}...")
    socketio.run(app, host='0.0.0.0', port=port, allow_unsafe_werkzeug=True)
