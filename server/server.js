require("dotenv").config();
const { HfInference } = require("@huggingface/inference");
const express = require("express");
const multer = require("multer");
const path = require("path");
const cors = require("cors");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 5000;

// ============================================
// HUGGING FACE SETUP - FREE MODELS ONLY
// ============================================

// Initialize Hugging Face with API key
const hf = new HfInference(process.env.HUGGINGFACE_API_KEY);

// FREE Hugging Face Models Used:
// 1. facebook/bart-large-mnli - Zero-shot classification (categorize skills)
// 2. sentence-transformers/all-MiniLM-L6-v2 - Text similarity (backup)
// All models are 100% FREE with no approval required

const AI_CONFIG = {
  // Model for classifying skills into categories
  classificationModel: "facebook/bart-large-mnli",
  
  // Skill categories for classification
  skillCategories: [
    "Frontend Development",
    "Backend Development", 
    "Database",
    "DevOps & Cloud",
    "Mobile Development",
    "Programming Language",
    "Tools & Utilities"
  ],
  
  // Timeout for API calls (10 seconds)
  timeout: 10000
};

// Check if API key is configured
if (!process.env.HUGGINGFACE_API_KEY) {
  console.warn("⚠️  HUGGINGFACE_API_KEY not found in .env file");
  console.warn("⚠️  AI features will use fallback templates");
  console.warn("⚠️  Get free API key at: https://huggingface.co/settings/tokens");
}

// ============================================
// MIDDLEWARE SETUP
// ============================================

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cors());
app.use("/uploads", express.static("uploads"));

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Multer configuration for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads"),
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + "-" + Math.round(Math.random() * 1E9);
    cb(null, uniqueName + path.extname(file.originalname));
  },
});

const upload = multer({ 
  storage, 
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png/;
    const isValid = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    if (isValid) {
      cb(null, true);
    } else {
      cb(new Error("Only JPEG and PNG images allowed"));
    }
  }
});

// Helper: Generate random ID
const generateID = () => Math.random().toString(36).substring(2, 10);

// In-memory database
const database = [];

// ============================================
// AI-POWERED SKILL CLASSIFICATION (FREE MODEL)
// ============================================

/**
 * Classify a single skill using Hugging Face Zero-Shot Classification
 * Model: facebook/bart-large-mnli (FREE)
 * 
 * This takes a skill like "React" and classifies it into categories
 * like "Frontend Development", "Backend Development", etc.
 */
async function classifySkill(skill) {
  try {
    const result = await hf.zeroShotClassification({
      model: AI_CONFIG.classificationModel,
      inputs: skill.trim(),
      parameters: {
        candidate_labels: AI_CONFIG.skillCategories,
        multi_label: false
      }
    });
    
    // Return the top category
    return {
      skill: skill.trim(),
      category: result.labels[0],
      confidence: result.scores[0]
    };
  } catch (error) {
    console.log(`⚠️  Could not classify "${skill}":`, error.message);
    return null;
  }
}

/**
 * Classify all skills and group them by category
 * Uses AI when available, falls back to keyword matching
 */
async function classifyAllSkills(technologiesString) {
  const skills = technologiesString.split(",").map(s => s.trim()).filter(s => s);
  
  console.log("🔍 Analyzing skills:", skills);
  
  // Try AI classification first
  if (process.env.HUGGINGFACE_API_KEY) {
    try {
      console.log("🤖 Using Hugging Face AI for skill classification...");
      
      // Classify each skill (with timeout protection)
      const classificationPromises = skills.map(skill => 
        Promise.race([
          classifySkill(skill),
          new Promise((_, reject) => 
            setTimeout(() => reject(new Error("Timeout")), AI_CONFIG.timeout)
          )
        ]).catch(() => null)
      );
      
      const results = await Promise.all(classificationPromises);
      
      // Group successful classifications by category
      const categorized = {};
      let aiSuccessCount = 0;
      
      results.forEach((result, index) => {
        if (result && result.category) {
          if (!categorized[result.category]) {
            categorized[result.category] = [];
          }
          categorized[result.category].push(result.skill);
          aiSuccessCount++;
        }
      });
      
      // If AI classified at least some skills, use the results
      if (aiSuccessCount > 0) {
        console.log(`✅ AI classified ${aiSuccessCount}/${skills.length} skills`);
        return {
          method: "AI",
          categorized,
          totalSkills: skills.length,
          aiClassified: aiSuccessCount
        };
      }
    } catch (error) {
      console.log("⚠️  AI classification failed:", error.message);
    }
  }
  
  // Fallback: Use keyword-based classification
  console.log("📝 Using smart keyword matching for classification...");
  return classifySkillsWithKeywords(skills);
}

/**
 * Fallback: Classify skills using keyword matching
 * This ensures the app works even without AI
 */
function classifySkillsWithKeywords(skills) {
  // Keyword mappings for each category
  const keywordMap = {
    "Frontend Development": [
      "react", "vue", "angular", "html", "css", "javascript", "typescript",
      "sass", "scss", "tailwind", "bootstrap", "jquery", "next", "nuxt",
      "svelte", "redux", "webpack", "vite", "frontend", "ui", "ux"
    ],
    "Backend Development": [
      "node", "express", "django", "flask", "spring", "laravel", "php",
      "ruby", "rails", ".net", "asp", "fastapi", "nestjs", "graphql",
      "rest", "api", "backend", "server"
    ],
    "Database": [
      "mysql", "postgresql", "postgres", "mongodb", "redis", "sqlite",
      "oracle", "sql", "nosql", "firebase", "supabase", "dynamodb",
      "cassandra", "elasticsearch", "database", "db"
    ],
    "DevOps & Cloud": [
      "aws", "azure", "gcp", "google cloud", "docker", "kubernetes",
      "jenkins", "ci/cd", "terraform", "ansible", "linux", "nginx",
      "apache", "devops", "cloud", "heroku", "vercel", "netlify"
    ],
    "Mobile Development": [
      "react native", "flutter", "swift", "kotlin", "android", "ios",
      "mobile", "xamarin", "ionic", "cordova"
    ],
    "Programming Language": [
      "python", "java", "c++", "c#", "go", "golang", "rust", "scala",
      "perl", "r", "matlab", "haskell", "elixir", "clojure"
    ],
    "Tools & Utilities": [
      "git", "github", "gitlab", "bitbucket", "jira", "trello", "slack",
      "vscode", "vim", "postman", "figma", "npm", "yarn"
    ]
  };
  
  const categorized = {};
  const uncategorized = [];
  
  skills.forEach(skill => {
    const skillLower = skill.toLowerCase();
    let found = false;
    
    for (const [category, keywords] of Object.entries(keywordMap)) {
      if (keywords.some(keyword => skillLower.includes(keyword))) {
        if (!categorized[category]) {
          categorized[category] = [];
        }
        categorized[category].push(skill);
        found = true;
        break;
      }
    }
    
    if (!found) {
      uncategorized.push(skill);
    }
  });
  
  // Add uncategorized skills to "Other Technologies"
  if (uncategorized.length > 0) {
    categorized["Other Technologies"] = uncategorized;
  }
  
  return {
    method: "Keywords",
    categorized,
    totalSkills: skills.length,
    aiClassified: 0
  };
}

// ============================================
// SMART TEMPLATE ENGINE
// ============================================

/**
 * Generate professional summary based on user data
 * Personalized content using actual user information
 */
function generateProfessionalSummary(data) {
  const { fullName, currentTechnologies, currentLength, education, projectTitle, isFresher } = data;
  
  const techList = currentTechnologies.split(",").map(t => t.trim());
  const primaryTech = techList.slice(0, 3).join(", ");
  const techCount = techList.length;
  
  // Get education info
  const eduInfo = education && education.length > 0 
    ? `${education[0].course} from ${education[0].institution}`
    : null;
  
  if (isFresher) {
    // Fresher-specific summary
    const summaryOptions = [
      `Enthusiastic and detail-oriented ${eduInfo ? eduInfo + " graduate" : "fresh graduate"} with strong foundation in ${primaryTech}. Passionate about building efficient, user-friendly applications and eager to contribute to innovative projects. Quick learner with excellent problem-solving abilities and a commitment to writing clean, maintainable code. Demonstrated practical skills through ${projectTitle ? `the ${projectTitle} project` : "academic projects"} and ready to bring fresh perspectives to a dynamic development team.`,
      
      `Motivated software developer ${eduInfo ? "with " + eduInfo : ""} seeking to leverage skills in ${primaryTech} to deliver impactful solutions. Strong analytical mindset combined with ${techCount}+ technical competencies. Proven ability to learn new technologies quickly and apply them effectively. ${projectTitle ? `Successfully developed ${projectTitle}, showcasing` : "Projects showcase"} ability to handle end-to-end development. Excited to grow professionally while contributing to meaningful projects.`,
      
      `Recent ${eduInfo ? eduInfo + " graduate" : "graduate"} with hands-on experience in ${primaryTech}. Combines strong theoretical knowledge with practical project experience to deliver quality software solutions. Excellent team player with strong communication skills and ability to adapt to new challenges. ${projectTitle ? `Built ${projectTitle} demonstrating` : "Academic projects demonstrate"} capability to work with modern technologies and best practices.`
    ];
    
    return summaryOptions[Math.floor(Math.random() * summaryOptions.length)];
    
  } else {
    // Experienced professional summary
    const years = currentLength || "1";
    
    return `Results-driven software developer with ${years}+ years of experience specializing in ${primaryTech}. Proven track record of delivering high-quality applications and collaborating effectively with cross-functional teams. Strong expertise across ${techCount}+ technologies with focus on writing scalable, maintainable code. ${projectTitle ? `Key contributor to ${projectTitle} and other` : "Experienced in"} full-cycle software development from concept to deployment. Committed to continuous learning and staying current with industry best practices.`;
  }
}

/**
 * Generate skills section with AI-categorized or keyword-categorized skills
 */
function generateSkillsSection(classificationResult, isFresher) {
  const { categorized, method, aiClassified, totalSkills } = classificationResult;
  
  let skillsText = "";
  
  // Add AI badge if AI was used
  if (method === "AI" && aiClassified > 0) {
    skillsText += `[Skills analyzed using AI - ${aiClassified}/${totalSkills} classified]\n\n`;
  }
  
  // Technical skills by category
  skillsText += "TECHNICAL SKILLS:\n";
  
  for (const [category, skills] of Object.entries(categorized)) {
    if (skills.length > 0) {
      skillsText += `• ${category}: ${skills.join(", ")}\n`;
    }
  }
  
  // Professional skills
  skillsText += "\nPROFESSIONAL SKILLS:\n";
  
  if (isFresher) {
    skillsText += `• Quick learner with strong adaptability to new technologies
• Excellent problem-solving and analytical thinking
• Strong written and verbal communication
• Effective team collaboration and coordination
• Self-motivated with attention to detail
• Time management and ability to meet deadlines`;
  } else {
    skillsText += `• Project planning and execution
• Team leadership and mentoring
• Client communication and requirement analysis
• Agile/Scrum methodology experience
• Code review and quality assurance
• Technical documentation and knowledge sharing`;
  }
  
  return skillsText;
}

/**
 * Generate job responsibilities based on skills and experience level
 */
function generateJobResponsibilities(data) {
  const { currentTechnologies, projectTitle, projectDescription, isFresher } = data;
  
  const techList = currentTechnologies.split(",").map(t => t.trim());
  const primaryTech = techList.slice(0, 3).join(", ");
  
  if (isFresher) {
    return `• Develop and maintain web applications using ${primaryTech}
• Write clean, efficient, and well-documented code following best practices
• Collaborate with team members to design and implement new features
• Participate in code reviews to ensure code quality and learn from peers
• Debug and troubleshoot issues to ensure smooth application performance
• Create and maintain technical documentation for projects
• Stay updated with latest industry trends and technologies
• Contribute to improving development processes and workflows`;
  } else {
    return `• Lead development of complex features using ${primaryTech}
• Design and implement scalable software architecture
• Mentor junior developers and conduct code reviews
• Collaborate with stakeholders to gather and analyze requirements
• Optimize application performance and ensure code quality
• Drive technical decisions and contribute to system design
• Manage project timelines and ensure timely delivery
• Implement CI/CD pipelines and DevOps best practices`;
  }
}

/**
 * Generate achievements section - LIMITED TO 2-3 ITEMS for one page resume
 */
function generateAchievements(data) {
  const { projectTitle, projectDescription, currentTechnologies, isFresher, education } = data;
  
  const techList = currentTechnologies.split(",").map(t => t.trim());
  
  let achievements = [];
  
  // Project-based achievement
  if (projectTitle) {
    achievements.push(`• Successfully developed "${projectTitle}" demonstrating full-stack development capabilities`);
  }
  
  // Technology-based achievements
  achievements.push(`• Built proficiency in ${techList.length}+ technologies including ${techList.slice(0, 3).join(", ")}`);
  
  if (isFresher) {
    achievements.push(`• Strong foundation in software development principles and modern best practices`);
  } else {
    achievements.push(`• Consistently delivered high-quality projects on time while maintaining code standards`);
  }
  
  // Return only first 3 achievements (2-3 items)
  return achievements.slice(0, 3).join("\n");
}

// ============================================
// API ROUTES
// ============================================

// Health check endpoint
app.get("/", (req, res) => {
  res.json({ 
    message: "Resume Builder API is running!",
    status: "healthy",
    aiEnabled: !!process.env.HUGGINGFACE_API_KEY,
    version: "2.0.0"
  });
});

// Main resume creation endpoint
app.post("/resume/create", upload.single("headshotImage"), async (req, res) => {
  const startTime = Date.now();
  
  try {
    console.log("\n" + "=".repeat(50));
    console.log("New Resume Request Received");
    console.log("=".repeat(50));
    
    // Extract form data
    const { 
      fullName,
      city,
      state,
      email,
      phone,
      linkedin,
      currentLength = "0", 
      currentTechnologies, 
      workHistory, 
      projectTitle,
      projectDescription,
      education 
    } = req.body;

    // Validate required fields
    if (!fullName || !currentTechnologies) {
      return res.status(400).json({ 
        message: "Missing required fields",
        details: {
          fullName: !fullName ? "Name is required" : null,
          currentTechnologies: !currentTechnologies ? "Technologies are required" : null
        }
      });
    }

    console.log(`👤 Creating resume for: ${fullName}`);
    console.log(`💻 Technologies: ${currentTechnologies}`);

    // Parse JSON data
    let workArray = [];
    let educationArray = [];

    try {
      workArray = workHistory ? JSON.parse(workHistory) : [];
      educationArray = education ? JSON.parse(education) : [];
      
      // Filter out empty entries
      workArray = workArray.filter(w => w.name && w.name.trim());
      educationArray = educationArray.filter(e => e.course && e.course.trim());
    } catch (err) {
      console.error("⚠️  Error parsing JSON:", err.message);
    }

    // Determine if fresher
    const isFresher = currentLength === "0" || workArray.length === 0;
    console.log(`📊 Experience Level: ${isFresher ? "Fresher" : currentLength + " years"}`);

    // ============================================
    // AI PROCESSING: Classify Skills
    // ============================================
    console.log("\n🤖 Starting AI Analysis...");
    const skillClassification = await classifyAllSkills(currentTechnologies);
    console.log(`✅ Skill Classification Complete (Method: ${skillClassification.method})`);

    // ============================================
    // GENERATE RESUME CONTENT
    // ============================================
    console.log("\n📄 Generating Resume Content...");
    
    const profileData = {
      fullName,
      currentTechnologies,
      currentLength,
      education: educationArray,
      projectTitle,
      projectDescription,
      workHistory: workArray,
      isFresher
    };

    // Generate all sections
    const objective = generateProfessionalSummary(profileData);
    const keypoints = generateSkillsSection(skillClassification, isFresher);
    const jobResponsibilities = generateJobResponsibilities(profileData);
    const achievements = generateAchievements(profileData);

    // Create final resume data object
    const resumeData = {
      id: generateID(),
      fullName,
      city: city || "",
      state: state || "",
      email: email || "",
      phone: phone || "",
      linkedin: linkedin || "",
      image_url: req.file ? `http://localhost:${PORT}/uploads/${req.file.filename}` : null,
      currentLength,
      currentTechnologies,
      workHistory: workArray,
      education: educationArray,
      projectTitle: projectTitle || "",
      projectDescription: projectDescription || "",
      objective,
      keypoints,
      jobResponsibilities,
      achievements,
      // Metadata
      generatedAt: new Date().toISOString(),
      aiMethod: skillClassification.method,
      isFresher
    };

    // Save to database
    database.push(resumeData);

    const processingTime = Date.now() - startTime;
    console.log(`\n✅ Resume Generated Successfully in ${processingTime}ms`);
    console.log("=".repeat(50) + "\n");

    // Send response
    res.json({ 
      message: "Resume created successfully!", 
      data: resumeData,
      meta: {
        processingTime: `${processingTime}ms`,
        aiUsed: skillClassification.method === "AI",
        skillsAnalyzed: skillClassification.totalSkills
      }
    });

  } catch (error) {
    console.error("❌ Error creating resume:", error);
    res.status(500).json({ 
      message: "Server error while creating resume", 
      error: error.message
    });
  }
});

// Get all resumes (for debugging)
app.get("/resumes", (req, res) => {
  res.json({
    count: database.length,
    resumes: database
  });
});

// Health check with AI status
app.get("/health", (req, res) => {
  res.json({ 
    status: "OK",
    timestamp: new Date().toISOString(),
    aiConfigured: !!process.env.HUGGINGFACE_API_KEY,
    model: AI_CONFIG.classificationModel,
    totalResumesGenerated: database.length
  });
});

// ============================================
// START SERVER
// ============================================

app.listen(PORT, () => {
  console.log("\n" + "=".repeat(50));
  console.log("RESUME BUILDER SERVER STARTED");
  console.log("=".repeat(50));
  console.log(`Server URL: http://localhost:${PORT}`);
  console.log(`AI Status: ${process.env.HUGGINGFACE_API_KEY ? " Enabled" : "  Disabled (add HUGGINGFACE_API_KEY to .env)"}`);
  console.log(`Upload Dir: ${uploadsDir}`);
  console.log("=".repeat(50) + "\n");
});
