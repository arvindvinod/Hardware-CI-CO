from flask import Flask, jsonify, render_template, session, redirect, url_for, request, Response, make_response, send_from_directory
from markupsafe import escape
import pymongo
import json
import ssl
from py import models
from py import db
from flask_cors import cross_origin, CORS
from py.cipher import encrypt


app = Flask(__name__, static_folder='./build', static_url_path='/')
cors = CORS(app)

db=db.Database()
# values that will be used for encryption.
N = 3
D = 2 

@app.route("/", methods=["GET"])
def index():
    return send_from_directory(app.static_folder, "index.html")


#expects username, userid, password in json to verify inputted credentials
#if no error message is returned, navigate to the add/join Project page
@app.route('/api/login', methods=['POST'])
def verify_user():
    data = request.json
    username = data.get("username")
    userid = data.get("userid")
    password = data.get("password")
    print('logging in as:')
    print(username)
    print(userid)
    print(password)
    password = encrypt(password, N, D)
    if username=="" or userid=="" or password=="":
        return make_response(jsonify({"message": "Invalid inputs"}), 401)
    user = db.get_user_by_user_id(userid)
    if user is not None and user.password == password and username == user.username:
        return jsonify({"message": "User authorized"}), 200
    elif user is not None and ( (user.password != password) or (user.username!= username )):
        return jsonify({"message": "wrong password or wrong username for this userid"}), 400
    elif user is None:
        return make_response(jsonify({"message": "Invalid userid"}), 401)

#expects username, userid, password in json to add in a new user
#can navigate to original login page if no error message is returned
@app.route('/api/new-user', methods=['POST'])
def add_user():
    data = request.json
    username = data.get("username")
    userid = data.get("userid")
    password = data.get("password")
    password = encrypt(password, N, D)
    if username=="" or userid=="" or password=="":
        return make_response(jsonify({"message": "Invalid inputs"}), 401)
    print('signing up in as:')
    print(username)
    print(userid)
    print(password)
    existing_user = db.get_user_by_user_id(userid)
    if existing_user is None:
        user_object = models.User(userid, password, username)
        db.insert_user(user_object)
        return jsonify({"message": "User created"}), 201
    else:
        return make_response(jsonify({"message": "User already exists"}), 409)

#expects project_id, description, project_name, and a list checked_out_hardwares in the json in order to add a new project (these would all be fields in a form that user submits)
#note that user info is not required when creating a new project (anyone can join a project using the right project_id)
#If error message is returned, tell user to use a different name for projectid until it is unique
#else navigate to a page to show the project that user just created
@app.route('/api/new-project', methods=['POST'])
def add_project():
    data = request.json
    project_id= data.get("project_id")
    description= data.get("description")
    project_name= data.get("project_name")
    if project_id=="" or description=="" or project_name=="":
        return make_response(jsonify({"message": "Invalid inputs"}), 401)
    print('new project data inputted:')
    print(project_id)
    print(description)
    print(project_name)
    #checking if project id is unique-
    if db.get_project_by_project_id(project_id) is None:
        checked_out_hardwares=data.get("checked_out_hardwares") #from the frontend
        project_object= models.Project(project_id, description, project_name, checked_out_hardwares)
        db.insert_project(project_object)
        return jsonify({"message": "Project created"}), 201
    else: return make_response(jsonify({"message": "Project Id already exists"}), 409)

#expects project_id in json to join a project given an existing project id
#returns data about the specific project as json, if the project exists
#if error message is returned, tell user that the inputted project id does correspond to an existing project
#if no error returned, can navigate to a page to show the project that user just joined
@app.route('/api/get-project', methods=['POST'])
def join_existing_project():
    data = request.json
    project_id= data.get("project_id")
    if project_id=="":
        return make_response(jsonify({"message": "Invalid inputs"}), 401)
    print('project id inputted:')
    print(project_id)
    result= db.get_project_by_project_id(project_id)
    if result is None:
        return make_response(jsonify({"message": "Project Id does not exist"}), 404)
    else: 
        print(result.to_json())
        return jsonify(result.to_json()), 200

#to initialize values of total capacity and availability on HardwareSet page
@app.route('/api/HardwareSetsInfo', methods=['GET'])
def getAllHardwareSetInfo():
    ids = db.get_all_hardware_set_ids()
    result={}
    for hardware_set_id in ids:
        info= (db.get_hardware_set_by_hardware_set_id(hardware_set_id)).to_json()
        result[hardware_set_id]=info
    return jsonify(result), 200


#expects project_id, hardware_set_id, and amount_to_check_in
#if error message is returned, no change to database occurred, so should alert user
@app.route('/api/check-in', methods=['POST'])
def handle_checkin():
    data = request.json
    project_id= data.get('project_id')
    hardware_set_id= data.get('hardware_set_id')
    amount_to_check_in= int(data.get('amount_to_check_in'))
    #criteria for a improper checkin request is when the project attempts to check in more hardware than it has already checked out:
    criteria = amount_to_check_in>(db.get_project_by_project_id(project_id).checked_out_hardwares[int(''.join(c for c in hardware_set_id if c.isdigit()))-1])[hardware_set_id]
    if amount_to_check_in < 0 or not isinstance(amount_to_check_in, int):
        return jsonify({"message": "check in request invalid"}), 400
    if criteria:
        print('amount to check in', amount_to_check_in, 'is more than ', (db.get_project_by_project_id(project_id).checked_out_hardwares[int(''.join(c for c in hardware_set_id if c.isdigit()))-1])[hardware_set_id] )
        return jsonify({"message": "check in quantity is too large"}), 400
    
    result = db.check_in_hardware_from_project(project_id, hardware_set_id, amount_to_check_in)
    if result is None:
        return jsonify({"message": "invalid project id"}), 400
    else:
        db.update_checked_in_hardware_in_hardwareSets(hardware_set_id, amount_to_check_in)
        val1=db.get_project_by_project_id(project_id).checked_out_hardwares[0]['hardwareSet1']
        val2=db.get_project_by_project_id(project_id).checked_out_hardwares[1]['hardwareSet2']
        vals=str(val1)+","+str(val2)
        print('vals',vals)
        return jsonify({"message": vals}), 200 #successful checkin

#expects project_id, hardware_set_id, and amount_to_check_out
#if error message is returned, no change to database occurred, so should alert user
@app.route('/api/check-out', methods=['POST'])
def handle_checkout():
    data = request.json
    project_id= data.get('project_id')
    hardware_set_id= data.get('hardware_set_id')
    amount_to_check_out= int(data.get('amount_to_check_out'))
    criteria = db.get_hardware_set_by_hardware_set_id(hardware_set_id).available < amount_to_check_out
    if amount_to_check_out < 0 or not isinstance(amount_to_check_out, int):
        return jsonify({"message": "check out request invalid"}), 400
    
    if criteria:
        return jsonify({"message": "check-out quantity is too large"}), 400

    result = db.check_out_hardware_for_project(project_id, hardware_set_id, amount_to_check_out)
    if result is None:
        return jsonify({"message": "invalid project id"}), 400
    else: 
        db.update_checked_out_hardware_in_hardwareSets(hardware_set_id, amount_to_check_out)
        val1=db.get_project_by_project_id(project_id).checked_out_hardwares[0]['hardwareSet1']
        val2=db.get_project_by_project_id(project_id).checked_out_hardwares[1]['hardwareSet2']
        vals=str(val1)+","+str(val2)
        print('vals',vals)
        return jsonify({"message": vals}), 200 #successful checkout

if __name__ == '__main__':
    app.run(debug=True)