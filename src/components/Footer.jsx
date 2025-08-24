// src/components/Footer.jsx

import React from 'react';
import './Footer.css'; // Import the CSS for the footer

export default function Footer() {
  const currentYear = new Date().getFullYear();
  return (
    <footer className="app-footer">
      <p>&copy; {currentYear} Give India. All rights reserved.</p>
    </footer>
  );
}