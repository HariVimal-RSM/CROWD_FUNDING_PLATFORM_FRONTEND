import React, { useEffect, useState } from "react";
import * as api from "../utils/api";
import "./DonationHistory.css";

export default function DonationHistory() {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await api.fetchAllDonations();
        setDonations(data);
        setError("");
      } catch (err) {
        console.error("API Error:", err);
        if (err.response?.status === 401) {
          setError("Authentication failed. Please log in again.");
        } else if (err.response?.status === 403) {
          setError("You don't have permission to view donation history.");
        } else if (err.response?.status >= 500) {
          setError("Server error. Please try again later.");
        } else {
          setError("Failed to load donation history. Please check your connection.");
        }
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleRetry = () => {
    setLoading(true);
    setError("");
    const fetchData = async () => {
      try {
        const data = await api.fetchAllDonations();
        setDonations(data);
      } catch (err) {
        setError("Failed to load donation history. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  };

  if (loading) {
    return <div className="loading">Loading donation history...</div>;
  }

  return (
    <div className="donation-history-container">
      <h2 className="page-title">Donation History</h2>
      {error ? (
        <div className="error-container">
          <div className="error-message">{error}</div>
          <button onClick={handleRetry} className="retry-button">
            Try Again
          </button>
        </div>
      ) : donations.length > 0 ? (
        <div className="donations-list">
          {donations.map((donation) => (
            <div key={donation.id} className="donation-item">
              <div className="donation-details">
                <p className="donor-info">
                  <span className="donor-name">{donation.donorName}</span> donated
                  <span className="donation-amount">${donation.amount.toFixed(2)}</span>
                </p>
                <p className="campaign-info">
                  to <span className="campaign-title">{donation.campaignTitle}</span>
                </p>
                <p className="donation-date">
                  <span className="date-label">Date: </span>
                  {new Date(donation.date).toLocaleDateString()}
                </p>
              </div>
              {donation.message && <p className="donation-message">"{donation.message}"</p>}
            </div>
          ))}
        </div>
      ) : (
        <div className="no-history-message">No donation history found.</div>
      )}
    </div>
  );
}