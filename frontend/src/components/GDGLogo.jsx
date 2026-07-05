import React from 'react';

const GDGLogo = ({ size = 24, className = "" }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    viewBox="0 0 100 100" 
    width={size} 
    height={size} 
    className={className}
    fill="none"
  >
    {/* Red top-left */}
    <path d="M 40 25 L 15 50" stroke="#EA4335" strokeWidth="16" strokeLinecap="round" />
    {/* Blue bottom-left */}
    <path d="M 15 50 L 40 75" stroke="#4285F4" strokeWidth="16" strokeLinecap="round" />
    {/* Green top-right */}
    <path d="M 60 25 L 85 50" stroke="#34A853" strokeWidth="16" strokeLinecap="round" />
    {/* Yellow bottom-right */}
    <path d="M 85 50 L 60 75" stroke="#FBBC04" strokeWidth="16" strokeLinecap="round" />
  </svg>
);

export default GDGLogo;
