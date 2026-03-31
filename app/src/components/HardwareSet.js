import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';


function HardwareSet() {

  let navigate = useNavigate();
  const location= useLocation();
  //extracting the json objects from url parameters, which describe the states of the Hardware Sets and the specific project
  const parameters= new URLSearchParams(location.search);
  const hardwareSetsState= JSON.parse(parameters.get('hardwareSetsState'));
  const projectsState= JSON.parse(parameters.get('projectsState')); //note that projectsState only describes the initial state, when first at login

  console.log(projectsState);//TODO - use the info in the projectsState object to show the details about the current project's name, etc on the page
  console.log(hardwareSetsState);//this object is used to initialize total (capacity, availability for sets 1 and 2)
  ;
  const [user, setUser] = useState({
    username: '',
    userid: '',
    password: ''
  });

  const [total, setTotal] = useState({
    capacity1: hardwareSetsState['hardwareSet1']['capacity'],
    availability1:  hardwareSetsState['hardwareSet1']['available'],
    capacity2: hardwareSetsState['hardwareSet2']['capacity'],
    availability2: hardwareSetsState['hardwareSet2']['available']
  });

  const [projectVals, setProjectVals]= useState({ //initialize
    val1: projectsState.checked_out_hardwares[0]['hardwareSet1'],
    val2: projectsState.checked_out_hardwares[1]['hardwareSet2']
  })

  const handleChange = (e) => {
    const { name, value } = e.target;
    setUser(prevState => ({
      ...prevState,
      [name]: value
    }));
  };

  const handleCheckIn = async (e) => {
    e.preventDefault();
    console.log("in the handle check in function");
    console.log(projectsState)
    const a= projectsState.project_id

  
// Extracting values from input fields
const request1Element = document.getElementById("request_set1");
const request2Element = document.getElementById("request_set2");

// Checking if elements exist before accessing their value property
const request1Value = request1Element ? request1Element.value.trim() : '';
const request2Value = request2Element ? request2Element.value.trim() : '';

// Parsing input values or setting them to NaN if empty
const request1 = request1Value ? parseInt(request1Value) : NaN;
const request2 = request2Value ? parseInt(request2Value) : NaN;
    
    // Checking if both inputs are filled
    if (!isNaN(request1) && !isNaN(request2)) {
      alert("Please fill only one input field.");
      return;
    }
    
    // Determining which hardware set to perform check-in for
    let hsi;
    let amount_to_check_in;
    if (!isNaN(request1)) {
      hsi = 'hardwareSet1';
      amount_to_check_in = request1;
    } else if (!isNaN(request2)) {
      hsi = 'hardwareSet2';
      amount_to_check_in = request2;
    } else {
      alert("Please fill in one of the input fields.");
      return;
    }
  
    const data = {
      project_id: a,
      hardware_set_id: hsi,
      amount_to_check_in: amount_to_check_in,
    };
    console.log(data);
    
    try {
      const response = await fetch('/api/check-in', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      })   .then(response => {
        if (response.ok)
            return response.json();
        else
            alert('Invalid check-in quantity');
            return null;
    })
    .then(result => {
        if (result !== null){
        const vals = result.message.split(',')
        setProjectVals({val1:vals[0], val2:vals[1]})
        }
    });
      
      const hardwareSetsInfoResponse = await fetch('/api/HardwareSetsInfo');
      if (!hardwareSetsInfoResponse.ok) {
        throw new Error('Failed to fetch hardware sets info');
      }
      
      //update availability and capacity for all hardware sets:
      const hardwareSetsInfo = await hardwareSetsInfoResponse.json();
      console.log("To update hardware checkin for hsi=" + hsi+" -" +"capacity1:"+ hardwareSetsInfo['hardwareSet1']['capacity']+" availability1: "+hardwareSetsInfo['hardwareSet1']['available']+" capacity2:"+ hardwareSetsInfo['hardwareSet2']['capacity']+" availability2:" + hardwareSetsInfo['hardwareSet2']['available']);
      setTotal({ capacity1: hardwareSetsInfo['hardwareSet1']['capacity'], availability1: hardwareSetsInfo['hardwareSet1']['available'], capacity2: hardwareSetsInfo['hardwareSet2']['capacity'], availability2: hardwareSetsInfo['hardwareSet2']['available']});

      console.log("Check-in successful");
    } catch (error) {
      console.error('Error during check-in:', error);
    }
  };
  
  const handleCheckOut = async (e) => {
    e.preventDefault();
    console.log("in the handle check out function");
    console.log(projectsState)
    const a= projectsState.project_id

  
// Extracting values from input fields
const request1Element = document.getElementById("request_set1");
const request2Element = document.getElementById("request_set2");

// Checking if elements exist before accessing their value property
const request1Value = request1Element ? request1Element.value.trim() : '';
const request2Value = request2Element ? request2Element.value.trim() : '';

// Parsing input values or setting them to NaN if empty
const request1 = request1Value ? parseInt(request1Value) : NaN;
const request2 = request2Value ? parseInt(request2Value) : NaN;
    
    // Checking if both inputs are filled
    if (!isNaN(request1) && !isNaN(request2)) {
      alert("Please fill only one input field.");
      return;
    }
    
    // Determining which hardware set to perform check-out for
    let hsi;
    let amount_to_check_out;
    if (!isNaN(request1)) {
      hsi = 'hardwareSet1';
      amount_to_check_out = request1;
    } else if (!isNaN(request2)) {
      hsi = 'hardwareSet2';
      amount_to_check_out = request2;
    } else {
      alert("Please fill in one of the input fields.");
      return;
    }
  
    const data = {
      project_id: a,
      hardware_set_id: hsi,
      amount_to_check_out: amount_to_check_out,
    };
    console.log(data);
  
    try {
      const response = await fetch('/api/check-out', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      })   .then(response => {
        if (response.ok)
            return response.json();
        else
            alert('Invalid check-out quantity');
            return null;
    })
    .then(result => {
      if (result !== null){
        const vals = result.message.split(',')

        setProjectVals({val1:vals[0], val2:vals[1]})
        }
    });
  
      const hardwareSetsInfoResponse = await fetch('/api/HardwareSetsInfo');
      if (!hardwareSetsInfoResponse.ok) {
        throw new Error('Failed to fetch hardware sets info');
      }
      
      //update availability and capacity values for both sets
      const hardwareSetsInfo = await hardwareSetsInfoResponse.json();
      console.log("To update hardware checkin for hsi=" + hsi+" -" +"capacity1:"+ hardwareSetsInfo['hardwareSet1']['capacity']+" availability1: "+hardwareSetsInfo['hardwareSet1']['available']+" capacity2:"+ hardwareSetsInfo['hardwareSet2']['capacity']+" availability2:" + hardwareSetsInfo['hardwareSet2']['available']);
      setTotal({ capacity1: hardwareSetsInfo['hardwareSet1']['capacity'], availability1: hardwareSetsInfo['hardwareSet1']['available'], capacity2: hardwareSetsInfo['hardwareSet2']['capacity'], availability2: hardwareSetsInfo['hardwareSet2']['available']});
      console.log(projectVals.val1)
      console.log(projectVals.val2)
      console.log("Check-out successful");
    } catch (error) {
      console.error('Error during check-out:', error);
    }
  };
  
  
  const handleProjectLogOut = (e) => {
    e.preventDefault();
    navigate("/TextInputWithButton");
  };
  const handleAccountLogOut = (e) => {
    e.preventDefault();
    navigate("/");
  };

  return (
    
    <div className="HW-page">
      
    <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/7/77/University_of_Texas_at_Austin_logo.svg/2560px-University_of_Texas_at_Austin_logo.svg.png" id="logo" alt="dfd" />        

    <div id="split">
      <div className = "right">
        <h2 id="HW_heading">HW Set 1</h2>
        <div className='boxed'>
          <h4>Capacity: <span id="boxed">{total.capacity1}</span></h4>
        </div>
        <div className='boxed'>
          <h4>Availability: <span id="boxed">{total.availability1}</span></h4>
        </div>
        <div className='boxed'>
          <h4><span id ="request">Request: </span> 
          <input
            type="integer"
            id="request_set1"
            name="request_set1"
          />
          </h4>
        </div>
        
      </div>

      <div className = "left">
        <h2 id="HW_heading">HW Set 2</h2>
        <div className='boxed'>
          <h4>Capacity: <span id="boxed">{total.capacity2}</span></h4>
        </div>
        <div className='boxed'>
          <h4>Avalibility: <span id="boxed">{total.availability2}</span></h4>
        </div>
        <div className='boxed'>
          <h4><span id ="request">Request: </span> 
          <input
            type="integer"
            id="request_set2"
            name="request_set2"
          />
          </h4>
        </div>
      </div>
    </div>
    <h4>{"Project " + projectsState.project_id + " Current Hardware:"}</h4>
          <h4>HW 1: <span id="boxed">{projectVals.val1}</span></h4>
          <h4>HW 2: <span id="boxed">{projectVals.val2}</span></h4>
    <button type="button" id="checking" onClick={handleCheckIn}>Check In</button>
    <button type="button" id="checking" onClick={handleCheckOut}>Check Out</button>
      <div id="final_buttons"> 
      <button type="button" id="hardwareLogOut" onClick={handleProjectLogOut}>Log Out of Project</button>
      <button type="button" id="AccountLogOut" onClick={handleAccountLogOut}>Log Out of Account</button>
      </div>
    </div>
  );
}

export default HardwareSet;
