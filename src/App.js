import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './components/Login';
import NavBar from './components/NavBar';
import Home from './components/Home';
import CampaignList from './components/CampaignList';
import CampaignDetails from './components/CampaignDetails';
import CreateCampaign from './components/CreateCampaign';
import DonationHistory from './components/DonationHistory';
import Footer from './components/Footer';
import './App.css';

function AppContent() {
    const { isAuthenticated } = useAuth();

    return (
        <Router>
            <div className="app-container">
                {isAuthenticated && <NavBar />}
                <main style={{ flexGrow: 1, padding: '0 0 2rem 0' }}>
                    <Routes>
                        {!isAuthenticated ? (
                            // Routes for unauthenticated users
                            <>
                                <Route path="/login" element={<Login />} />
                                <Route path="*" element={<Navigate to="/login" replace />} />
                            </>
                        ) : (
                            // Routes for authenticated users
                            <>
                                <Route path="/" element={<Home />} />
                                <Route path="/campaigns" element={<CampaignList />} />
                                <Route path="/campaign/:id" element={<CampaignDetails />} />
                                <Route path="/create" element={<CreateCampaign />} />
                                <Route path="/donations" element={<DonationHistory />} />
                                <Route path="/login" element={<Navigate to="/" replace />} />
                                <Route path="*" element={<Navigate to="/" replace />} />
                            </>
                        )}
                    </Routes>
                </main>
                {isAuthenticated && <Footer />}
            </div>
        </Router>
    );
}

function App() {
    return (
        <AuthProvider>
            <AppContent />
        </AuthProvider>
    );
}

export default App;