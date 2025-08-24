import React from 'react';
import './GoogleLoginButton.css';

const GoogleLoginButton = () => {
    const handleGoogleLogin = () => {
        window.location.href = 'http://localhost:8080/oauth2/authorization/google';
    };

    return (
        <button onClick={handleGoogleLogin} className="google-login-btn">
            <img src="/google-icon.png" alt="Google" className="google-icon" />
            Sign in with Google
        </button>
    );
};

export default GoogleLoginButton;