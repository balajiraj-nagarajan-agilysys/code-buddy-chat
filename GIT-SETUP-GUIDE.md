# 🚀 Code Buddy - Git Setup Instructions

## Prerequisites
- Ensure Git is installed: https://git-scm.com/download/windows
- Open PowerShell or Command Prompt as Administrator

## Step-by-Step Commands

### 1. Navigate to Project Directory
```powershell
cd "C:\AI-Training\Day4"
```

### 2. Initialize Git Repository
```powershell
git init
```

### 3. Configure Git User (First Time Setup)
```powershell
git config user.name "Your Name"
git config user.email "your.email@example.com"
```

### 4. Add All Files to Git
```powershell
git add .
```

### 5. Check Status (Optional)
```powershell
git status
```

### 6. Commit Your Code
```powershell
git commit -m "Initial commit: Code Buddy AI Chat Application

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
- Deployment: Python HTTP server for static files"
```

### 7. Set Main Branch
```powershell
git branch -M main
```

## 🌐 Push to GitHub/GitLab

### Option A: Create New Repository on GitHub
1. Go to https://github.com and create a new repository
2. Copy the repository URL (e.g., https://github.com/username/code-buddy-chat.git)

### Option B: Use GitHub CLI (if installed)
```powershell
gh repo create code-buddy-chat --public --description "AI Chat Application with Voice Recognition"
```

### 8. Add Remote Origin
```powershell
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
```

### 9. Push to Remote Repository
```powershell
git push -u origin main
```

## 🎯 Quick Setup Script
You can also run the setup script I created:

```powershell
# For basic setup (no remote push)
powershell -ExecutionPolicy Bypass -File "C:\AI-Training\Day4\setup-git.ps1"

# For setup with immediate push to remote
powershell -ExecutionPolicy Bypass -File "C:\AI-Training\Day4\setup-git.ps1" -RemoteUrl "https://github.com/username/repo.git"
```

## 📋 What Gets Committed

Your repository will include:
- ✅ `api.py` - Flask backend server
- ✅ `code-buffy/src/simple-chat.html` - Main chat application
- ✅ `README.md` - Comprehensive project documentation
- ✅ `.gitignore` - Git ignore rules
- ✅ `requirements` - Python dependencies
- ✅ All configuration files

## 🔧 Troubleshooting

### Git Not Found
```powershell
# Check if Git is installed
git --version

# If not found, download from: https://git-scm.com/download/windows
```

### Permission Issues
```powershell
# Run PowerShell as Administrator
# Or set execution policy
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### Authentication Issues
```powershell
# Use Personal Access Token instead of password
# Or set up SSH keys: https://docs.github.com/en/authentication/connecting-to-github-with-ssh
```

## 🎉 Success Indicators

After successful setup, you should see:
- `.git` folder in your project directory
- Commit history when running `git log`
- Your code visible on GitHub/GitLab after push

## 📞 Support

If you encounter issues:
1. Ensure Git is properly installed
2. Check your internet connection for remote push
3. Verify GitHub/GitLab credentials
4. Run commands one by one to identify specific errors

---

**Your Code Buddy AI Chat Application is ready for Git! 🚀**
