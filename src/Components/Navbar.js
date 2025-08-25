import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import VideoCall from './VideoCall';
import About from './About';
import '../Styles/Navbar.css';

function App() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <Router>
      <nav className="nav-bar">
        {/* Left logo */}
        <div className='nav-left'>
          <img src='blinkmeet-logo.png' alt="Logo" className="nav-logo" />
        </div>

        {/* Hamburger for mobile */}
        <div className="hamburger" onClick={() => setMenuOpen(!menuOpen)}>
          ☰
        </div>

        {/* Center links */}
        <div className={`nav-center ${menuOpen ? 'show' : ''}`}>
          <NavLink
            to="/"
            onClick={() => setMenuOpen(false)} // Close menu on click
            className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
          >
            VIDEO CHAT
          </NavLink>
          <NavLink
            to="/about"
            onClick={() => setMenuOpen(false)} // Close menu on click
            className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
          >
            ABOUT US
          </NavLink>
        </div>
      </nav>

      <Routes>
        <Route index element={<VideoCall />} />
        <Route path="/about" element={<About />} />
      </Routes>
    </Router>
  );
}

export default App;
