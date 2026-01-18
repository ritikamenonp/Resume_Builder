import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Loading from "./Loading";
import axios from "axios";

const Home = ({ setResult }) => {
  // Load saved data from localStorage
  const loadSavedData = () => {
    const saved = localStorage.getItem("resumeFormData");
    if (saved) {
      return JSON.parse(saved);
    }
    return null;
  };

  const savedData = loadSavedData();

  // Form states with localStorage restore
  const [fullName, setFullName] = useState(savedData?.fullName || "");
  const [city, setCity] = useState(savedData?.city || "");
  const [state, setState] = useState(savedData?.state || "");
  const [email, setEmail] = useState(savedData?.email || "");
  const [phone, setPhone] = useState(savedData?.phone || "");
  const [linkedin, setLinkedin] = useState(savedData?.linkedin || "");
  const [projectTitle, setProjectTitle] = useState(savedData?.projectTitle || "");
  const [projectDescription, setProjectDescription] = useState(savedData?.projectDescription || "");
  const [currentTechnologies, setCurrentTechnologies] = useState(savedData?.currentTechnologies || "");
  const [currentLength, setCurrentLength] = useState(savedData?.currentLength || "");
  const [headshot, setHeadshot] = useState(null);
  const [companyInfo, setCompanyInfo] = useState(savedData?.companyInfo || [{ name: "", position: "", description: "" }]);
  const [education, setEducation] = useState(savedData?.education || [{ course: "", fromYear: "", toYear: "", institution: "" }]);
  const [loading, setLoading] = useState(false);
  const [isFresher, setIsFresher] = useState(savedData?.isFresher || false);

  // Validation errors state
  const [errors, setErrors] = useState({});

  const navigate = useNavigate();

  // Auto-save to localStorage whenever form data changes
  useEffect(() => {
    const formData = {
      fullName,
      city,
      state,
      email,
      phone,
      linkedin,
      projectTitle,
      projectDescription,
      currentTechnologies,
      currentLength,
      companyInfo,
      education,
      isFresher
    };
    localStorage.setItem("resumeFormData", JSON.stringify(formData));
  }, [fullName, city, state, email, phone, linkedin, projectTitle, projectDescription, 
      currentTechnologies, currentLength, companyInfo, education, isFresher]);

  // Clear saved data
  const clearSavedData = () => {
    localStorage.removeItem("resumeFormData");
  };

  // Validation functions
  const validateEmail = (emailValue) => {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailValue) return "Email is required";
    if (!emailPattern.test(emailValue)) return "Please enter a valid email";
    return "";
  };

  const validatePhone = (phoneValue) => {
    const phonePattern = /^[+]?[\d\s-]{10,}$/;
    if (!phoneValue) return "Phone number is required";
    if (!phonePattern.test(phoneValue)) return "Please enter a valid phone number";
    return "";
  };

  // Handle input change with validation
  const handleEmailChange = (e) => {
    const value = e.target.value;
    setEmail(value);
    const error = validateEmail(value);
    setErrors(prev => ({ ...prev, email: error }));
  };

  const handlePhoneChange = (e) => {
    const value = e.target.value;
    setPhone(value);
    const error = validatePhone(value);
    setErrors(prev => ({ ...prev, phone: error }));
  };

  // Company handlers
  const handleAddCompany = () =>
    setCompanyInfo([...companyInfo, { name: "", position: "", description: "" }]);

  const handleRemoveCompany = (index) => {
    const list = [...companyInfo];
    list.splice(index, 1);
    setCompanyInfo(list);
  };

  const handleUpdateCompany = (e, index) => {
    const { name, value } = e.target;
    const list = [...companyInfo];
    list[index][name] = value;
    setCompanyInfo(list);
  };

  // Education handlers
  const handleAddEducation = () =>
    setEducation([...education, { course: "", fromYear: "", toYear: "", institution: "" }]);

  const handleRemoveEducation = (index) => {
    const list = [...education];
    list.splice(index, 1);
    setEducation(list);
  };

  const handleUpdateEducation = (e, index) => {
    const { name, value } = e.target;
    const list = [...education];
    list[index][name] = value;
    setEducation(list);
  };

  // Clear form handler
  const handleClearForm = () => {
    if (window.confirm("Are you sure you want to clear all data?")) {
      clearSavedData();
      setFullName("");
      setCity("");
      setState("");
      setEmail("");
      setPhone("");
      setLinkedin("");
      setProjectTitle("");
      setProjectDescription("");
      setCurrentTechnologies("");
      setCurrentLength("");
      setCompanyInfo([{ name: "", position: "", description: "" }]);
      setEducation([{ course: "", fromYear: "", toYear: "", institution: "" }]);
      setIsFresher(false);
      setErrors({});
    }
  };

  // Form submit handler
  const handleFormSubmit = (e) => {
    e.preventDefault();

    // Validate before submit
    const emailError = validateEmail(email);
    const phoneError = validatePhone(phone);
    
    if (emailError || phoneError) {
      setErrors({ email: emailError, phone: phoneError });
      alert("Please fix the errors before submitting.");
      return;
    }

    const formData = new FormData();

    if (headshot) {
      formData.append("headshotImage", headshot);
    }

    formData.append("fullName", fullName);
    formData.append("city", city);
    formData.append("state", state);
    formData.append("email", email);
    formData.append("phone", phone);
    formData.append("linkedin", linkedin);
    formData.append("projectTitle", projectTitle);
    formData.append("projectDescription", projectDescription);
    formData.append("currentTechnologies", currentTechnologies);
    formData.append("currentLength", currentLength);
    formData.append("education", JSON.stringify(education));

    if (!isFresher) {
      const filteredCompanyInfo = companyInfo.filter(
        (company) => company.name.trim() !== "" || company.position.trim() !== ""
      );
      formData.append("workHistory", JSON.stringify(filteredCompanyInfo));
    } else {
      formData.append("workHistory", JSON.stringify([]));
    }

    setLoading(true);

    axios
      .post("http://localhost:5000/resume/create", formData)
      .then((res) => {
        if (res.data.message) {
          clearSavedData();
          setResult(res.data.data);
          navigate("/resume");
        }
      })
      .catch((err) => {
        console.error(err);
        alert("Error generating resume. Check backend logs.");
        setLoading(false);
      });
  };

  if (loading) {
    return <Loading />;
  }

  return (
    <div className="app">
      <h1>AI Resume Builder</h1>
      <p>Generate a professional resume within seconds using AI</p>

      {/* Saved data notice */}
      {savedData && (
        <div className="saved-data-notice">
          <p>📝 Your previous progress has been restored!</p>
          <button type="button" onClick={handleClearForm} className="clear-btn">
            Clear All
          </button>
        </div>
      )}

      <form onSubmit={handleFormSubmit} method="POST" encType="multipart/form-data">
        
        {/* Full Name */}
        <label htmlFor="fullName">Enter your full name</label>
        <input
          type="text"
          required
          name="fullName"
          id="fullName"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Your full name"
        />

        {/* Contact Information Section */}
        <h3>Contact Information</h3>
        <div className="nestedContainer">
          <div className="companies">
            <label htmlFor="city">City *</label>
            <input
              type="text"
              required
              name="city"
              id="city"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Chennai"
            />
          </div>
          <div className="companies">
            <label htmlFor="state">State *</label>
            <input
              type="text"
              required
              name="state"
              id="state"
              value={state}
              onChange={(e) => setState(e.target.value)}
              placeholder="Tamil Nadu"
            />
          </div>
          <div className="companies">
            <label htmlFor="email">Email Address *</label>
            <input
              type="email"
              required
              name="email"
              id="email"
              value={email}
              onChange={handleEmailChange}
              placeholder="your.email@example.com"
              className={errors.email ? "input-error" : ""}
            />
            {errors.email && <span className="error-text">{errors.email}</span>}
          </div>
        </div>
        <div className="nestedContainer">
          <div className="companies">
            <label htmlFor="phone">Phone Number *</label>
            <input
              type="tel"
              required
              name="phone"
              id="phone"
              value={phone}
              onChange={handlePhoneChange}
              placeholder="+91 xxxxxxxxxx"
              className={errors.phone ? "input-error" : ""}
            />
            {errors.phone && <span className="error-text">{errors.phone}</span>}
          </div>
          <div className="companies">
            <label htmlFor="linkedin">LinkedIn Profile (optional)</label>
            <input
              type="text"
              name="linkedin"
              id="linkedin"
              value={linkedin}
              onChange={(e) => setLinkedin(e.target.value)}
              placeholder="linkedin.com/in/yourprofile"
            />
          </div>
        </div>

        {/* Years of Experience */}
        <label htmlFor="currentLength">Years of Experience</label>
        <input
          type="number"
          name="currentLength"
          id="currentLength"
          value={currentLength}
          onChange={(e) => setCurrentLength(e.target.value)}
          required
          min="0"
          placeholder="0"
        />

        {/* Project Info */}
        <h3>Project Information</h3>
        <div className="nestedContainer project-section">
          <div className="full-width">
            <label htmlFor="projectTitle">Project Title</label>
            <input
              type="text"
              required
              name="projectTitle"
              value={projectTitle}
              onChange={(e) => setProjectTitle(e.target.value)}
              placeholder="Your Project"
            />
          </div>
          <div className="full-width">
            <label htmlFor="projectDescription">Project Description</label>
            <textarea
              required
              name="projectDescription"
              value={projectDescription}
              onChange={(e) => setProjectDescription(e.target.value)}
              placeholder="Type here..."
              rows={3}
            />
          </div>
          <div className="full-width">
            <label htmlFor="currentTechnologies">Technologies Used (comma separated)</label>
            <input
              type="text"
              required
              name="currentTechnologies"
              value={currentTechnologies}
              onChange={(e) => setCurrentTechnologies(e.target.value)}
              placeholder="React, Node.js, MongoDB, Express"
            />
          </div>
        </div>

        {/* Headshot Upload - Optional */}
        <label htmlFor="headshotImage">Upload your professional photo (optional)</label>
        <input
          type="file"
          name="headshotImage"
          id="headshotImage"
          accept="image/png,image/jpeg"
          onChange={(e) => setHeadshot(e.target.files[0])}
        />

        {/* Fresher Toggle */}
        <div className="fresher-toggle">
          <label>
            <input
              type="checkbox"
              checked={isFresher}
              onChange={() => setIsFresher(!isFresher)}
            />{" "}
            I'm a fresher (no previous work experience)
          </label>
        </div>

        {/* Work History */}
        {!isFresher && (
          <>
            <h3>Work Experience</h3>
            {companyInfo.map((company, index) => (
              <div className="nestedContainer work-experience-container" key={index}>
                <div className="companies">
                  <label>Company Name</label>
                  <input
                    type="text"
                    name="name"
                    value={company.name}
                    onChange={(e) => handleUpdateCompany(e, index)}
                    placeholder="Tech Company Inc."
                  />
                </div>
                <div className="companies">
                  <label>Position Held</label>
                  <input
                    type="text"
                    name="position"
                    value={company.position}
                    onChange={(e) => handleUpdateCompany(e, index)}
                    placeholder="Software Developer"
                  />
                </div>
                <div className="full-width">
                  <label>Work Description (Describe your responsibilities)</label>
                  <textarea
                    name="description"
                    value={company.description || ""}
                    onChange={(e) => handleUpdateCompany(e, index)}
                    placeholder="Type here..."
                    rows={3}
                  />
                </div>
                <div className="btn__group">
                  {companyInfo.length - 1 === index && companyInfo.length < 4 && (
                    <button type="button" id="addBtn" onClick={handleAddCompany}>Add</button>
                  )}
                  {companyInfo.length > 1 && (
                    <button type="button" id="deleteBtn" onClick={() => handleRemoveCompany(index)}>Del</button>
                  )}
                </div>
              </div>
            ))}
          </>
        )}

        {/* Education Section */}
        <h3>Education Background</h3>
        {education.map((edu, index) => (
          <div className="nestedContainer" key={index}>
            <div className="companies">
              <label>Institution Name</label>
              <input
                type="text"
                name="institution"
                value={edu.institution}
                onChange={(e) => handleUpdateEducation(e, index)}
                required
                placeholder="ABC University"
              />
            </div>
            <div className="companies">
              <label>Course / Degree</label>
              <input
                type="text"
                name="course"
                value={edu.course}
                onChange={(e) => handleUpdateEducation(e, index)}
                required
                placeholder="B.Tech Computer Science"
              />
            </div>
            <div className="companies">
              <label>From Year</label>
              <input
                type="text"
                name="fromYear"
                value={edu.fromYear}
                onChange={(e) => handleUpdateEducation(e, index)}
                required
                placeholder="2020"
              />
            </div>
            <div className="companies">
              <label>To Year (leave empty for Present)</label>
              <input
                type="text"
                name="toYear"
                value={edu.toYear}
                onChange={(e) => handleUpdateEducation(e, index)}
                placeholder="2024 or leave empty"
              />
            </div>
            <div className="btn__group">
              {education.length - 1 === index && education.length < 4 && (
                <button type="button" id="addBtn" onClick={handleAddEducation}>Add</button>
              )}
              {education.length > 1 && (
                <button type="button" id="deleteBtn" onClick={() => handleRemoveEducation(index)}>Del</button>
              )}
            </div>
          </div>
        ))}

        {/* Submit Button */}
        <button type="submit" className="submit-btn">CREATE RESUME</button>
      </form>
    </div>
  );
};

export default Home;
