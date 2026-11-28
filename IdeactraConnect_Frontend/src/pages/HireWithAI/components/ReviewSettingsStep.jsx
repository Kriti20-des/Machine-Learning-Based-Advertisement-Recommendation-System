// src/pages/HireWithAI/components/ReviewSettingsStep.jsx

import { useState } from "react";

const EMPLOYMENT_TYPES = [
  "Full-time",
  "Part-time",
  "Contract",
  "Internship",
  "Freelance",
];

const FIELDS = [
  { key: "experience", label: "Experience", placeholder: "e.g. 3-5 years" },
  { key: "employment_type", label: "Employment type", type: "select" },
  { key: "location", label: "Location", placeholder: "e.g. Bengaluru, India (Hybrid)" },
  { key: "salary_range", label: "Salary", placeholder: "e.g. \u20b918L - \u20b925L per annum" },
];

export default function ReviewSettingsStep({
  jobData,
  setJobData,
  onNext,
  onBack,
}) {
  const [editingField, setEditingField] = useState(null);
  const [errors, setErrors] = useState({});

  const handleFieldChange = (key, value) => {
    setJobData((prev) => ({
      ...prev,
      [key]: value,
    }));

    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: "" }));
    }
  };

  const startEditing = (key) => {
    setEditingField(key);
  };

  const stopEditing = () => {
    setEditingField(null);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      stopEditing();
    }
  };

  const validateAll = () => {
    const newErrors = {};
    let isValid = true;

    FIELDS.forEach(({ key, label }) => {
      if (!jobData[key] || jobData[key].trim().length === 0) {
        newErrors[key] = `${label} is required.`;
        isValid = false;
      }
    });

    setErrors(newErrors);
    return isValid;
  };

  const handleContinue = () => {
    if (validateAll()) {
      onNext();
    }
  };

  return (
    <div className="rs-container">
      <div className="rs-card">
        <div className="rs-header">
          <h2 className="rs-title">Now let's review your job settings</h2>
          <p className="rs-subtitle">Make edits or continue as is.</p>
        </div>

        <div className="rs-list">
          {FIELDS.map(({ key, label, placeholder, type }) => (
            <div className="rs-row" key={key}>
              <div className="rs-row-main">
                <span className="rs-row-label">{label}</span>

                {editingField === key ? (
                  type === "select" ? (
                    <select
                      className="rs-inline-select"
                      value={jobData[key] || ""}
                      onChange={(e) => handleFieldChange(key, e.target.value)}
                      onBlur={stopEditing}
                      autoFocus
                    >
                      <option value="">Select type</option>
                      {EMPLOYMENT_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      className="rs-inline-input"
                      value={jobData[key] || ""}
                      placeholder={placeholder}
                      onChange={(e) => handleFieldChange(key, e.target.value)}
                      onBlur={stopEditing}
                      onKeyDown={handleKeyDown}
                      autoFocus
                    />
                  )
                ) : (
                  <span
                    className={`rs-row-value ${
                      !jobData[key] ? "rs-row-value-empty" : ""
                    }`}
                  >
                    {jobData[key] || `Add ${label.toLowerCase()}`}
                  </span>
                )}

                {errors[key] && (
                  <span className="rs-error" role="alert">
                    {errors[key]}
                  </span>
                )}
              </div>

              <button
                type="button"
                className="rs-edit-icon"
                onClick={() => startEditing(key)}
                aria-label={`Edit ${label}`}
              >
                &#9998;
              </button>
            </div>
          ))}
        </div>

        <div className="rs-actions">
          <button type="button" className="rs-btn-secondary" onClick={onBack}>
            Back
          </button>

          <button
            type="button"
            className="rs-btn-primary"
            onClick={handleContinue}
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
}