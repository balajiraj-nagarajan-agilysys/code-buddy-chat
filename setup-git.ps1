# PowerShell script to initialize Git repository and commit code
param(
    [string]$RemoteUrl = ""
)

# Set console colors and title
$Host.UI.RawUI.WindowTitle = "Code Buddy - Git Setup"

try {
    # Navigate to project directory
    Write-Host "🚀 CODE BUDDY - GIT SETUP" -ForegroundColor Cyan
    Write-Host "=========================" -ForegroundColor Cyan
    Write-Host ""
    
    Write-Host "[1/9] Navigating to project directory..." -ForegroundColor Yellow
    Set-Location "C:\AI-Training\Day4"
    Write-Host "✅ Current directory: $(Get-Location)" -ForegroundColor Green
    Write-Host ""

    # Check Git installation
    Write-Host "[2/9] Checking Git installation..." -ForegroundColor Yellow
    try {
        $gitVersion = git --version
        Write-Host "✅ $gitVersion" -ForegroundColor Green
    }
    catch {
        Write-Host "❌ Git is not installed or not in PATH" -ForegroundColor Red
        Write-Host "Please install Git from: https://git-scm.com/download/windows" -ForegroundColor Yellow
        Read-Host "Press Enter to exit"
        exit 1
    }
    Write-Host ""

    # Check if Git repository exists
    Write-Host "[3/9] Checking Git repository..." -ForegroundColor Yellow
    if (Test-Path ".git") {
        Write-Host "✅ Git repository already exists!" -ForegroundColor Green
    }
    else {
        Write-Host "Initializing Git repository..." -ForegroundColor Yellow
        git init
        if ($LASTEXITCODE -eq 0) {
            Write-Host "✅ Git repository initialized!" -ForegroundColor Green
        }
        else {
            throw "Failed to initialize Git repository"
        }
    }
    Write-Host ""

    # Configure Git user
    Write-Host "[4/9] Configuring Git user..." -ForegroundColor Yellow
    git config user.name "AI-Training-User"
    git config user.email "ai-training@example.com"
    Write-Host "✅ Git user configured!" -ForegroundColor Green
    Write-Host ""

    # Add files to staging
    Write-Host "[5/9] Adding files to Git..." -ForegroundColor Yellow
    git add .
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Files added to staging area!" -ForegroundColor Green
    }
    else {
        throw "Failed to add files to Git"
    }
    Write-Host ""

    # Show status
    Write-Host "[6/9] Git status:" -ForegroundColor Yellow
    git status --short
    Write-Host ""

    # Commit code
    Write-Host "[7/9] Committing code..." -ForegroundColor Yellow
    $commitMessage = @"
Initial commit: Code Buddy AI Chat Application

🎯 Features:
- Flask backend with LangChain and Gemini 2.5 Flash Lite integration
- Modern HTML/CSS/JavaScript frontend with glassmorphism design
- Voice recognition for speech-to-text input
- Round logo with 'C' branding
- Real-time chat functionality
- Professional UI/UX with error handling
- Responsive design for all devices

🛠️ Technologies:
- Backend: Python, Flask, LangChain, Google Gemini API
- Frontend: HTML5, CSS3, JavaScript, Web Speech API
- Deployment: Python HTTP server for static files

📁 Structure:
- api.py: Flask backend server
- code-buffy/src/simple-chat.html: Main chat application
- README.md: Project documentation
- .gitignore: Git ignore rules
- requirements: Python dependencies
"@

    git commit -m $commitMessage
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Code committed successfully!" -ForegroundColor Green
    }
    else {
        Write-Host "⚠️ No changes to commit or commit failed" -ForegroundColor Yellow
    }
    Write-Host ""

    # Set main branch
    Write-Host "[8/9] Setting main branch..." -ForegroundColor Yellow
    git branch -M main
    Write-Host "✅ Main branch set!" -ForegroundColor Green
    Write-Host ""

    # Handle remote repository
    Write-Host "[9/9] Remote repository setup..." -ForegroundColor Yellow
    if ($RemoteUrl -ne "") {
        Write-Host "Adding remote origin: $RemoteUrl" -ForegroundColor Yellow
        git remote add origin $RemoteUrl
        
        Write-Host "Pushing to remote repository..." -ForegroundColor Yellow
        git push -u origin main
        
        if ($LASTEXITCODE -eq 0) {
            Write-Host "✅ Code pushed to remote repository!" -ForegroundColor Green
        }
        else {
            Write-Host "❌ Failed to push to remote repository" -ForegroundColor Red
        }
    }
    else {
        Write-Host "No remote URL provided. Skipping remote setup." -ForegroundColor Yellow
    }
    Write-Host ""

    # Show final status
    Write-Host "📊 Final Git Status:" -ForegroundColor Cyan
    Write-Host "===================" -ForegroundColor Cyan
    git log --oneline -3
    Write-Host ""
    
    Write-Host "🎉 SUCCESS!" -ForegroundColor Green
    Write-Host "==========" -ForegroundColor Green
    Write-Host "Your Code Buddy AI Chat Application has been committed to Git!" -ForegroundColor White
    Write-Host ""
    
    if ($RemoteUrl -eq "") {
        Write-Host "📤 To push to a remote repository:" -ForegroundColor Cyan
        Write-Host "1. Create a repository on GitHub/GitLab" -ForegroundColor White
        Write-Host "2. Run this script with remote URL:" -ForegroundColor White
        Write-Host "   .\setup-git.ps1 -RemoteUrl 'https://github.com/username/repo.git'" -ForegroundColor Yellow
        Write-Host ""
        Write-Host "Or manually:" -ForegroundColor White
        Write-Host "git remote add origin https://github.com/username/repo.git" -ForegroundColor Yellow
        Write-Host "git push -u origin main" -ForegroundColor Yellow
    }
}
catch {
    Write-Host ""
    Write-Host "❌ Error: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host ""
}

Write-Host ""
Read-Host "Press Enter to continue"
