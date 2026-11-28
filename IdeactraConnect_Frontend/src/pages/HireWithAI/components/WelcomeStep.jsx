// src/pages/HireWithAI/components/WelcomeStep.jsx

import { useEffect, useRef, useState } from "react";
import { useAuth } from "../../../context/AuthContext";

const ROTATING_MESSAGES = [
  "86% of employers find a qualified candidate within 24 hours.",
  "AI helps reduce hiring time by nearly 60%.",
  "Companies using AI screening receive better matched applicants.",
  "Create a professional job post in under a minute.",
];

const ROLE_OPTIONS = [
  "Software Engineer",
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "UI/UX Designer",
  "Graphic Designer",
  "Product Manager",
  "HR Executive",
  "HR Manager",
  "Data Analyst",
  "Data Scientist",
  "Machine Learning Engineer",
  "AI Engineer",
  "Business Analyst",
  "DevOps Engineer",
  "Cloud Engineer",
  "QA Engineer",
  "Marketing Manager",
  "Sales Executive",
];

const GENERIC_COMPANY_DRAFT =
  "We are a growing company focused on building great products and a strong team culture. We value collaboration, ownership, and continuous learning.";

export default function WelcomeStep({ jobData, setJobData, onNext }) {
  const [messageIndex, setMessageIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState(jobData.job_title || "");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const comboboxRef = useRef(null);

  const { user } = useAuth();

  const firstName =
    user?.full_name?.split(" ")[0] || user?.name?.split(" ")[0] || "there";

  useEffect(() => {
    if (!jobData.company_description) {
      setJobData((prev) => ({
        ...prev,
        company_description: GENERIC_COMPANY_DRAFT,
      }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const rotationTimer = setInterval(() => {
      setIsVisible(false);

      const fadeTimeout = setTimeout(() => {
        setMessageIndex((prev) => (prev + 1) % ROTATING_MESSAGES.length);
        setIsVisible(true);
      }, 400);

      return () => clearTimeout(fadeTimeout);
    }, 5000);

    return () => clearInterval(rotationTimer);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (comboboxRef.current && !comboboxRef.current.contains(e.target)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredRoles = ROLE_OPTIONS.filter((role) =>
    role.toLowerCase().includes(query.toLowerCase())
  );

  const handleQueryChange = (e) => {
    setQuery(e.target.value);
    setIsDropdownOpen(true);

    if (jobData.job_title) {
      setJobData((prev) => ({ ...prev, job_title: "" }));
    }
  };

  const handleSelectRole = (role) => {
    setJobData((prev) => ({ ...prev, job_title: role }));
    setQuery(role);
    setIsDropdownOpen(false);
    setError("");
  };

  const handleCompanyDescriptionChange = (e) => {
    setJobData((prev) => ({
      ...prev,
      company_description: e.target.value,
    }));
  };

  const handleContinue = () => {
    if (!jobData.job_title || jobData.job_title.trim().length === 0) {
      setError("Please select a role to continue.");
      return;
    }

    setError("");
    onNext();
  };

  return (
    <div className="ws-container">
      <div className="ws-hero">
        <p className="ws-greeting">
          Hi, <span className="ws-name-glow">{firstName}</span>
        </p>

        <h1 className="ws-heading">Find your next great hire</h1>

        <div className="ws-rotator" aria-live="polite">
          <p
            className={`ws-rotator-text ${
              isVisible ? "ws-rotator-visible" : "ws-rotator-hidden"
            }`}
          >
            {ROTATING_MESSAGES[messageIndex]}
          </p>
        </div>
      </div>

      <div className="ws-card">
        <h3 className="ws-card-title">What role are you hiring for?</h3>

        <label className="ws-label" htmlFor="ws-role-input">
          Job title <span className="ws-required">*</span>
        </label>

        <div className="ws-combobox" ref={comboboxRef}>
          <input
            id="ws-role-input"
            type="text"
            className={`ws-combobox-input ${error ? "ws-select-error" : ""}`}
            placeholder="Search job titles"
            value={query}
            onChange={handleQueryChange}
            onFocus={() => setIsDropdownOpen(true)}
            autoComplete="off"
            aria-invalid={Boolean(error)}
            aria-describedby="ws-role-error"
          />

          {isDropdownOpen && filteredRoles.length > 0 && (
            <ul className="ws-combobox-list" role="listbox">
              {filteredRoles.map((role) => (
                <li key={role}>
                  <button
                    type="button"
                    className="ws-combobox-option"
                    onClick={() => handleSelectRole(role)}
                  >
                    {role}
                  </button>
                </li>
              ))}
            </ul>
          )}

          {isDropdownOpen && filteredRoles.length === 0 && (
            <div className="ws-combobox-empty">No matching roles</div>
          )}
        </div>

        {error && (
          <span id="ws-role-error" className="ws-error" role="alert">
            {error}
          </span>
        )}

        <div className="ws-company-field">
          <label className="ws-label" htmlFor="ws-company-description">
            About your company
          </label>

          <textarea
            id="ws-company-description"
            rows={3}
            className="ws-company-textarea"
            value={jobData.company_description || ""}
            onChange={handleCompanyDescriptionChange}
          />
        </div>

        <button
          type="button"
          className="ws-btn-primary"
          onClick={handleContinue}
          disabled={!jobData.job_title}
        >
          Continue
        </button>
      </div>
    </div>
  );
}