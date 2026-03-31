import React from 'react';
import LoginPage from './components/LoginPage';
import NewUser from './components/NewUser';
import HardwareSet from './components/HardwareSet';
import TextInputWithButton from './components/TextInputWithButton'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import './components/App.css';
import { HashRouter } from 'react-router-dom'


function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/NewUser" element={<NewUser />} />
        <Route path="/HardwareSet" element={<HardwareSet />} />
        <Route path="/TextInputWithButton" element={<TextInputWithButton />} />
        <Route exact path="/" element={<LoginPage />} />
      </Routes>
    </HashRouter>
  );
}


export default App;