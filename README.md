🚀 AI-Powered Resume Builder

A modern, full-stack resume builder application that uses **Hugging Face AI** to generate professional resume content. Built with React and Node.js, this application helps users create polished resumes with AI-generated summaries, skill classifications, and professional descriptions.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D14.0.0-brightgreen.svg)
![React](https://img.shields.io/badge/react-18.2.0-blue.svg)

## ✨ Features

- **🤖 AI-Powered Content Generation** - Uses Hugging Face's free models to generate professional summaries and classify skills
- **📊 Smart Skill Classification** - Automatically categorizes technical skills using AI (Frontend, Backend, Database, DevOps, etc.)
- **📝 Multiple Resume Templates** - Choose from Classic, Modern, Minimal, and Professional themes
- **✏️ Real-time Editing** - Edit AI-generated content directly in the browser
- **💾 Auto-Save Progress** - Form data automatically saved to localStorage
- **📱 Responsive Design** - Works on desktop, tablet, and mobile devices
- **🖨️ Print & PDF Export** - Export your resume as PDF or print directly
- **📈 Resume Score** - Get feedback on your resume completeness
- **🎓 Fresher Support** - Special templates for fresh graduates with no work experience

## 🛠️ Tech Stack

### Frontend
- **React 18** - UI framework
- **React Router DOM** - Client-side routing
- **Axios** - HTTP client
- **React-to-Print** - Print/PDF functionality

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **Multer** - File upload handling
- **Hugging Face Inference** - AI model integration
- **CORS** - Cross-origin resource sharing

## 📁 Project Structure

```
Resume_Builder/
├── client/                    # React frontend
│   ├── public/
│   │   ├── index.html
│   │   ├── manifest.json
│   │   └── robots.txt
│   ├── src/
│   │   ├── components/
│   │   │   ├── Home.js        # Main form component
│   │   │   ├── Resume.js      # Resume display & templates
│   │   │   ├── ResumeScore.js # Score calculation
│   │   │   ├── Loading.js     # Loading animation
│   │   │   └── ErrorPage.js   # Error handling
│   │   ├── App.js
│   │   ├── index.js
│   │   └── index.css
│   └── package.json
│
├── server/                    # Node.js backend
│   ├── server.js              # Main server file
│   ├── index.js               # Alternative server
│   ├── uploads/               # Uploaded images
│   ├── .env                   # Environment variables
│   └── package.json
│
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- (Optional) Hugging Face API key for enhanced AI features

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/resume-builder.git
   cd resume-builder
   ```

2. **Install server dependencies**
   ```bash
   cd server
   npm install
   ```

3. **Install client dependencies**
   ```bash
   cd ../client
   npm install
   ```

4. **Configure environment variables** (Optional - for enhanced AI)
   
   Create a `.env` file in the server directory:
   ```env
   HUGGINGFACE_API_KEY=your_api_key_here
   PORT=5000
   ```
   
   > 💡 Get your free API key at [Hugging Face Settings](https://huggingface.co/settings/tokens)

5. **Start the backend server**
   ```bash
   cd server
   npm start
   ```
   Server will run on `http://localhost:5000`

6. **Start the frontend** (in a new terminal)
   ```bash
   cd client
   npm start
   ```
   Client will run on `http://localhost:3000`

## 📖 Usage

1. **Fill in your details** - Enter personal information, contact details, and work experience
2. **Add project information** - Include your key projects and technologies used
3. **Add education** - Enter your educational background
4. **Generate Resume** - Click "CREATE RESUME" to generate AI-powered content
5. **Customize** - Choose a template, edit content, and adjust as needed
6. **Export** - Print or save as PDF

## 🤖 AI Features

### Skill Classification
The application uses Hugging Face's `facebook/bart-large-mnli` model to classify skills into categories:
- Frontend Development
- Backend Development
- Database
- DevOps & Cloud
- Mobile Development
- Programming Languages
- Tools & Utilities

### Content Generation
AI generates:
- **Professional Summary** - Personalized based on experience level
- **Skill Highlights** - Categorized technical and professional skills
- **Job Descriptions** - Role-appropriate responsibilities
- **Achievements** - Tailored to experience and projects

### Fallback System
When AI is unavailable, the system uses intelligent keyword-based classification to ensure the application always works.

## 🎨 Resume Templates

| Template | Description |
|----------|-------------|
| **Classic** | Traditional dark header with purple accents |
| **Modern** | Navy blue theme with blue accents |
| **Minimal** | Slate gray with green accents |
| **Professional** | Burgundy header with red accents |

## 📊 Resume Score

Your resume is scored based on:
- ✅ Full name provided (10 points)
- ✅ Contact information (15 points)
- ✅ Professional photo (10 points)
- ✅ Technologies/skills listed (15 points)
- ✅ Project details (20 points)
- ✅ Education background (15 points)
- ✅ Work experience (15 points)

## 🔧 API Endpoints

### `POST /resume/create`
Creates a new resume with AI-generated content.

**Request:** `multipart/form-data`
```javascript
{
  fullName: string,
  city: string,
  state: string,
  email: string,
  phone: string,
  linkedin: string,
  currentLength: string,
  currentTechnologies: string,
  projectTitle: string,
  projectDescription: string,
  workHistory: JSON string,
  education: JSON string,
  headshotImage: File (optional)
}
```

**Response:**
```javascript
{
  message: "Resume created successfully!",
  data: {
    id: string,
    fullName: string,
    objective: string,      // AI-generated
    keypoints: string,      // AI-generated
    jobResponsibilities: string,
    achievements: string,
    // ... other fields
  },
  meta: {
    processingTime: string,
    aiUsed: boolean,
    skillsAnalyzed: number
  }
}
```

### `GET /health`
Health check endpoint with AI status.

### `GET /resumes`
Get all generated resumes (for debugging).

## 🛡️ Privacy & Security

- **Local Processing** - All data stays on your server
- **No External Storage** - User data isn't stored by AI providers
- **Secure File Uploads** - Image validation and size limits
- **Input Validation** - All user inputs are validated

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- [Hugging Face](https://huggingface.co/) for free AI models
- [Create React App](https://create-react-app.dev/) for the React boilerplate
- [Express.js](https://expressjs.com/) for the backend framework


