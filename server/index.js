require('dotenv').config();
const { HfInference } = require('@huggingface/inference');
const express = require("express");
const multer = require("multer");
const path = require("path");
const cors = require("cors");
const fs = require("fs");
const app = express();
const PORT = 4000;

// Hugging Face API setup (API key optional for basic usage)
const hf = new HfInference(process.env.HUGGINGFACE_API_KEY);

app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static("uploads"));
app.use(express.json());
app.use(cors());

const generateID = () => Math.random().toString(36).substring(2, 10);

const storage = multer.diskStorage({
	destination: (req, file, cb) => {
		cb(null, "uploads");
	},
	filename: (req, file, cb) => {
		cb(null, Date.now() + path.extname(file.originalname));
	},
});

const upload = multer({
	storage: storage,
	limits: { fileSize: 1024 * 1024 * 5 },
});

const database = [];

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) {
	fs.mkdirSync(uploadsDir);
}

// AI content generation with intelligent model selection
const generateAIContent = async (text) => {
	try {
		let model = 'google/flan-t5-base'; // Default model
		let method = 'text2textGeneration';
		
		// Choose optimal model based on content type
		if (text.includes('10 points') || text.includes('keypoints')) {
			// For structured content like bullet points
			model = 'facebook/bart-large-cnn';
			method = 'summarization';
		} else if (text.includes('description') || text.includes('objective')) {
			// For descriptive content
			model = 'google/flan-t5-base';
			method = 'text2textGeneration';
		}
		
		let response;
		if (method === 'text2textGeneration') {
			response = await hf.text2textGeneration({
				model: model,
				inputs: `Professional resume content: ${text}`,
				parameters: {
					max_new_tokens: 280,
					temperature: 0.6,
					top_p: 0.9,
				}
			});
		} else {
			// Use summarization for structured content
			response = await hf.summarization({
				model: model,
				inputs: text,
				parameters: {
					max_length: 250,
					min_length: 50,
				}
			});
		}
		
		return response.generated_text || response.summary_text || getFallbackContent(text);
		
	} catch (error) {
		console.error('Advanced AI generation failed, using fallback:', error.message);
		return getFallbackContent(text);
	}
};

// Optimized fallback content generator
const getFallbackContent = (text) => {
	const roleMatch = text.match(/(?:role:|position)\s*([^,(\n]+)/i);
	const techMatch = text.match(/(?:technologies?|tech)\s*([^.\n]+)/i);
	const role = roleMatch ? roleMatch[1].trim() : 'Software Developer';
	const technologies = techMatch ? techMatch[1].trim() : 'modern technologies';
	
	if (text.includes('summary') || text.includes('description')) {
		return `Experienced ${role} with expertise in ${technologies}. Proven track record of delivering high-quality software solutions and collaborating effectively with cross-functional teams. Passionate about innovation, continuous learning, and leveraging cutting-edge technologies to solve complex business challenges. Committed to writing clean, maintainable code and following industry best practices.`;
	}
	
	if (text.includes('skills') || text.includes('points')) {
		return `• Proficiency in ${technologies} and related frameworks
• Strong problem-solving and analytical thinking abilities
• Experience with agile development methodologies
• Excellent written and verbal communication skills
• Proven ability to work collaboratively in team environments
• Knowledge of software testing and quality assurance practices
• Familiarity with version control systems and CI/CD pipelines
• Adaptability to new technologies and rapid learning capability
• Strong attention to detail and commitment to code quality
• Experience with database design and performance optimization`;
	}
	
	if (text.includes('job') || text.includes('experience')) {
		return `1. Successfully delivered multiple software projects while maintaining high code quality standards. Collaborated with product managers and designers to implement user-focused features that improved customer satisfaction and business metrics.

2. Led development initiatives using modern technologies and best practices. Mentored junior developers and contributed to establishing coding standards that enhanced team productivity and code maintainability.`;
	}
	
	return `Professional with strong technical skills and experience in software development using ${technologies}.`;
};

app.post("/resume/create", upload.single("headshotImage"), async (req, res) => {
	try {
		const {
			fullName,
			currentPosition,
			currentLength,
			currentTechnologies,
			workHistory,
		} = req.body;

		const workArray = JSON.parse(workHistory);
		const newEntry = {
			id: generateID(),
			fullName,
			image_url: `http://localhost:4000/uploads/${req.file.filename}`,
			currentPosition,
			currentLength,
			currentTechnologies,
			workHistory: workArray,
		};

		const prompt1 = `Write a professional resume summary for: ${fullName}, ${currentPosition} with ${currentLength} years of experience using ${currentTechnologies}. Make it engaging and highlight key strengths in about 100 words.`;

		const prompt2 = `List 10 key professional skills and strengths for a ${currentPosition} with ${currentLength} years of experience in ${currentTechnologies}. Format as bullet points.`;

		const remainderText = () => {
			let stringText = "";
			for (let i = 0; i < workArray.length; i++) {
				stringText += ` ${workArray[i].name} as ${workArray[i].position},`;
			}
			return stringText.slice(0, -1); // Remove last comma
		};

		const prompt3 = `Write professional job descriptions for ${fullName} who worked at ${workArray.length} companies: ${remainderText()}. Describe achievements and responsibilities for each role in 50 words per company. Use numbered format.`;

		const objective = await generateAIContent(prompt1);
		const keypoints = await generateAIContent(prompt2);
		const jobResponsibilities = await generateAIContent(prompt3);

		const chatgptData = { objective, keypoints, jobResponsibilities };
		const data = { ...newEntry, ...chatgptData };
		database.push(data);

		res.json({
			message: "Request successful!",
			data,
		});
	} catch (error) {
		console.error('Error creating resume:', error.message);
		res.status(500).json({
			message: "Error creating resume",
			error: error.message,
		});
	}
});

app.listen(PORT, () => {
	console.log(`Server listening on port ${PORT}`);
});
