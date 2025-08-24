import React from "react";
import { useNavigate } from "react-router-dom";
import "./Home.css"; // Import the CSS file

export default function Home() {
  const navigate = useNavigate();

  const handleNavigateToCampaigns = () => {
    navigate("/campaigns"); // Navigate to the campaigns list
  };

  const handleNavigateToCreate = () => {
    navigate("/create"); // Navigate to the create campaign page
  };

  return (
    <div className="home-container">
      <div className="home-content">
        <p className="home-tagline">Your impact, amplified.</p>
        <h1 className="home-title">
          Empowering a world of good, one donation at a time.
        </h1>
        <p className="home-description">
          Welcome to our crowdfunding platform. Discover campaigns, support causes you care about, and make a real difference in people's lives. Join our community and help turn hope into reality.
        </p>
        <button
          onClick={handleNavigateToCampaigns}
          className="home-button primary-button"
        >
          Explore Campaigns
        </button>

        <section className="how-it-works-section">
          <h2 className="section-title">How It Works</h2>
          <div className="steps-grid">
            <div className="step-item">
              <div className="step-icon">💡</div> {/* Replace with actual icons */}
              <h3>1. Discover Causes</h3>
              <p>Browse a diverse range of campaigns, from education to community support.</p>
            </div>
            <div className="step-item">
              <div className="step-icon">💖</div>
              <h3>2. Donate Securely</h3>
              <p>Contribute to campaigns with ease using our secure donation process.</p>
            </div>
            <div className="step-item">
              <div className="step-icon">✨</div>
              <h3>3. Make an Impact</h3>
              <p>Watch your contributions directly help campaigns reach their goals.</p>
            </div>
          </div>
        </section>

        <div className="home-cta-bottom">
          <h2 className="home-cta-title">Ready to start your own campaign?</h2>
          <p className="home-cta-description">
            Share your story and raise funds for your cause. It's simple, secure, and impactful.
          </p>
          <button
            onClick={handleNavigateToCreate}
            className="home-button secondary-button"
          >
            Create Your Campaign
          </button>
        </div>
      </div>
    </div>
  );
}