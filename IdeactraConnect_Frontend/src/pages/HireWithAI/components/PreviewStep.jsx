// src/pages/HireWithAI/components/PreviewStep.jsx

import { useState } from "react";
import api from "../../../services/api";

export default function PreviewStep({
  jobData,
  onBack,
  onEditStep,
  onPublishSuccess,
}) {
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishError, setPublishError] = useState("");
  const [isPublished, setIsPublished] = useState(false);

  const createMarkup = (html) => ({
    __html: html,
  });

  const handlePublish = async () => {
    setIsPublishing(true);
    setPublishError("");

    try {
      // Optional AI Analysis
      try {
        await api.post("/hire-with-ai/analyze", jobData);
      } catch (e) {
        console.log("AI analysis skipped");
      }

      // Save directly to Jobs
      await api.post("/jobs", {
        title: jobData.job_title,
        company_name: jobData.company_name || "Your Company",
        location: jobData.location || "",
        job_type: jobData.employment_type || "Full-time",
        description: jobData.job_description,
        requirements: jobData.candidate_profile || "",
        salary_range: jobData.salary_range || "",
        apply_url: null,
      });

      setIsPublished(true);

      if (typeof onPublishSuccess === "function") {
        onPublishSuccess();
      }
    } catch (err) {
      console.error(err);

      setPublishError("Couldn't publish the job. Please try again.");
    } finally {
      setIsPublishing(false);
    }
  };

  if (isPublished) {
    return (
      <div className="prev-container">
        <div className="prev-card prev-success-card">
          <div className="prev-success-icon">&#10003;</div>

          <h2 className="prev-success-title">
            Job Published Successfully
          </h2>

          <p className="prev-success-text">
            Your job has been added to the Jobs section and is now available
            for candidates to discover.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="prev-container">
      <div className="prev-card">
        <div className="prev-top">
          <div>
            <h1 className="prev-job-title">{jobData.job_title}</h1>

            <p className="prev-job-meta">
              {jobData.location} &bull; {jobData.employment_type}
            </p>
          </div>

          <button
            className="prev-edit-btn"
            onClick={() => onEditStep(3)}
          >
            Edit settings
          </button>
        </div>

        <section className="prev-section">
          <div className="prev-section-header">
            <h3 className="prev-section-title">Job description</h3>

            <button
              className="prev-edit-link"
              onClick={() => onEditStep(2)}
            >
              Edit
            </button>
          </div>

          <div
            className="prev-description-content"
            dangerouslySetInnerHTML={createMarkup(
              jobData.job_description || "<p>No description provided.</p>"
            )}
          />
        </section>

        <section className="prev-section">
          <div className="prev-section-header">
            <h3 className="prev-section-title">Job settings</h3>

            <button
              className="prev-edit-link"
              onClick={() => onEditStep(3)}
            >
              Edit
            </button>
          </div>

          <table className="prev-table">
            <tbody>
              <tr>
                <td className="prev-table-label">Experience</td>
                <td className="prev-table-value">
                  {jobData.experience}
                </td>
              </tr>

              <tr>
                <td className="prev-table-label">Employment type</td>
                <td className="prev-table-value">
                  {jobData.employment_type}
                </td>
              </tr>

              <tr>
                <td className="prev-table-label">Location</td>
                <td className="prev-table-value">
                  {jobData.location}
                </td>
              </tr>

              <tr>
                <td className="prev-table-label">Salary</td>
                <td className="prev-table-value">
                  {jobData.salary_range}
                </td>
              </tr>
            </tbody>
          </table>
        </section>

        {publishError && (
          <p className="prev-error" role="alert">
            {publishError}
          </p>
        )}

        <div className="prev-actions">
          <button
            className="prev-btn-secondary"
            onClick={onBack}
          >
            Back
          </button>

          <button
            className="prev-btn-primary"
            onClick={handlePublish}
            disabled={isPublishing}
          >
            {isPublishing ? "Publishing..." : "Publish job"}
          </button>
        </div>
      </div>
    </div>
  );
}