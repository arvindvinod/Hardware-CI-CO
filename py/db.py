import os
from pymongo import MongoClient
from dotenv import load_dotenv
from py.models import User, Project, HardwareSet

class Database:
    def __init__(self):
        load_dotenv()
        #self.connection_string = os.environ.get('DB_CONNECTION_STRING') #this way tends to give Server Timeout Error
        self.connection_string="mongodb+srv://461Longhorns:461Longhorns@461l.pomwx53.mongodb.net/"
        self.__connect()

    def __connect(self):
        self.db = MongoClient(self.connection_string)["backend"]

    # returns a user if exists, otherwise returns None
    def get_user_by_user_id(self, user_id):
        user_json = self.db['user'].find_one({"userId": user_id})
        if user_json == None:
            return None
        return User(user_json['userId'], user_json['password'], user_json['userName'])
    
    # insert new user to the database without duplicate check (dont forget to check if the user already exists before calling this function)
    def insert_user(self, user):
        return self.db['user'].insert_one(user.to_json())

    # returns a project object
    def get_project_by_project_id(self, project_id):
        project_json = self.db['projects'].find_one({'projectId': project_id})
        if project_json == None:
            return None
        return Project(project_json['projectId'], project_json['description'], project_json['projectName'], project_json['checkedOutHardwares'])
    
    # insert new project to the database with checked out hardwares set to 0 for all hardware sets
    def insert_project(self, project):
        hardware_set_ids = self.get_all_hardware_set_ids()
        project.checked_out_hardwares = [{hardware_set_id: 0} for hardware_set_id in hardware_set_ids]
        return self.db['projects'].insert_one(project.to_json())

    # returns a list of hardwareSetIds
    def get_all_hardware_set_ids(self):
        hardware_set_ids = []
        for hardware_set in self.db['hardwareSets'].find():
            hardware_set_ids.append(hardware_set['hardwareSetId'])
        return hardware_set_ids
    
    # returns a hardware set object
    def get_hardware_set_by_hardware_set_id(self, hardware_set_id):
        hardware_set_json = self.db['hardwareSets'].find_one({'hardwareSetId': hardware_set_id})
        if hardware_set_json == None:
            return None
        return HardwareSet(hardware_set_json['hardwareSetId'], hardware_set_json['hardwareSetName'], hardware_set_json['capacity'], hardware_set_json['available'])
    
    # checks in hardware back from a project
    def check_in_hardware_from_project(self, project_id, hardware_set_id, amount_to_check_in):
        project = self.get_project_by_project_id(project_id)
        if project == None:
            return None
        for i in project.checked_out_hardwares:
            if hardware_set_id in i:
                i[hardware_set_id] -= amount_to_check_in
        return self.db['projects'].update_one({'projectId': project_id}, {'$set': {'checkedOutHardwares': project.checked_out_hardwares}})
        
    # checks out hardware to a project
    def check_out_hardware_for_project(self, project_id, hardware_set_id, amount_to_check_out):
        project = self.get_project_by_project_id(project_id)
        if project == None:
            return None
        for i in project.checked_out_hardwares:
            if hardware_set_id in i:
                i[hardware_set_id] += amount_to_check_out
        return self.db['projects'].update_one({'projectId': project_id}, {'$set': {'checkedOutHardwares': project.checked_out_hardwares}})

    # must call this after checked in hardware back from a project to update the available hardware in the hardwareSets collection
    def update_checked_in_hardware_in_hardwareSets(self, hardware_set_id, amount_to_update):
        return self.db['hardwareSets'].update_one({'hardwareSetId': hardware_set_id}, {'$inc': {'available': amount_to_update}})

    # must call this after checked out hardware to a project to update the available hardware in the hardwareSets collection
    def update_checked_out_hardware_in_hardwareSets(self, hardware_set_id, amount_to_update):
        return self.db['hardwareSets'].update_one({'hardwareSetId': hardware_set_id}, {'$inc': {'available': -amount_to_update}})


    # returns all hardwares on the project as a list of dictionaries
    def get_all_checked_out_hardware_by_project_id(self, project_id):
        project = self.get_project_by_project_id(project_id)
        return project.checked_out_hardwares
