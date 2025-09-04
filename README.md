# Code Buddy - AI Chat Application

A modern AI-powered chat application with voice recognition capabilities.

## Features

- 🤖 **AI Chat Integration**: Powered by Flask backend with LangChain and Gemini 2.5 Flash Lite
- 🎤 **Voice Recognition**: Speak your messages using browser speech recognition
- 💎 **Modern UI**: Beautiful glassmorphism design with gradient backgrounds
- 📱 **Responsive Design**: Works on desktop and mobile devices
- 🔄 **Real-time Communication**: Instant message exchange with the AI
- 🎨 **Professional Logo**: Round logo with "C" branding
- ⚡ **Fast Performance**: Lightweight HTML/CSS/JavaScript frontend

## Technologies Used

### Frontend
- **HTML5/CSS3/JavaScript**: Pure vanilla implementation
- **Glassmorphism Design**: Modern UI with backdrop filters
- **Web Speech API**: Browser-native voice recognition
- **Responsive Design**: CSS Grid and Flexbox

### Backend
- **Flask**: Python web framework
- **LangChain**: AI framework for language models
- **Google Gemini 2.5 Flash Lite**: Advanced language model
- **CORS**: Cross-origin resource sharing support

## Project Structure

```
C:\AI-Training\Day4/
├── api.py                          # Flask backend server
├── simple-chat.html               # Main chat application (in code-buffy/src/)
├── chatpot.py                     # Additional chat utilities
├── requirements                   # Python dependencies
├── .env                          # Environment variables
└── code-buffy/                   # Angular project directory
    └── src/
        └── simple-chat.html      # Working chat application
```

## Getting Started

### Prerequisites
- Python 3.7+
- Modern web browser (Chrome, Edge, Firefox)
- Microphone (for voice input)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd AI-Training/Day4
   ```

2. **Install Python dependencies**
   ```bash
   pip install -r requirements
   ```

3. **Set up environment variables**
   Create a `.env` file with your API keys:
   ```
   GOOGLE_API_KEY=your_gemini_api_key_here
   ```

4. **Start the Flask API server**
   ```bash
   python api.py
   ```

5. **Start the HTTP server**
   ```bash
   cd code-buffy/src
   python -m http.server 8080
   ```

6. **Open the application**
   Navigate to: `http://localhost:8080/simple-chat.html`

## Usage

### Text Chat
1. Type your message in the input field
2. Press Enter or click the "📤 Send" button
3. Wait for the AI response

### Voice Chat
1. Click the 🎤 microphone button
2. Speak clearly when you see "🎤 Listening..."
3. Your speech will be converted to text automatically
4. Send the message or edit it before sending

### Features
- **Clear Chat**: Remove all messages from the conversation
- **Test API**: Check if the backend server is responding
- **Error Handling**: Clear error messages with the ✖️ button

## API Endpoints

- `GET /api/health` - Health check endpoint
- `POST /api/chat` - Send message to AI and get response
- `POST /api/chat/stream` - Streaming chat endpoint (future feature)

## Browser Compatibility

### Voice Recognition Support
- ✅ Chrome 25+
- ✅ Edge 79+
- ✅ Safari 14.1+
- ✅ Firefox (with flags enabled)

### General Compatibility
- All modern browsers support the chat functionality
- Voice input gracefully degrades if not supported

## Development

### Running in Development Mode
1. Start the Flask server with debug mode:
   ```bash
   python api.py
   ```

2. The server will restart automatically on code changes

### Making Changes
- Frontend: Edit `code-buffy/src/simple-chat.html`
- Backend: Edit `api.py`
- Refresh the browser to see frontend changes
- Flask auto-reloads for backend changes

## Troubleshooting

### Common Issues

1. **Voice recognition not working**
   - Ensure microphone permissions are granted
   - Use HTTPS or localhost for security requirements
   - Check browser compatibility

2. **API connection failed**
   - Verify Flask server is running on port 5000
   - Check CORS settings in api.py
   - Ensure `.env` file has correct API keys

3. **Application not loading**
   - Confirm HTTP server is running on port 8080
   - Check browser console for JavaScript errors
   - Verify file paths are correct

## License

This project is for educational purposes as part of AI training.

## Contributing

This is a training project. Feel free to experiment and enhance the features!

---

**Created as part of AI Training - Day 4**  
*Featuring modern web technologies and AI integration*
