// NewUser.js
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function NewUser() {

  let navigate = useNavigate();

  const [user, setUser] = useState({
    username: '',
    userid: '',
    password: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setUser(prevState => ({
      ...prevState,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
  // Here you can handle the submission, for example, sending the data to a backend server or storing it locally.
  //adding new User data into the database through post request here

    const data = {
        username: user.username,
        userid: user.userid,
        password: user.password
    };

    fetch('/api/new-user', {
        method: 'POST',//send a post request to backend, with the above data
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)//post the data
    })
    .then(response => response.json())
    .then(result => {
        if (result.message === "User created") {
            navigate("/"); //redirect to original login page to have user log in as normal
        } else if (result.message === "User already exists") {
            //notify user to choose a unique userid that does not already exist
            alert("Pick a different user id");
        } 
    });
};


  const handleBack = (e) =>{
    e.preventDefault();

    navigate("/");
  };

  return (
    
    <div className="login-page">

    <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/7/77/University_of_Texas_at_Austin_logo.svg/2560px-University_of_Texas_at_Austin_logo.svg.png" id="logo" alt="dfd" />        

    <h1><u>Create Account</u></h1>
      <form onSubmit={handleSubmit}>
        <div id="userfield">
          <label for="username" id="username" >Username:</label>
          <input
            type="text"
            id="username"
            name="username"
            value={user.username}
            onChange={handleChange}
          />
        </div>
        <div>
          <label htmlFor="userid" id="userid">UserID:</label>
          <input
            type="text"
            id="userid"
            name="userid"
            value={user.userid}
            onChange={handleChange}
          />
        </div>
        <div>
          <label htmlFor="password" id="password">Password:</label>
          <input
            type="password"
            id="password"
            name="password"
            value={user.password}
            onChange={handleChange}
          />
        </div>
        <button type="button" onClick={handleSubmit}>Create Account</button>
        <button type="button" onClick={handleBack}>Back to Sign-In</button>

      </form>
    </div>
  );
}

export default NewUser;
