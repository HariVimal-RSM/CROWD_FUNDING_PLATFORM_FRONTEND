import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import * as api from "../utils/api";
import "./CampaignDetails.css";

// Toast Component
const Toast = ({ isVisible, message, type = "error", onHide }) => {
  React.useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(() => {
        onHide();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [isVisible, onHide]);

  if (!isVisible) return null;

  return (
    <div className={`toast toast-${type}`}>
      <div className="toast-content">
        <span className="toast-icon">
          {type === "success" ? "✓" : type === "error" ? "✕" : "!"}
        </span>
        <span className="toast-message">{message}</span>
        <button className="toast-close" onClick={onHide}>×</button>
      </div>
    </div>
  );
};

export default function CampaignDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [campaign, setCampaign] = useState(null);
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [donationForm, setDonationForm] = useState({
    amount: "",
    donorName: "",
    message: "",
    paymentMethod: "UPI",
  });
  const [error, setError] = useState("");

  const [creatorAuthForm, setCreatorAuthForm] = useState({ creatorId: '', password: '' });
  const [isCreatorAuthenticated, setIsCreatorAuthenticated] = useState(false);
  const [creatorAuthError, setCreatorAuthError] = useState('');
  const [updateForm, setUpdateForm] = useState({ currentAmount: '' });
  const [updateMessage, setUpdateMessage] = useState('');
  const [updateSuccess, setUpdateSuccess] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Toast state
  const [toast, setToast] = useState({
    isVisible: false,
    message: "",
    type: "error"
  });

  const showToast = (message, type = "error") => {
    setToast({
      isVisible: true,
      message,
      type
    });
  };

  const hideToast = () => {
    setToast({ ...toast, isVisible: false });
  };

  const fetchData = async () => {
    setLoading(true);
    setError("");
    try {
      const camp = await api.fetchCampaignById(id);
      setCampaign(camp);
      const dons = await api.fetchDonations(id);
      setDonations(dons);
    } catch (err) {
      setError("Failed to load campaign.");
      showToast("Failed to load campaign details. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const handleChange = (e) => {
    setDonationForm({ ...donationForm, [e.target.name]: e.target.value });
  };

  const handleCreatorAuthChange = (e) => {
    setCreatorAuthForm({ ...creatorAuthForm, [e.target.name]: e.target.value });
  };

  const handleUpdateFormChange = (e) => {
    setUpdateForm({ ...updateForm, [e.target.name]: e.target.value });
  };

  const handleDonate = async (e) => {
    e.preventDefault();
    setError("");

    if (!donationForm.donorName || parseFloat(donationForm.amount) <= 0) {
      const errorMsg = "Invalid donation: Donor name and amount are required.";
      setError(errorMsg);
      showToast(errorMsg, "error");
      return;
    }

    try {
      console.log(`Processing donation via ${donationForm.paymentMethod}`);
      await api.makeDonation(id, donationForm);
      await fetchData();
      setDonationForm({ amount: "", donorName: "", message: "", paymentMethod: "UPI" });
      showToast("Donation successful! Thank you for your support.", "success");
    } catch (err) {
      const msg = err?.response?.data?.message || "Failed to donate. Please try again.";
      setError(msg);
      showToast(msg, "error");
    }
  };

  const handleCreatorAuth = async (e) => {
    e.preventDefault();
    setCreatorAuthError('');
    if (campaign && campaign.creatorId === creatorAuthForm.creatorId && campaign.password === creatorAuthForm.password) {
      setIsCreatorAuthenticated(true);
      setCreatorAuthError('');
      showToast("Creator authenticated successfully!", "success");
    } else {
      const errorMsg = "Invalid Creator ID or password for this campaign.";
      setCreatorAuthError(errorMsg);
      setIsCreatorAuthenticated(false);
      showToast(errorMsg, "error");
    }
  };

  const handleUpdateCampaign = async (e) => {
    e.preventDefault();
    setUpdateMessage('');
    setIsUpdating(true);

    if (parseFloat(updateForm.currentAmount) <= 0) {
      const errorMsg = "Amount must be greater than zero.";
      setUpdateMessage(errorMsg);
      setUpdateSuccess(false);
      setIsUpdating(false);
      showToast(errorMsg, "error");
      return;
    }

    try {
      await api.updateCampaign(id, updateForm.currentAmount, creatorAuthForm.creatorId, creatorAuthForm.password);
      const successMsg = 'Campaign amount updated successfully!';
      setUpdateMessage(successMsg);
      setUpdateSuccess(true);
      setIsUpdating(false);
      showToast(successMsg, "success");
      await fetchData();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to update campaign. Check inputs or try again.';
      setUpdateMessage(msg);
      setUpdateSuccess(false);
      setIsUpdating(false);
      showToast(msg, "error");
    }
  };

  const handleDeleteCampaign = async () => {
    if (!window.confirm("Are you sure you want to delete this campaign? This will also delete all associated donations. This action cannot be undone.")) {
      return;
    }
    setIsDeleting(true);
    setUpdateMessage('');

    try {
      await api.deleteCampaign(id, creatorAuthForm.creatorId, creatorAuthForm.password);
      showToast("Campaign deleted successfully!", "success");
      setIsDeleting(false);
      setTimeout(() => {
        navigate('/campaigns');
      }, 1500);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to delete campaign. Check Creator ID and password.';
      setUpdateMessage(msg);
      setUpdateSuccess(false);
      setIsDeleting(false);
      showToast(msg, "error");
    }
  };

  if (loading) return <div className="loading">Loading campaign...</div>;
  if (!campaign) return <div className="not-found">Campaign not found</div>;

  const disabled = campaign.status !== "ACTIVE";

  return (
    <div className="campaign-details">
      <div className="campaign-header">
        <h2 className="campaign-title">{campaign.title}</h2>
        <p className="campaign-description">{campaign.description}</p>
        <p className={`campaign-status status ${campaign.status}`}>{campaign.status}</p>
        <p className="campaign-goal">Goal: ${campaign.goalAmount.toFixed(2)}</p>
        <p className="campaign-current">Current: ${campaign.currentAmount.toFixed(2)}</p>
        <p className="campaign-creator">Creator: {campaign.creatorName} (ID: {campaign.creatorId})</p>
        <p className="campaign-deadline">Deadline: {new Date(campaign.deadline).toLocaleDateString()}</p>
      </div>

      <div className="donations-section">
        <h3 className="donations-header">Donations</h3>
        {donations.length > 0 ? (
          <div className="donation-grid">
            {donations.map((d) => (
              <div className="donation-card" key={d.id}>
                <p className="donor-name">{d.donorName}</p>
                <p className="donation-amount">${d.amount.toFixed(2)}</p>
                {d.message && <p className="donation-message">"{d.message}"</p>}
              </div>
            ))}
          </div>
        ) : (
          <p className="no-donations">No donations yet. Be the first to donate!</p>
        )}
      </div>

      <form className="donation-form" onSubmit={handleDonate}>
        <h3>Make a Donation</h3>
        {error && (
          <div data-testid="donate-error" className="error-message">
            {error}
          </div>
        )}
        <input
          data-testid="donation-amount"
          type="number"
          name="amount"
          placeholder="Donation Amount"
          value={donationForm.amount}
          onChange={handleChange}
          disabled={disabled}
        />
        <input
          data-testid="donorName-input"
          type="text"
          name="donorName"
          placeholder="Your Name"
          value={donationForm.donorName}
          onChange={handleChange}
          disabled={disabled}
        />
        <textarea
          data-testid="donation-message"
          name="message"
          placeholder="Message (Optional)"
          value={donationForm.message}
          onChange={handleChange}
          disabled={disabled}
        />
        <div className="payment-options">
          <label>Choose a Payment Method:</label>
          <div className="radio-group">
            <label>
              <input
                type="radio"
                name="paymentMethod"
                value="UPI"
                checked={donationForm.paymentMethod === "UPI"}
                onChange={handleChange}
                disabled={disabled}
              />{" "}
              UPI
            </label>
            <label>
              <input
                type="radio"
                name="paymentMethod"
                value="NetBanking"
                checked={donationForm.paymentMethod === "NetBanking"}
                onChange={handleChange}
                disabled={disabled}
              />{" "}
              Net Banking
            </label>
            <label>
              <input
                type="radio"
                name="paymentMethod"
                value="Card"
                checked={donationForm.paymentMethod === "Card"}
                onChange={handleChange}
                disabled={disabled}
              />{" "}
              Card
            </label>
          </div>
        </div>
        <button data-testid="donate-submit" type="submit" disabled={disabled}>
          Donate
        </button>
      </form>

      <div className="creator-auth-section">
        <h3>Campaign Creator Tools</h3>
        {!isCreatorAuthenticated ? (
          <form onSubmit={handleCreatorAuth} className="creator-auth-form">
            <p>To update or delete this campaign, please authenticate as its creator.</p>
            <div className="form-group">
              <label>
                Creator ID:
                <input type="text" name="creatorId" value={creatorAuthForm.creatorId} onChange={handleCreatorAuthChange} required />
              </label>
            </div>
            <div className="form-group">
              <label>
                Password:
                <input type="password" name="password" value={creatorAuthForm.password} onChange={handleCreatorAuthChange} required />
              </label>
            </div>
            <button type="submit">Authenticate Creator</button>
            {creatorAuthError && <p className="error">{creatorAuthError}</p>}
          </form>
        ) : (
          <div className="creator-tools-authenticated">
            <p className="success-message">Authenticated as creator: {campaign.creatorName}</p>
            
            <form onSubmit={handleUpdateCampaign} className="update-campaign-form">
              <h4>Update Campaign Amount</h4>
              <div className="form-group">
                <label>
                  New Current Amount:
                  <input type="number" name="currentAmount" value={updateForm.currentAmount} onChange={handleUpdateFormChange} required />
                </label>
              </div>
              <button type="submit" disabled={isUpdating}>
                {isUpdating ? 'Updating...' : 'Update Campaign'}
              </button>
              {updateMessage && <p className={updateSuccess ? 'success' : 'error'}>{updateMessage}</p>}
            </form>

            <div className="delete-campaign-section">
              <h4>Delete Campaign</h4>
              <button onClick={handleDeleteCampaign} disabled={isDeleting} className="delete-button">
                {isDeleting ? 'Deleting...' : 'Delete Campaign'}
              </button>
            </div>
          </div>
        )}
      </div>

      <Toast
        isVisible={toast.isVisible}
        message={toast.message}
        type={toast.type}
        onHide={hideToast}
      />
    </div>
  );
}