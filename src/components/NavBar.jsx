import React, { useState, useEffect, useRef } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from '../context/AuthContext'; // Import the real AuthContext
import './NavBar.css';
import logo from './kindness.png'; 

// Main NavBar Component
function NavBar() {
  const { logout, isAuthenticated } = useAuth(); // Use the real AuthContext
  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navRef = useRef(null);
  const navigate = useNavigate();

  // Effect to close mobile menu if clicked outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (navRef.current && !navRef.current.contains(event.target)) {
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  if (!isAuthenticated) {
    return null; // Don't render navbar if not authenticated
  }

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!isMobileMenuOpen);
  };
  
  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  }

  // Handle logout with redirection
  const handleLogout = () => {
    logout(); // Call your logout function
    closeMobileMenu(); // Close mobile menu
    navigate('/login'); // Redirect to login page (not signin)
  }

  return (
    <nav className="navbar" ref={navRef}>
      <NavLink to="/" className="navbar-logo-container">
        <img src={logo} alt="Kindness Logo" className="navbar-logo-img" />
        <h1 className="navbar-logo-name">Give India</h1>
      </NavLink>

      <div className={`navbar-links ${isMobileMenuOpen ? "open" : ""}`}>
        <NavLink to="/" onClick={closeMobileMenu} className={({ isActive }) => (isActive ? "active" : "")}>
          Home
        </NavLink>
        <NavLink to="/campaigns" onClick={closeMobileMenu} className={({ isActive }) => (isActive ? "active" : "")}>
          Campaigns
        </NavLink>
        <NavLink to="/create" onClick={closeMobileMenu} className={({ isActive }) => (isActive ? "active" : "")}>
          Create Campaign
        </NavLink>
        <NavLink to="/donations" onClick={closeMobileMenu} className={({ isActive }) => (isActive ? "active" : "")}>
          Donation History
        </NavLink>
        
        <div className="navbar-user-menu">
          <button onClick={handleLogout} className="navbar-logout-btn">
            Logout
          </button>
        </div>
      </div>
      
      <div className={`navbar-hamburger ${isMobileMenuOpen ? "open" : ""}`} onClick={toggleMobileMenu}>
        <span></span>
        <span></span>
        <span></span>
      </div>
    </nav>
  );
}

export default NavBar;