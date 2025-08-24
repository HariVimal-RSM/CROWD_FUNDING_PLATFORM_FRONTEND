import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import * as api from "../utils/api";
import "./CreateCampaign.css";

const categories = ["", "Education", "Health", "Community", "Animals"];

// Enhanced Modal Component
const Modal = ({ isOpen, onClose, title, message, type = "error" }) => {
  if (!isOpen) return null;

  const modalClass = `modal-overlay ${type}`;
  const iconClass = type === "success" ? "✓" : type === "error" ? "✕" : "!";

  return (
    <div className={modalClass} onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className={`modal-header ${type}`}>
          <span className="modal-icon">{iconClass}</span>
          <h3>{title}</h3>
        </div>
        <div className="modal-body">
          <p>{message}</p>
        </div>
        <div className="modal-footer">
          <button className={`modal-button ${type}`} onClick={onClose}>
            {type === "success" ? "Continue" : "Try Again"}
          </button>
        </div>
      </div>
    </div>
  );
};

// Enhanced Toast Component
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

export default function CreateCampaign() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    description: "",
    goalAmount: "",
    deadline: "",
    category: "",
    creatorName: "",
    creatorId: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // Enhanced notification states
  const [modal, setModal] = useState({
    isOpen: false,
    title: "",
    message: "",
    type: "error"
  });

  const [toast, setToast] = useState({
    isVisible: false,
    message: "",
    type: "error"
  });

  const validate = () => {
    let errs = {};
    if (!form.title) {
      errs.title = "This field is required.";
    } else if (form.title.length < 5 || form.title.length > 100) {
      errs.title = "Title must be 5-100 characters";
    }

    if (!form.description) {
      errs.description = "This field is required.";
    } 
else if (form.description.length < 20 || form.description.length > 255) { // Changed 500 to 255
  errs.description = "Description must be 20-255 characters"; // Update the error message too
}

    if (!form.goalAmount) {
      errs.goalAmount = "This field is required.";
    } else if (parseFloat(form.goalAmount) < 100) {
      errs.goalAmount = "Goal amount must be at least 100.00";
    }

    if (!form.deadline) {
      errs.deadline = "This field is required.";
    } else {
      const selectedDate = new Date(form.deadline);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (selectedDate <= today) {
        errs.deadline = "Deadline must be a future date";
      }
    }

    if (!form.category) {
      errs.category = "This field is required.";
    }

    if (!form.creatorName) {
      errs.creatorName = "This field is required.";
    }

    if (!form.creatorId) {
      errs.creatorId = "A unique Creator ID is required.";
    }

    if (!form.password) {
      errs.password = "A password is required.";
    }

    return errs;
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    // Clear specific field error when user starts typing
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: "" });
    }
  };

  const showModal = (title, message, type = "error") => {
    setModal({
      isOpen: true,
      title,
      message,
      type
    });
  };

  const showToast = (message, type = "error") => {
    setToast({
      isVisible: true,
      message,
      type
    });
  };

  const closeModal = () => {
    setModal({ ...modal, isOpen: false });
  };

  const hideToast = () => {
    setToast({ ...toast, isVisible: false });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      showToast("Please fix the errors below before submitting.", "error");
      return;
    }

    setSubmitting(true);

    try {
      const res = await api.createCampaign(form);

      // Show success modal
      showModal(
        "Campaign Created Successfully!",
        `Your campaign "${form.title}" has been created and is now live. You can view it on the campaigns page.`,
        "success"
      );

      // Scroll to the top of the page after successful submission
      window.scrollTo({
        top: 0,
        behavior: 'smooth' // For a smooth scrolling effect
      });

      // Navigate after a short delay to let user see the success message
      setTimeout(() => {
        navigate("/");
      }, 2000);

    } catch (err) {
      console.error("Campaign creation error:", err);

      let errorMessage = "Failed to create campaign. Please try again.";
      let errorTitle = "Creation Failed";

      if (err?.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err?.response?.status === 400) {
        errorMessage = "Invalid campaign data. Please check all fields.";
      } else if (err?.response?.status === 409) {
        errorMessage = "Creator ID already exists. Please choose a different one.";
        errorTitle = "Duplicate Creator ID";
      } else if (err?.response?.status === 500) {
        errorMessage = "Server error. Please try again later.";
        errorTitle = "Server Error";
      }

      // Show error modal for important errors
      if (err?.response?.status === 409 || err?.response?.status === 500) {
        showModal(errorTitle, errorMessage, "error");
      } else {
        // Show toast for less critical errors
        showToast(errorMessage, "error");
      }

      setSubmitting(false);
    }
  };

  return (
    <div className="create-campaign-container">
      <form onSubmit={handleSubmit} className="campaign-form">
        <h2>Create New Campaign</h2>

        <div className="form-group">
          <label htmlFor="title">Campaign Title *</label>
          <input
            id="title"
            name="title"
            value={form.title}
            onChange={handleChange}
            className={errors.title ? "error" : ""}
            placeholder="Enter a compelling title for your campaign"
          />
          {errors.title && <div className="error-message">{errors.title}</div>}
        </div>

        <div className="form-group">
          <label htmlFor="description">Description *</label>
          <textarea
            id="description"
            name="description"
            value={form.description}
            onChange={handleChange}
            className={errors.description ? "error" : ""}
            placeholder="Describe your campaign goals and why people should donate"
            rows={4}
          />
          {errors.description && <div className="error-message">{errors.description}</div>}
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="goalAmount">Goal Amount ($) *</label>
            <input
              id="goalAmount"
              type="number"
              name="goalAmount"
              value={form.goalAmount}
              onChange={handleChange}
              className={errors.goalAmount ? "error" : ""}
              placeholder="100"
              min="100"
              step="0.01"
            />
            {errors.goalAmount && <div className="error-message">{errors.goalAmount}</div>}
          </div>

          <div className="form-group">
            <label htmlFor="deadline">Deadline *</label>
            <input
              id="deadline"
              type="date"
              name="deadline"
              value={form.deadline}
              onChange={handleChange}
              className={errors.deadline ? "error" : ""}
              min={new Date().toISOString().split('T')[0]}
            />
            {errors.deadline && <div className="error-message">{errors.deadline}</div>}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="category">Category *</label>
          <select
            id="category"
            data-testid="category-select"
            name="category"
            value={form.category}
            onChange={handleChange}
            className={errors.category ? "error" : ""}
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c || "Select a category"}
              </option>
            ))}
          </select>
          {errors.category && <div className="error-message">{errors.category}</div>}
        </div>

        <div className="form-group">
          <label htmlFor="creatorName">Creator Name *</label>
          <input
            id="creatorName"
            name="creatorName"
            value={form.creatorName}
            onChange={handleChange}
            className={errors.creatorName ? "error" : ""}
            placeholder="Your name or organization name"
          />
          {errors.creatorName && <div className="error-message">{errors.creatorName}</div>}
        </div>

        <div className="form-group">
          <label htmlFor="creatorId">
            Creator ID *
            <span className="field-hint">Choose a unique identifier for managing your campaign</span>
          </label>
          <input
            id="creatorId"
            name="creatorId"
            value={form.creatorId}
            onChange={handleChange}
            className={errors.creatorId ? "error" : ""}
            placeholder="e.g., your-unique-id-123"
          />
          {errors.creatorId && <div className="error-message">{errors.creatorId}</div>}
        </div>

        <div className="form-group">
          <label htmlFor="password">
            Campaign Password *
            <span className="field-hint">Required for editing or deleting your campaign later</span>
          </label>
          <input
            id="password"
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            className={errors.password ? "error" : ""}
            placeholder="Choose a secure password"
          />
          {errors.password && <div className="error-message">{errors.password}</div>}
        </div>

        <div className="form-actions">
          <button
            type="button"
            className="cancel-button"
            onClick={() => navigate("/")}
            disabled={submitting}
          >
            Cancel
          </button>
          <button
            type="submit"
            data-testid="submit-button"
            className="submit-button"
            disabled={submitting}
          >
            {submitting ? (
              <>
                <span className="spinner"></span>
                Creating Campaign...
              </>
            ) : (
              "Create Campaign"
            )}
          </button>
        </div>
      </form>

      {/* Enhanced Modal */}
      <Modal
        isOpen={modal.isOpen}
        onClose={closeModal}
        title={modal.title}
        message={modal.message}
        type={modal.type}
      />

      {/* Enhanced Toast */}
      <Toast
        isVisible={toast.isVisible}
        message={toast.message}
        type={toast.type}
        onHide={hideToast}
      />
    </div>
  );
}