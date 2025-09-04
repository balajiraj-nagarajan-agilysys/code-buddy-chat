import { Component, signal, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';

interface Message {
  id: string;
  content: string;
  role: 'user' | 'assistant';
  timestamp: Date;
}

interface Theme {
  name: string;
  primary: string;
  secondary: string;
  background: string;
}

@Component({
  selector: 'app-root',
  imports: [CommonModule, FormsModule],
  template: `
    <div [style]="containerStyle()">
      <!-- Header with Theme Toggle -->
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px;">
        <div style="text-align: center; flex: 1;">
          <h1 [style]="titleStyle()">{{title()}}</h1>
          <p [style]="subtitleStyle()">Your AI Assistant</p>
        </div>
        <button 
          (click)="toggleTheme()" 
          [style]="themeButtonStyle()"
          title="Toggle Theme"
        >
          {{ currentTheme().name === 'Dark' ? '☀️' : '🌙' }}
        </button>
      </div>

      <!-- Status Display -->
      @if (connectionStatus()) {
        <div [style]="statusStyle()">
          <span>{{ connectionStatus() }}</span>
        </div>
      }

      <!-- Chat Messages Container -->
      <div [style]="chatContainerStyle()" #chatContainer>
        @if (messages().length === 0) {
          <div [style]="welcomeStyle()">
            <h3>👋 Welcome to Code Buddy!</h3>
            <p>I'm your AI assistant powered by Angular 20 and Gemini AI.</p>
            <p>Ask me anything about coding, Angular, or general questions!</p>
          </div>
        }
        
        @for (message of messages(); track message.id) {
          <div [style]="messageWrapperStyle(message.role)">
            <div [style]="messageBubbleStyle(message.role)">
              <div [style]="messageHeaderStyle()">
                {{ message.role === 'user' ? '👤 You' : '🤖 Assistant' }}
                <span [style]="timestampStyle()">
                  {{ formatTime(message.timestamp) }}
                </span>
              </div>
              <div [style]="messageContentStyle()">{{ message.content }}</div>
            </div>
          </div>
        }
        
        @if (isLoading()) {
          <div [style]="messageWrapperStyle('assistant')">
            <div [style]="messageBubbleStyle('assistant')">
              <div [style]="messageHeaderStyle()">🤖 Assistant</div>
              <div [style]="messageContentStyle()">
                <span [style]="typingStyle()">●●●</span> Thinking...
              </div>
            </div>
          </div>
        }
      </div>

      <!-- Input Area -->
      <div [style]="inputContainerStyle()">
        <!-- Voice Button -->
        <button 
          (click)="toggleVoiceInput()" 
          [style]="voiceButtonStyle()"
          [disabled]="isLoading()"
          title="{{ isListening() ? 'Stop Voice Input' : 'Start Voice Input' }}"
        >
          {{ isListening() ? '🛑' : '🎤' }}
        </button>

        <!-- Text Input -->
        <input 
          [(ngModel)]="messageText" 
          (keyup.enter)="sendMessage()"
          [placeholder]="inputPlaceholder()"
          [style]="inputStyle()"
          [disabled]="isLoading()"
          #messageInput
          maxlength="1000"
        />

        <!-- Send Button -->
        <button 
          (click)="sendMessage()" 
          [disabled]="!canSendMessage()"
          [style]="sendButtonStyle()"
          title="Send Message (Enter)"
        >
          {{ isLoading() ? '⏳' : '📤' }}
        </button>
      </div>

      <!-- Voice Transcript Display -->
      @if (currentTranscript()) {
        <div [style]="transcriptStyle()">
          🎤 {{ currentTranscript() }}
        </div>
      }

      <!-- Error Display -->
      @if (errorMessage()) {
        <div [style]="errorStyle()">
          <span>❌ {{ errorMessage() }}</span>
          <button (click)="clearError()" style="background: none; border: none; color: inherit; margin-left: 10px; cursor: pointer;">✖️</button>
        </div>
      }

      <!-- Debug Info -->
      @if (showDebug()) {
        <div [style]="debugStyle()">
          <strong>Debug Info:</strong><br>
          Messages: {{ messages().length }}<br>
          Loading: {{ isLoading() }}<br>
          Listening: {{ isListening() }}<br>
          Theme: {{ currentTheme().name }}<br>
          API URL: {{ apiUrl }}
        </div>
      }
    </div>
  `
})
export class CodeBuddyApp implements OnInit {
  // Core properties
  title = signal('Code Buddy');
  messageText = '';
  messages = signal<Message[]>([]);
  isLoading = signal(false);
  errorMessage = signal('');
  connectionStatus = signal('');
  showDebug = signal(false);

  // Voice properties
  isListening = signal(false);
  currentTranscript = signal('');
  recognition: any = null;

  // Theme properties
  themes: Theme[] = [
    {
      name: 'Dark',
      primary: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      secondary: 'rgba(255, 255, 255, 0.1)',
      background: 'rgba(255, 255, 255, 0.05)'
    },
    {
      name: 'Light',
      primary: 'linear-gradient(135deg, #74b9ff 0%, #0984e3 100%)',
      secondary: 'rgba(0, 0, 0, 0.1)',
      background: 'rgba(0, 0, 0, 0.05)'
    },
    {
      name: 'Cyber',
      primary: 'linear-gradient(135deg, #00ff88 0%, #00d4aa 100%)',
      secondary: 'rgba(0, 255, 136, 0.2)',
      background: 'rgba(0, 255, 136, 0.1)'
    }
  ];
  
  currentThemeIndex = signal(0);
  currentTheme = () => this.themes[this.currentThemeIndex()];

  // API configuration
  apiUrl = 'http://localhost:5000/api/chat';
  healthUrl = 'http://localhost:5000/api/health';

  private http = inject(HttpClient);

  ngOnInit() {
    this.initializeApp();
  }

  // === INITIALIZATION ===
  private async initializeApp(): Promise<void> {
    console.log('🚀 Initializing Code Buddy...');
    
    // Check API health
    await this.checkApiHealth();
    
    // Initialize speech recognition
    this.initializeSpeechRecognition();
    
    // Set up keyboard shortcuts
    this.setupKeyboardShortcuts();
    
    console.log('✅ Code Buddy initialized successfully!');
  }

  private async checkApiHealth(): Promise<void> {
    try {
      this.connectionStatus.set('🔄 Connecting to API...');
      
      const response = await this.http.get<any>(this.healthUrl).toPromise();
      
      if (response?.status === 'healthy') {
        this.connectionStatus.set('🟢 Connected to API');
        setTimeout(() => this.connectionStatus.set(''), 3000);
      } else {
        throw new Error('API not healthy');
      }
    } catch (error) {
      console.error('API health check failed:', error);
      this.connectionStatus.set('🔴 API connection failed');
      this.errorMessage.set('Backend API is not available. Please ensure the Flask server is running on port 5000.');
    }
  }

  private initializeSpeechRecognition(): void {
    if (typeof window === 'undefined') return;

    try {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      
      if (SpeechRecognition) {
        this.recognition = new SpeechRecognition();
        this.recognition.continuous = false;
        this.recognition.interimResults = true;
        this.recognition.lang = 'en-US';

        this.recognition.onstart = () => {
          console.log('🎤 Voice recognition started');
          this.isListening.set(true);
          this.currentTranscript.set('Listening...');
        };

        this.recognition.onresult = (event: any) => {
          let transcript = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            transcript += event.results[i][0].transcript;
          }
          this.currentTranscript.set(transcript);
          
          if (event.results[event.results.length - 1].isFinal) {
            this.messageText = transcript;
            this.currentTranscript.set('');
          }
        };

        this.recognition.onend = () => {
          console.log('🎤 Voice recognition ended');
          this.isListening.set(false);
          this.currentTranscript.set('');
        };

        this.recognition.onerror = (event: any) => {
          console.error('🎤 Voice recognition error:', event.error);
          this.isListening.set(false);
          this.currentTranscript.set('');
          this.errorMessage.set(`Voice recognition error: ${event.error}`);
        };
      } else {
        console.warn('Speech recognition not supported');
      }
    } catch (error) {
      console.error('Failed to initialize speech recognition:', error);
    }
  }

  private setupKeyboardShortcuts(): void {
    if (typeof window === 'undefined') return;

    document.addEventListener('keydown', (event) => {
      // Ctrl+D for debug toggle
      if (event.ctrlKey && event.key === 'd') {
        event.preventDefault();
        this.showDebug.update(show => !show);
      }
      
      // Ctrl+T for theme toggle
      if (event.ctrlKey && event.key === 't') {
        event.preventDefault();
        this.toggleTheme();
      }
      
      // Ctrl+V for voice toggle
      if (event.ctrlKey && event.key === 'v') {
        event.preventDefault();
        this.toggleVoiceInput();
      }
    });
  }

  // === MESSAGE HANDLING ===
  async sendMessage(): Promise<void> {
    const text = this.messageText.trim();
    
    if (!text || this.isLoading()) {
      return;
    }

    console.log('📤 Sending message:', text);

    // Clear any existing errors
    this.errorMessage.set('');
    
    // Create user message
    const userMessage: Message = {
      id: this.generateId(),
      content: text,
      role: 'user',
      timestamp: new Date()
    };

    // Add user message to chat
    this.messages.update(msgs => [...msgs, userMessage]);
    this.messageText = '';
    this.isLoading.set(true);

    try {
      // Send to API
      const response = await this.http.post<any>(this.apiUrl, { 
        message: text 
      }).toPromise();

      // Create assistant message
      const assistantMessage: Message = {
        id: this.generateId(),
        content: response.content || response.message || 'No response received',
        role: 'assistant',
        timestamp: new Date()
      };

      // Add assistant message to chat
      this.messages.update(msgs => [...msgs, assistantMessage]);
      
      console.log('✅ Message sent successfully');
      
    } catch (error) {
      console.error('❌ Failed to send message:', error);
      
      let errorMsg = 'Failed to send message. ';
      if (error instanceof HttpErrorResponse) {
        if (error.status === 0) {
          errorMsg += 'Please check if the API server is running.';
        } else {
          errorMsg += `Server error: ${error.status}`;
        }
      } else {
        errorMsg += 'Please try again.';
      }
      
      this.errorMessage.set(errorMsg);
    } finally {
      this.isLoading.set(false);
    }
  }

  // === VOICE FUNCTIONALITY ===
  toggleVoiceInput(): void {
    if (!this.recognition) {
      this.errorMessage.set('Voice recognition is not supported in your browser.');
      return;
    }

    if (this.isListening()) {
      this.recognition.stop();
    } else {
      this.recognition.start();
    }
  }

  // === THEME FUNCTIONALITY ===
  toggleTheme(): void {
    this.currentThemeIndex.update(index => (index + 1) % this.themes.length);
    console.log('🎨 Theme changed to:', this.currentTheme().name);
  }

  // === UTILITY METHODS ===
  canSendMessage(): boolean {
    return this.messageText.trim().length > 0 && !this.isLoading();
  }

  inputPlaceholder(): string {
    if (this.isLoading()) return 'Sending message...';
    if (this.isListening()) return 'Listening...';
    return 'Type your message here... (or use voice 🎤)';
  }

  formatTime(date: Date): string {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  generateId(): string {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
  }

  clearError(): void {
    this.errorMessage.set('');
  }

  // === STYLING METHODS ===
  containerStyle(): string {
    const theme = this.currentTheme();
    return `
      min-height: 100vh;
      background: ${theme.primary};
      padding: 20px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      max-width: 900px;
      margin: 0 auto;
    `;
  }

  titleStyle(): string {
    return `
      color: white;
      font-size: 2.5rem;
      margin: 0;
      font-weight: 300;
      text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
    `;
  }

  subtitleStyle(): string {
    return `
      color: rgba(255, 255, 255, 0.8);
      margin: 10px 0 0 0;
      font-size: 1.1rem;
    `;
  }

  themeButtonStyle(): string {
    const theme = this.currentTheme();
    return `
      background: ${theme.secondary};
      border: 1px solid rgba(255, 255, 255, 0.3);
      border-radius: 50%;
      width: 50px;
      height: 50px;
      font-size: 1.5rem;
      cursor: pointer;
      transition: all 0.3s ease;
      backdrop-filter: blur(10px);
    `;
  }

  statusStyle(): string {
    return `
      background: rgba(255, 255, 255, 0.1);
      padding: 10px 15px;
      border-radius: 10px;
      margin-bottom: 20px;
      text-align: center;
      color: white;
      font-weight: 500;
      backdrop-filter: blur(10px);
    `;
  }

  chatContainerStyle(): string {
    const theme = this.currentTheme();
    return `
      background: ${theme.background};
      border-radius: 15px;
      min-height: 400px;
      max-height: 500px;
      overflow-y: auto;
      padding: 20px;
      margin-bottom: 20px;
      border: 1px solid rgba(255, 255, 255, 0.1);
      backdrop-filter: blur(10px);
    `;
  }

  welcomeStyle(): string {
    return `
      text-align: center;
      color: rgba(255, 255, 255, 0.8);
      padding: 50px 20px;
      line-height: 1.6;
    `;
  }

  messageWrapperStyle(role: string): string {
    return `
      margin-bottom: 15px;
      display: flex;
      justify-content: ${role === 'user' ? 'flex-end' : 'flex-start'};
    `;
  }

  messageBubbleStyle(role: string): string {
    const isUser = role === 'user';
    const bg = isUser ? 'rgba(255, 255, 255, 0.2)' : 'rgba(255, 255, 255, 0.1)';
    return `
      max-width: 75%;
      padding: 12px 16px;
      border-radius: 18px;
      background: ${bg};
      color: white;
      border: 1px solid rgba(255, 255, 255, 0.1);
      word-wrap: break-word;
      backdrop-filter: blur(10px);
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    `;
  }

  messageHeaderStyle(): string {
    return `
      font-size: 0.8rem;
      opacity: 0.7;
      margin-bottom: 5px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    `;
  }

  messageContentStyle(): string {
    return `
      line-height: 1.4;
      white-space: pre-wrap;
    `;
  }

  timestampStyle(): string {
    return `
      font-size: 0.7rem;
      opacity: 0.5;
    `;
  }

  inputContainerStyle(): string {
    return `
      display: flex;
      gap: 10px;
      align-items: center;
      background: rgba(255, 255, 255, 0.1);
      padding: 15px;
      border-radius: 25px;
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.2);
    `;
  }

  voiceButtonStyle(): string {
    const theme = this.currentTheme();
    const bg = this.isListening() ? 'rgba(255, 0, 0, 0.3)' : theme.secondary;
    return `
      background: ${bg};
      border: 1px solid rgba(255, 255, 255, 0.3);
      border-radius: 50%;
      width: 50px;
      height: 50px;
      font-size: 1.2rem;
      cursor: pointer;
      transition: all 0.3s ease;
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
    `;
  }

  inputStyle(): string {
    return `
      flex: 1;
      padding: 15px 20px;
      border: none;
      border-radius: 25px;
      background: rgba(255, 255, 255, 0.1);
      color: white;
      font-size: 16px;
      border: 1px solid rgba(255, 255, 255, 0.2);
      outline: none;
      backdrop-filter: blur(10px);
    `;
  }

  sendButtonStyle(): string {
    const isDisabled = !this.canSendMessage();
    const opacity = isDisabled ? '0.5' : '1';
    const cursor = isDisabled ? 'not-allowed' : 'pointer';
    
    return `
      background: rgba(255, 255, 255, 0.2);
      color: white;
      border: 1px solid rgba(255, 255, 255, 0.3);
      border-radius: 25px;
      padding: 15px 25px;
      font-size: 1.2rem;
      cursor: ${cursor};
      transition: all 0.3s ease;
      opacity: ${opacity};
      font-weight: 600;
      min-width: 80px;
    `;
  }

  transcriptStyle(): string {
    return `
      background: rgba(0, 255, 0, 0.2);
      color: white;
      padding: 10px 15px;
      border-radius: 10px;
      margin-top: 10px;
      border: 1px solid rgba(0, 255, 0, 0.3);
      backdrop-filter: blur(10px);
    `;
  }

  errorStyle(): string {
    return `
      background: rgba(255, 0, 0, 0.2);
      color: white;
      padding: 10px 15px;
      border-radius: 10px;
      margin-top: 10px;
      border: 1px solid rgba(255, 0, 0, 0.3);
      backdrop-filter: blur(10px);
      display: flex;
      justify-content: space-between;
      align-items: center;
    `;
  }

  debugStyle(): string {
    return `
      background: rgba(0, 0, 0, 0.3);
      color: white;
      padding: 10px;
      border-radius: 10px;
      margin-top: 10px;
      font-family: monospace;
      font-size: 0.8rem;
      border: 1px solid rgba(255, 255, 255, 0.2);
    `;
  }

  typingStyle(): string {
    return `
      display: inline-block;
      animation: typing 1.5s infinite;
    `;
  }
}
