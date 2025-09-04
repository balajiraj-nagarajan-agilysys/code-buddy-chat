@echo off
title Code Buddy - Git Setup and Push
color 0A

echo ================================
echo    CODE BUDDY - GIT SETUP
echo ================================
echo.

echo [1/8] Navigating to project directory...
cd /d "C:\AI-Training\Day4"
if %errorlevel% neq 0 (
    echo ERROR: Could not navigate to project directory
    pause
    exit /b 1
)
echo Current directory: %cd%
echo.

echo [2/8] Checking Git installation...
git --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Git is not installed or not in PATH
    echo Please install Git from: https://git-scm.com/download/windows
    pause
    exit /b 1
)
echo Git is installed!
echo.

echo [3/8] Checking if Git repository exists...
if exist ".git" (
    echo Git repository already exists!
) else (
    echo [3/8] Initializing Git repository...
    git init
    if %errorlevel% neq 0 (
        echo ERROR: Failed to initialize Git repository
        pause
        exit /b 1
    )
    echo Git repository initialized!
)
echo.

echo [4/8] Configuring Git user...
git config user.name "AI-Training-User"
git config user.email "ai-training@example.com"
echo Git user configured!
echo.

echo [5/8] Adding files to Git...
git add .
if %errorlevel% neq 0 (
    echo ERROR: Failed to add files to Git
    pause
    exit /b 1
)
echo Files added to Git staging area!
echo.

echo [6/8] Checking Git status...
git status
echo.

echo [7/8] Committing code...
git commit -m "Initial commit: Code Buddy AI Chat Application - Features: Flask backend with LangChain and Gemini 2.5 Flash Lite integration, Modern HTML/CSS/JavaScript frontend with glassmorphism design, Voice recognition for speech-to-text input, Round logo with C branding, Real-time chat functionality, Professional UI/UX with error handling, Responsive design for all devices"
if %errorlevel% neq 0 (
    echo ERROR: Failed to commit code
    echo This might be because there are no changes to commit
    git status
    echo.
)
echo Code committed successfully!
echo.

echo [8/8] Showing final Git status...
git log --oneline -3
echo.

echo ================================
echo    SETUP COMPLETE!
echo ================================
echo.
echo Your code has been committed to Git!
echo.
echo To push to a remote repository (GitHub/GitLab):
echo 1. Create a new repository on GitHub/GitLab
echo 2. Copy the repository URL
echo 3. Run: git remote add origin [repository-url]
echo 4. Run: git branch -M main
echo 5. Run: git push -u origin main
echo.
echo Example commands:
echo git remote add origin https://github.com/yourusername/code-buddy-chat.git
echo git branch -M main
echo git push -u origin main
echo.
pause
