import React, { useState, useEffect } from "react";

const Loading = () => {
  const [step, setStep] = useState(0);
  
  // Progress steps to show users what's happening
  const steps = [
    "Analyzing your profile...",
    "Generating professional summary...",
    "Creating skill highlights...",
    "Writing job descriptions...",
    "Finalizing your resume..."
  ];

  // Tips to show while loading
  const tips = [
    "💡 Tip: Tailor your resume for each job application",
    "💡 Tip: Use action verbs like 'developed', 'implemented', 'designed'",
    "💡 Tip: Quantify your achievements when possible",
    "💡 Tip: Keep your resume to 1-2 pages maximum",
    "💡 Tip: Proofread carefully before sending"
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setStep((prevStep) => {
        if (prevStep < steps.length - 1) {
          return prevStep + 1;
        }
        return prevStep;
      });
    }, 2500);

    return () => clearInterval(timer);
  }, [steps.length]);

  return (
    <div className="app">
      <div className="loading-container">
        {/* Spinner Animation */}
        <div className="spinner"></div>
        
        {/* Main Heading */}
        <h2>Creating Your Resume</h2>
        
        {/* Current Step */}
        <p className="loading-step">{steps[step]}</p>
        
        {/* Progress Bar */}
        <div className="progress-bar">
          <div 
            className="progress-fill" 
            style={{ width: `${((step + 1) / steps.length) * 100}%` }}
          ></div>
        </div>
        
        {/* Progress Text */}
        <p className="progress-text">Step {step + 1} of {steps.length}</p>
        
        {/* Tips Section */}
        <div className="loading-tip">
          <p>{tips[step]}</p>
        </div>
      </div>
    </div>
  );
};

export default Loading;
