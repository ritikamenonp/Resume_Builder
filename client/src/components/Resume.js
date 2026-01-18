import React, { useRef, useState } from "react";
import ErrorPage from "./ErrorPage";
import ResumeScore from "./ResumeScore";
import { useReactToPrint } from "react-to-print";

const Resume = ({ result }) => {
  const componentRef = useRef();
  
  // Template selection state
  const [template, setTemplate] = useState("classic");
  
  // Edit mode state
  const [isEditing, setIsEditing] = useState(false);
  
  // Editable content states - initialize with result data
  const [editedObjective, setEditedObjective] = useState(result?.objective || "");
  const [editedKeypoints, setEditedKeypoints] = useState(result?.keypoints || "");
  const [editedAchievements, setEditedAchievements] = useState(result?.achievements || "");

  // Print handler with proper settings for FULL A4 page
  const handlePrint = useReactToPrint({
    content: () => componentRef.current,
    documentTitle: `${result?.fullName || "Resume"}_Resume`,
    pageStyle: `
      @page {
        size: A4;
        margin: 0;
      }
      @media print {
        html, body {
          width: 210mm;
          height: 297mm;
          margin: 0 !important;
          padding: 0 !important;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
        .resume-container {
          width: 210mm !important;
          min-height: 297mm !important;
          height: 297mm !important;
          margin: 0 !important;
          padding: 0 !important;
          page-break-after: avoid !important;
          page-break-inside: avoid !important;
        }
      }
    `,
    onAfterPrint: () => alert("Print Successful!"),
  });

  // Download as PDF using print dialog
  const handleDownloadPDF = () => {
    alert("Tip: In the print dialog, select 'Save as PDF' as the destination to download your resume!");
    handlePrint();
  };

  // Check for empty result
  if (!result || Object.keys(result).length === 0) {
    return <ErrorPage />;
  }

  const isFresher = result.isFresher || !result.workHistory || result.workHistory.length === 0;

  // Template styles configuration
  const templateStyles = {
    classic: {
      headerBg: "#2c3e50",
      headerColor: "#fff",
      accentColor: "#5d3891",
      bodyBorder: "#e0e0ea"
    },
    modern: {
      headerBg: "#1a237e",
      headerColor: "#fff",
      accentColor: "#3498db",
      bodyBorder: "#3498db"
    },
    minimal: {
      headerBg: "#37474f",
      headerColor: "#fff",
      accentColor: "#28a745",
      bodyBorder: "#28a745"
    },
    professional: {
      headerBg: "#b71c1c",
      headerColor: "#fff",
      accentColor: "#e94560",
      bodyBorder: "#e94560"
    }
  };

  const currentStyle = templateStyles[template];

  // Use edited content or original
  const displayObjective = editedObjective || result.objective;
  const displayKeypoints = editedKeypoints || result.keypoints;
  const displayAchievements = editedAchievements || result.achievements;

  // Format address
  const formatAddress = () => {
    const parts = [];
    if (result.city) parts.push(result.city);
    if (result.state) parts.push(result.state);
    return parts.join(", ");
  };

  // Format education year range
  const formatEducationYear = (edu) => {
    const fromYear = edu.fromYear || "";
    const toYear = edu.toYear || "Present";
    if (fromYear) {
      return `${fromYear} - ${toYear}`;
    }
    return edu.year || "";
  };

  // Limit achievements to 2-3 items
  const limitAchievements = (achievementsText) => {
    if (!achievementsText) return "";
    const lines = achievementsText.split("\n").filter(line => line.trim().startsWith("•"));
    return lines.slice(0, 3).join("\n");
  };

  // Format skills for display
  const formatSkills = (skillsText) => {
    if (!skillsText) return "";
    // Remove the AI badge line if present
    return skillsText.replace(/\[Skills analyzed.*?\]\n\n/g, "");
  };

  return (
    <div className="resume-page">
      {/* Resume Score Component */}
      <ResumeScore result={result} />

      {/* Template Selector */}
      <div className="template-selector">
        <h3>🎨 Choose Template:</h3>
        <div className="template-buttons">
          <button 
            onClick={() => setTemplate("classic")}
            className={template === "classic" ? "active" : ""}
          >
            Classic
          </button>
          <button 
            onClick={() => setTemplate("modern")}
            className={template === "modern" ? "active" : ""}
          >
            Modern
          </button>
          <button 
            onClick={() => setTemplate("minimal")}
            className={template === "minimal" ? "active" : ""}
          >
            Minimal
          </button>
          <button 
            onClick={() => setTemplate("professional")}
            className={template === "professional" ? "active" : ""}
          >
            Professional
          </button>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="resume-controls">
        <button onClick={() => setIsEditing(!isEditing)} className="edit-btn">
          {isEditing ? "✓ Done Editing" : "✏️ Edit Content"}
        </button>
        <button onClick={handlePrint} className="print-btn">🖨️ Print</button>
        <button onClick={handleDownloadPDF} className="download-btn">📄 Save as PDF</button>
      </div>

      {/* Edit Panel - Shows when editing */}
      {isEditing && (
        <div className="edit-panel">
          <h3>✏️ Edit Your Resume Content</h3>
          <p className="edit-hint">Customize the AI-analyzed content below:</p>
          
          <div className="edit-section">
            <label>Profile Summary:</label>
            <textarea
              value={editedObjective}
              onChange={(e) => setEditedObjective(e.target.value)}
              rows={4}
              placeholder="Enter your profile summary..."
            />
          </div>

          <div className="edit-section">
            <label>Skills & Competencies:</label>
            <textarea
              value={editedKeypoints}
              onChange={(e) => setEditedKeypoints(e.target.value)}
              rows={6}
              placeholder="Enter your skills..."
            />
          </div>

          <div className="edit-section">
            <label>Key Achievements (2-3 items):</label>
            <textarea
              value={editedAchievements}
              onChange={(e) => setEditedAchievements(e.target.value)}
              rows={4}
              placeholder="• Achievement 1&#10;• Achievement 2&#10;• Achievement 3"
            />
          </div>
        </div>
      )}

      {/* Resume Container - FULL A4 PAGE */}
      <main className="resume-container" ref={componentRef}>
        {/* HEADER */}
        <header 
          className="header resume-header" 
          style={{ 
            backgroundColor: currentStyle.headerBg, 
            color: currentStyle.headerColor 
          }}
        >
          <div className="header-info">
            <h1 className="resume-name">{result.fullName}</h1>

            {/* Contact Information - Address before email */}
            <div className="contact-info compact-contact">
              {formatAddress() && <span>📍 {formatAddress()}</span>}
              {result.email && <span>📧 {result.email}</span>}
              {result.phone && <span>📱 {result.phone}</span>}
              {result.linkedin && <span>🔗 {result.linkedin}</span>}
            </div>
          </div>

          {/* Photo only if provided */}
          {result.image_url && (
            <div className="header-image">
              <img
                src={result.image_url}
                alt={result.fullName}
                className="resumeImage"
              />
            </div>
          )}
        </header>

        {/* BODY - Full A4 page */}
        <div 
          className="resumeBody compact-body"
          style={{ borderColor: currentStyle.bodyBorder }}
        >
          {/* Profile Summary */}
          <section className="resume-section">
            <h2 className="resumeBodyTitle" style={{ color: currentStyle.accentColor }}>
              PERSONAL PROFILE
            </h2>
            <p className="resumeBodyContent compact-text">
              {displayObjective}
            </p>
          </section>

          {/* Skills Section - Added back */}
          <section className="resume-section">
            <h2 className="resumeBodyTitle" style={{ color: currentStyle.accentColor }}>
              SKILLS
            </h2>
            <div className="resumeBodyContent compact-text skills-section">
              {formatSkills(displayKeypoints).split("\n").map((line, index) => (
                <p key={index}>{line}</p>
              ))}
            </div>
          </section>

          {/* Projects */}
          <section className="resume-section">
            <h2 className="resumeBodyTitle" style={{ color: currentStyle.accentColor }}>
              PROJECT
            </h2>
            <div className="resumeBodyContent compact-text">
              <p><strong>{result.projectTitle}</strong></p>
              <p>{result.projectDescription}</p>
              <p><em>Technologies: {result.currentTechnologies}</em></p>
            </div>
          </section>

          {/* Work History (if not fresher) - with description */}
          {!isFresher && result.workHistory && result.workHistory.length > 0 && (
            <section className="resume-section">
              <h2 className="resumeBodyTitle" style={{ color: currentStyle.accentColor }}>
                WORK EXPERIENCE
              </h2>
              {result.workHistory.map((work, index) => (
                <div className="resumeBodyContent compact-text" key={index}>
                  <p><strong>{work.position}</strong> at {work.name}</p>
                  {work.description && <p className="work-description">{work.description}</p>}
                </div>
              ))}
            </section>
          )}

          {/* Key Achievements - Only 2-3 items */}
          {displayAchievements && (
            <section className="resume-section">
              <h2 className="resumeBodyTitle" style={{ color: currentStyle.accentColor }}>
                ACHIEVEMENTS
              </h2>
              <div className="resumeBodyContent compact-text achievements-list">
                {limitAchievements(displayAchievements).split("\n").map((line, index) => (
                  <p key={index}>{line}</p>
                ))}
              </div>
            </section>
          )}

          {/* Education - Institution first, degree below, year range */}
          <section className="resume-section">
            <h2 className="resumeBodyTitle" style={{ color: currentStyle.accentColor }}>
              EDUCATION
            </h2>
            {result.education && result.education.length > 0 ? (
              result.education.map((edu, index) => (
                <div className="resumeBodyContent compact-text education-item" key={index}>
                  <p><strong>{edu.institution}</strong></p>
                  <p>{edu.course} ({formatEducationYear(edu)})</p>
                </div>
              ))
            ) : (
              <p className="resumeBodyContent">Education details not provided</p>
            )}
          </section>
        </div>
      </main>

      {/* Tips Section */}
      <div className="resume-tips">
        <h4>💡 Quick Tips:</h4>
        <ul>
          <li>Click <strong>"Save as PDF"</strong> and select "Save as PDF" in print dialog</li>
          <li>Use <strong>"Edit Content"</strong> to customize the generated text</li>
        </ul>
      </div>
    </div>
  );
};

export default Resume;
