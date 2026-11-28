// src/pages/HireWithAI/HireWithAI.jsx

import { useState } from "react";
import WelcomeStep from "./components/WelcomeStep";
import JobDescriptionStep from "./components/JobDescriptionStep";
import ReviewSettingsStep from "./components/ReviewSettingsStep";
import PreviewStep from "./components/PreviewStep";
import "./HireWithAI.css";

const TOTAL_STEPS = 4;

const STEP_LABELS = ["Welcome", "AI draft", "Review settings", "Preview"];

const INITIAL_JOB_DATA = {
  job_title: "",
  employment_type: "",
  experience: "",
  location: "",
  salary_range: "",
  job_description: "",
  company_description: "",
};

export default function HireWithAI() {
  const [step, setStep] = useState(1);
  console.log("HireWithAI mounted, step =", step);
  const [jobData, setJobData] = useState(INITIAL_JOB_DATA);

  const goToStep = (targetStep) => {
    if (targetStep >= 1 && targetStep <= TOTAL_STEPS) {
      setStep(targetStep);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleNext = () => goToStep(step + 1);
  const handleBack = () => goToStep(step - 1);

  const handlePublishSuccess = () => {
    // Hook for post-publish behavior (e.g. redirect, toast, refetch job list)
  };

  return (
    <div className="hwa-shell">
      {step > 1 && (
        <div
          className="hwa-stepper"
          role="navigation"
          aria-label="Job posting steps"
        >
          {STEP_LABELS.slice(1).map((label, index) => {
            const stepNumber = index + 2;
            const isActive = step >= stepNumber;
            const isLast = index === STEP_LABELS.length - 2;

            return (
              <div className="hwa-stepper-item-wrap" key={label}>
                <div
                  className={`hwa-stepper-circle ${
                    isActive ? "hwa-stepper-circle-active" : ""
                  }`}
                >
                  {step > stepNumber ? (
                    <span aria-hidden="true">&#10003;</span>
                  ) : (
                    index + 1
                  )}
                </div>

                {!isLast && (
                  <div
                    className={`hwa-stepper-line ${
                      step > stepNumber ? "hwa-stepper-line-active" : ""
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>
      )}

      <div className="hwa-content">
        {step === 1 && (
          <WelcomeStep
            jobData={jobData}
            setJobData={setJobData}
            onNext={handleNext}
          />
        )}

        {step === 2 && (
          <JobDescriptionStep
            jobData={jobData}
            setJobData={setJobData}
            onNext={handleNext}
            onBack={handleBack}
          />
        )}

        {step === 3 && (
          <ReviewSettingsStep
            jobData={jobData}
            setJobData={setJobData}
            onNext={handleNext}
            onBack={handleBack}
          />
        )}

        {step === 4 && (
          <PreviewStep
            jobData={jobData}
            onBack={handleBack}
            onEditStep={goToStep}
            onPublishSuccess={handlePublishSuccess}
          />
        )}
      </div>
    </div>
  );
}