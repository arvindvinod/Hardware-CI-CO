
class User:
    def __init__(self, user_id, password, username):
        self.user_id = user_id
        self.password = password
        self.username = username

    def to_json(self):
        return {
            'userId': self.user_id,
            'password': self.password,
            'userName': self.username
        }

class Project:
    def __init__(self, project_id, description, project_name, checked_out_hardwares=[]):
        self.project_id = project_id
        self.description = description
        self.project_name = project_name
        self.checked_out_hardwares = checked_out_hardwares


    def to_json(self):
        return {
            'projectId': self.project_id,
            'description': self.description,
            'projectName': self.project_name,
            'checkedOutHardwares': self.checked_out_hardwares
        }
    
class HardwareSet:
    def __init__(self, hardware_set_id, hardware_set_name, capacity, available):
        self.hardware_set_id = hardware_set_id
        self.hardware_set_name = hardware_set_name
        self.capacity = capacity
        self.available = available
    
    def to_json(self):
        return {
            'hardwareSetId': self.hardware_set_id,
            'hardwareSetName': self.hardware_set_name,
            'capacity': self.capacity,
            'available': self.available
        }