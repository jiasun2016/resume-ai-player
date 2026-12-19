# 🚀 Resume AI Player

An intelligent resume analysis application powered by AI that provides ATS scoring, improvement tips, and personalized feedback to help you land your dream job.

![Live Demo](https://img.shields.io/badge/Live%20Demo-🚀-brightgreen) ![React](https://img.shields.io/badge/React-19.1.1-blue) ![TailwindCSS](https://img.shields.io/badge/TailwindCSS-4.1.13-38B2AC) ![TypeScript](https://img.shields.io/badge/TypeScript-5.9.2-3178C6) ![Puter.js](https://img.shields.io/badge/Puter.js-2.0-FF6B6B)

## 🌟 Try It Now!

**🎯 Live Demo:** [https://ai-resume-player-69t85.puter.site/](https://ai-resume-player-69t85.puter.site/)

No installation required! Click the link above to start analyzing your resume with AI-powered feedback.

## ✨ Features

- 🤖 **AI-Powered Analysis** - Advanced resume evaluation using multiple AI models
- 📊 **ATS Scoring** - Get detailed ATS compatibility scores and suggestions
- 📝 **Personalized Feedback** - Tailored improvement tips for your specific resume
- 🎯 **Job Matching** - Analyze resumes against specific job descriptions
- 💾 **Cloud Storage** - Secure file storage and analysis history
- 🔐 **Authentication** - Secure user authentication via Puter.js
- 📱 **Responsive Design** - Beautiful UI that works on all devices
- ⚡ **Real-time Processing** - Fast PDF analysis and feedback generation

## 🛠️ Tech Stack

- **Frontend**: React 19.1.1 with TypeScript
- **Routing**: React Router 7.9.2 (SPA Mode)
- **Styling**: TailwindCSS 4.1.13
- **State Management**: Zustand 5.0.8
- **PDF Processing**: PDF.js with custom image conversion
- **AI Integration**: Puter.js AI services
- **File Handling**: Puter.js File System API
- **Authentication**: Puter.js Auth API
- **Deployment**: Puter.com cloud platform

## 📖 Usage Guide

### 1. Authentication
- Click "Account" in the navbar to sign in
- Use your Puter.com account for authentication
- All resume data is securely stored in your Puter cloud

### 2. Upload Resume
- Click "Upload Resume" in the navbar
- Fill in company name and job title
- Paste the job description
- Upload your PDF resume file
- Click "Analyze Resume" to start AI processing

### 3. View Results
- **ATS Score**: Overall compatibility with ATS systems
- **Detailed Feedback**: Specific improvement suggestions
- **Visual Analysis**: PDF preview with highlighted areas
- **Actionable Tips**: Concrete steps to improve your resume

### 4. Manage Resumes
- View all analyzed resumes on the home page
- Delete individual resumes or clear all data
- Each resume is stored securely in your Puter cloud

## 🏗️ Architecture

### Client-Side Only Architecture
This application uses a **client-side only** architecture powered by Puter.js:

```
┌─────────────────┐    ┌──────────────────┐
│   React SPA     │───▶│   Puter.js API   │
│   (Your App)    │    │   (Cloud Services) │
└─────────────────┘    └──────────────────┘
                              │
                              ▼
                       ┌──────────────────┐
                       │   - File Storage │
                       │   - AI Processing│
                       │   - Authentication│
                       │   - Key-Value DB │
                       └──────────────────┘
```

**No server required!** Puter.js handles all backend functionality through their cloud platform.

### Project Structure

```
resume-ai-player/
├── app/                    # React Router app directory
│   ├── components/         # Reusable UI components
│   ├── routes/            # Page components and routes
│   ├── lib/               # Utilities and configurations
│   └── api/               # API route handlers (removed for SPA)
├── public/                # Static assets
├── build/                 # Production build output
└── package.json           # Dependencies and scripts
```

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- **Puter.js** for providing excellent cloud infrastructure
- **React Router** for the amazing routing framework
- **TailwindCSS** for the utility-first CSS framework
- **OpenAI & Anthropic** for AI model access through Puter

---

**Made with ❤️ for job seekers everywhere!** 🎯
