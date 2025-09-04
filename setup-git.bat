@echo off
cd /d "C:\AI-Training\Day4"
echo Initializing Git repository...
git init

echo Adding files to git...
git add .

echo Checking git status...
git status

echo Configuring git user (if not already set)...
git config user.name "AI-Training-User" 2>nul
git config user.email "ai-training@example.com" 2>nul

echo Committing files...
git commit -m "Initial commit: Code Buddy AI Chat Application

Features:
- Flask backend with LangChain and Gemini 2.5 Flash Lite integration
- Modern HTML/CSS/JavaScript frontend with glassmorphism design
- Voice recognition for speech-to-text input
- Round logo with 'C' branding
- Real-time chat functionality
- Professional UI/UX with error handling
- Responsive design for all devices

Technologies:
- Backend: Python, Flask, LangChain, Google Gemini API
- Frontend: HTML5, CSS3, JavaScript, Web Speech API
- Deployment: Python HTTP server for static files"

echo.
echo Git repository created and code committed successfully!
echo.
echo To push to a remote repository:
echo 1. Create a repository on GitHub/GitLab
echo 2. Run: git remote add origin [repository-url]
echo 3. Run: git push -u origin main
echo.
pause
