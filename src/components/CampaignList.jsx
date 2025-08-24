import React, { useEffect, useState} from "react";
import * as api from "../utils/api";
import "./CampaignList.css";
import { useNavigate } from "react-router-dom";

export default function CampaignList()
 {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({ category: undefined, status: undefined });

  const fetchData = async (opts = filters) => {
    setLoading(true);
    setError("");
    try {
      const data = await api.fetchCampaigns(opts);
      setCampaigns(data);
    } catch (err) {
      setError("Failed to load campaigns");
      setCampaigns([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCategoryChange = (e) => {
    const newFilters = { ...filters, category: e.target.value || undefined };
    setFilters(newFilters);
    fetchData(newFilters);
  };

  const handleStatusChange = (e) => {
    const newFilters = { ...filters, status: e.target.value || undefined };
    setFilters(newFilters);
    fetchData(newFilters);
  };

  if (loading) {
    return <div className="loading">Loading campaigns...</div>;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  if (campaigns.length === 0) {
    return (
      <div className="campaign-list-container">
        <div className="filters">
          <label>
            Category:
            <select data-testid="category-filter" onChange={handleCategoryChange}>
              <option value="">All</option>
              <option value="Animals">Animals</option>
              <option value="Education">Education</option>
              <option value="Community">Community</option>
              <option value="Health">Health</option>
            </select>
          </label>

          <label>
            Status:
            <select data-testid="status-filter" onChange={handleStatusChange}>
              <option value="">All</option>
              <option value="ACTIVE">Active</option>
              <option value="COMPLETED">Completed</option>
              <option value="EXPIRED">Expired</option>
            </select>
          </label>
        </div>
        <div className="no-campaigns">No campaigns found</div>
      </div>
    );
  }

  return (
    <div className="campaign-list-container">
      <div className="filters">
        <label>
          Category:
          <select
            data-testid="category-filter"
            value={filters.category || ""}
            onChange={handleCategoryChange}
          >
            <option value="">All</option>
            <option value="Animals">Animals</option>
            <option value="Education">Education</option>
            <option value="Community">Community</option>
            <option value="Health">Health</option>
          </select>
        </label>

        <label>
          Status:
          <select
            data-testid="status-filter"
            value={filters.status || ""}
            onChange={handleStatusChange}
          >
            <option value="">All</option>
            <option value="ACTIVE">Active</option>
            <option value="COMPLETED">Completed</option>
            <option value="EXPIRED">Expired</option>
          </select>
        </label>
      </div>

      <div className="campaign-grid">
        {campaigns.map((c) => {
          const progressPercentage = (c.currentAmount / c.goalAmount) * 100;
          return (
            <div
              key={c.id}
              className="campaign-card"
              data-testid={`campaign-card-${c.id}`}
              onClick={() => navigate(`/campaign/${c.id}`)}
              style={{ cursor: "pointer" }}
            >
              <h3>{c.title}</h3>
              <p>{c.description}</p>
              
         
              <div className="progress-container">
                <div 
                  className="progress-bar" 
                  style={{ width: `${Math.min(100, progressPercentage)}%` }}
                ></div>
              </div>
              
              <p className="progress-text">
                <span className="current-amount">${c.currentAmount.toFixed(2)}</span>
                <span className="goal-amount"> of ${c.goalAmount.toFixed(2)}</span>
              </p>

              <p className={`status ${c.status}`}>Status: {c.status}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}