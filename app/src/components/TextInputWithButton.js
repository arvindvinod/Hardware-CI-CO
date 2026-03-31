import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './App.css'; // Import your CSS file

function TextInputWithButton() {

  let navigate = useNavigate();

  const [inputValue, setInputValue] = useState('');
  const [inputValue2, setInputValue2] = useState('');
  const [inputValue3, setInputValue3] = useState('');
  const [inputValue4, setInputValue4] = useState('');

  const handleInputChange = (event) => {
    setInputValue(event.target.value);
  };

  const handleInputChange2 = (event) => {
    setInputValue2(event.target.value);
  };

  const handleInputChange3 = (event) => {
    setInputValue3(event.target.value);
  };

  const handleInputChange4 = (event) => {
    setInputValue4(event.target.value);
  };


  const handleButtonClick = () => {//for making a new project if the inputted project id is unique
    const data = {
      project_name: inputValue3,
      description: inputValue4,
      project_id: inputValue,
      
      checked_out_hardwares:[{"hardwareSet1":0},{"hardwareSet2":0}]//project will have zero checked out hardware initially
  };

  fetch('/api/new-project', {
      method: 'POST',//send a post request to backend, with the above data
      headers: {
          'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)//post the data
  })
  .then(response => response.json())
  .then(result => {
      if (result.message === "Project created") {
        fetch('/api/HardwareSetsInfo', {
        })
        .then(response => response.json())
        .then(hardwareSetsState => {
          const queryString = new URLSearchParams();
          queryString.append('projectsState', JSON.stringify(data));
          queryString.append('hardwareSetsState', JSON.stringify(hardwareSetsState));
                  
          navigate(`/HardwareSet?${queryString}`);//pass in hardwareSet details from backend, and the project details from input data, so this info can be used on next page
        });
      } else if (result.message === "Project Id already exists") {
          alert(result.message);
          // Dont navigate elsewhere- Stay on the same page for another attempt trying at coming up with a unique project id 
      }
  });
  };

  const handleButtonClick2 = () => {//for joining an existing project if the inputted project id matches one in db
    const data = {
      project_id: inputValue2,

      project_name: "",
      description: "",
      checked_out_hardwares:[]
  };

  fetch('/api/get-project', {
      method: 'POST',//send a request to backend, with the above data
      headers: {
          'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)//post the data
  })
  .then(response => response.json())
  .then(projectsState => {
      if (projectsState.message === "Project Id does not exist") {
        alert(projectsState.message);
        //staying on same page so user can try to put in the right existing project id again  
      } else {
        //projectsState would otherwise give us the project details, which we should update the above data dictionary with and include on the user's page (retain state of the checked out hardwares by the project).
        data.project_name = projectsState.projectName;
        data.description = projectsState.description;
        data.checked_out_hardwares = projectsState.checkedOutHardwares;

        fetch('/api/HardwareSetsInfo', {
        })
        .then(response => response.json())
        .then(hardwareSetsState => {
          const queryString = new URLSearchParams();
          queryString.append('projectsState', JSON.stringify(data));
          queryString.append('hardwareSetsState', JSON.stringify(hardwareSetsState));
          
          navigate(`/HardwareSet?${queryString}`);//pass in the project state and hardwareSets states
        });
      }
  });
  };

  const handleKeyPress = (event) => {
    if (event.key === 'Enter') {
      handleButtonClick(); // Call the function to handle input value
    }
  };

  const handleKeyPress2 = (event) => {
    if (event.key === 'Enter') {
      handleButtonClick2(); // Call the function to handle input value
    }
  };


  return (
    
    <div className='login-page'>

      <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/7/77/University_of_Texas_at_Austin_logo.svg/2560px-University_of_Texas_at_Austin_logo.svg.png" id="logo" alt="dfd" />        

      <p className="text-above"><b><u>Make a new Project:</u></b></p>
    <div className="container">
      <input
        type="text"
        value={inputValue3}
        onChange={handleInputChange3}
        placeholder="Name"
      />
      <input
        type="text"
        value={inputValue4}
        onChange={handleInputChange4}
        placeholder="Description"
      />
      <div className="input-container">
        <input
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onKeyPress={handleKeyPress}
          placeholder="Enter New Project ID"
          
        />
      </div>
      <button id="project_submit" onClick={handleButtonClick}>Submit</button>

      
    </div>
    <p className="text-above"><b><u>Look for existing Project:</u></b></p>
      <div className="container">
        <div className="input-container">
          <input
            type="text"
            value={inputValue2}
            onChange={handleInputChange2}
            onKeyPress={handleKeyPress2}
            placeholder="Enter Existing Project ID"
          />
        </div>
        <button id = "project_submit" onClick={handleButtonClick2}>Submit</button>
      </div>
    </div>
  );
  
}

export default TextInputWithButton;
