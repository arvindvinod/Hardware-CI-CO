// src/LoginPage.js
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function LoginPage() {

  let navigate = useNavigate();

  const [user, setUser] = useState({
    username: '',
    userid: '',
    password: ''
  });//use these to access user data (ie user.userid)


  const handleChange = (e) => {
    const { name, value } = e.target;
    setUser(prevState => ({
      ...prevState,
      [name]: value
    }));
  };


  //user verification- this sends request to backend
  // to verify user credentials and redirects accordingly.
  //Only queries database, does not add any users to database
  const handleSubmit = (e) => {
    e.preventDefault();

    const data = {
        username: user.username,
        userid: user.userid,
        password: user.password
    };

    fetch('/api/login', {
        method: 'POST',//send a post request to backend, with the above data
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)//post the data
    })
    .then(response => response.json())
    .then(result => {
        if (result.message === "User authorized") {
            navigate("/TextInputWithButton"); // Credentials found in db, continue
           
        } else if (result.message === "wrong password or wrong username for this userid") {
            alert(result.message);
            navigate("/"); // Stay on the same page for another attempt at logging in correctly
        } else if(result.message == "Invalid userid"){
          alert("userid doesn't exist");
            navigate("/NewUser"); // Userid not found in db so go to create new account page
        
        }
    });
};



  const handleNewUser = (e) => {
    e.preventDefault();
    navigate("/NewUser");
  };

  return (
    
    <div className="login-page">

    <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/7/77/University_of_Texas_at_Austin_logo.svg/2560px-University_of_Texas_at_Austin_logo.svg.png" id="logo" alt="dfd" />        

    <h1><u>Login</u></h1>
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
        <button type="button" onClick={handleNewUser}>New User? Click Here</button>
        <button type="submit">Sign In</button>
      </form>
    </div>
  );
}

export default LoginPage;
