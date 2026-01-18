import React from "react";

const ResumeScore = ({ result }) => {
  // Calculate resume score based on completeness
  const calculateScore = () => {
    let score = 0;
    let feedback = [];

    // Name check (10 points)
    if (result.fullName && result.fullName.length > 2) {
      score += 10;
    } else {
      feedback.push("Add your full name");
    }

    // Contact info check (15 points)
    if (result.email) {
      score += 5;
    } else {
      feedback.push("Add email address");
    }
    
    if (result.phone) {
      score += 5;
    } else {
      feedback.push("Add phone number");
    }
    
    if (result.linkedin) {
      score += 5;
    } else {
      feedback.push("Consider adding LinkedIn profile");
    }

    // Photo check (10 points)
    if (result.image_url) {
      score += 10;
    } else {
      feedback.push("Add a professional photo");
    }

    // Technologies check (15 points)
    if (result.currentTechnologies) {
      const techCount = result.currentTechnologies.split(",").length;
      if (techCount >= 5) {
        score += 15;
      } else if (techCount >= 3) {
        score += 10;
        feedback.push("Add more technologies (at least 5 recommended)");
      } else {
        score += 5;
        feedback.push("Add more technologies to stand out");
      }
    } else {
      feedback.push("Add your technical skills");
    }

    // Project check (20 points)
    if (result.projectTitle && result.projectDescription) {
      if (result.projectDescription.length > 50) {
        score += 20;
      } else {
        score += 10;
        feedback.push("Add more detail to project description");
      }
    } else {
      feedback.push("Add project details");
    }

    // Education check (15 points)
    if (result.education && result.education.length > 0) {
      score += 15;
    } else {
      feedback.push("Add education details");
    }

    // Work History check (15 points)
    if (result.workHistory && result.workHistory.length > 0) {
      score += 15;
    } else {
      feedback.push("Add internships or work experience if available");
    }

    return { score, feedback };
  };

  const { score, feedback } = calculateScore();
  const percentage = Math.round(score);

  // Get color based on score
  const getScoreColor = () => {
    if (percentage >= 80) return "#28a745";
    if (percentage >= 60) return "#ffc107";
    if (percentage >= 40) return "#fd7e14";
    return "#dc3545";
  };

  // Get label based on score
  const getScoreLabel = () => {
    if (percentage >= 80) return "Excellent";
    if (percentage >= 60) return "Good";
    if (percentage >= 40) return "Fair";
    return "Needs Work";
  };

  return (
    <div className="resume-score">
      <h3>📊 Resume Score</h3>
      
      {/* Score Circle */}
      <div className="score-circle" style={{ borderColor: getScoreColor() }}>
        <span className="score-number" style={{ color: getScoreColor() }}>
          {percentage}%
        </span>
        <span className="score-label">{getScoreLabel()}</span>
      </div>

      {/* Improvement Suggestions */}
      {feedback.length > 0 && (
        <div className="score-feedback">
          <h4>Suggestions to improve:</h4>
          <ul>
            {feedback.map((item, index) => (
              <li key={index}>💡 {item}</li>
            ))}
          </ul>
        </div>
      )}

      {percentage >= 80 && (
        <div className="score-success">
          ✅ Great job! Your resume is looking professional!
        </div>
      )}
    </div>
  );
};

export default ResumeScore;
