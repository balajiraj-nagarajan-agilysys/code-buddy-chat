import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ThemeService } from './services/theme.service';
import { ChatService } from './services/chat.service';
import { StorageService } from './services/storage.service';
import { SpeechService } from './services/speech.service';
import { Conversation, ToastMessage, AppSettings, Theme, Message } from './types';

@Component({
  selector: 'app-root',
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  protected readonly title = signal('Code Buddy');
  
  // Inject services
  themeService = inject(ThemeService);
  chatService = inject(ChatService);
  storageService = inject(StorageService);
  speechService = inject(SpeechService);

  // Component state
  currentConversation = signal<Conversation | null>(null);
  isSettingsPanelOpen = signal(false);
  isSidebarHidden = signal(false);
  toasts = signal<ToastMessage[]>([]);
  messages = signal<Message[]>([]);
  isLoading = signal(false);
  isListening = signal(false);
  currentTranscript = signal('');
  messageText = '';
  
  ngOnInit() {
    this.initializeApp();
    this.setupSpeechService();
  }

  /**
   * Initialize the application
   */
  private async initializeApp(): Promise<void> {
    try {
      console.log('Initializing Code Buddy app...');
      
      // Check if running in browser
      if (typeof window === 'undefined') {
        console.log('Running on server, skipping browser-specific initialization');
        return;
      }

      // Check API health
      this.chatService.checkHealth().subscribe({
        next: (isHealthy) => {
          console.log('API health check result:', isHealthy);
          if (isHealthy) {
            this.showToast('success', 'Connected', 'API connection established');
          } else {
            this.showToast('warning', 'API Offline', 'Backend API is not available');
          }
        },
        error: (error) => {
          console.error('API health check failed:', error);
          this.showToast('error', 'Connection Error', 'Failed to connect to API');
        }
      });

    } catch (error) {
      console.error('App initialization failed:', error);
      this.showToast('error', 'Initialization Error', 'Failed to initialize application');
    }
  }

  /**
   * Setup speech service subscriptions
   */
  private setupSpeechService(): void {
    console.log('Setting up speech service...');
    
    // Check if running in browser
    if (typeof window === 'undefined') {
      console.log('Running on server, skipping speech service setup');
      return;
    }
    
    try {
      // Subscribe to listening state
      this.speechService.isListening$.subscribe(listening => {
        console.log('Speech listening state changed:', listening);
        this.isListening.set(listening);
      });

      // Subscribe to transcript updates
      this.speechService.transcript$.subscribe(transcript => {
        console.log('Transcript update:', transcript);
        this.currentTranscript.set(transcript);
      });

      // Subscribe to final transcript
      this.speechService.finalTranscript$.subscribe(finalTranscript => {
        console.log('Final transcript:', finalTranscript);
        if (finalTranscript.trim()) {
          this.messageText = finalTranscript;
          this.currentTranscript.set('');
          this.showToast('success', 'Voice Input', 'Voice message captured');
        }
      });

      // Subscribe to speech errors
      this.speechService.error$.subscribe(error => {
        console.error('Speech error:', error);
        this.showToast('error', 'Speech Error', error);
        this.isListening.set(false);
      });
    } catch (error) {
      console.error('Failed to setup speech service:', error);
    }
  }

  /**
   * Send a message
   */
  sendMessage(): void {
    console.log('=== SEND MESSAGE CALLED ===');
    console.log('Message text:', this.messageText);
    console.log('Is loading:', this.isLoading());
    
    const text = this.messageText?.trim() || '';
    
    if (!text) {
      console.log('No message text provided');
      this.showToast('warning', 'Empty Message', 'Please enter a message before sending.');
      return;
    }
    
    if (this.isLoading()) {
      console.log('Already loading, ignoring request');
      return;
    }

    console.log('Proceeding to send message:', text);

    // Create user message
    const userMessage: Message = {
      id: this.generateId(),
      content: text,
      role: 'user',
      timestamp: new Date(),
      isStreaming: false,
      isComplete: true
    };
    
    // Add user message to chat
    this.addMessage(userMessage);
    
    // Clear input and set loading
    this.messageText = '';
    this.currentTranscript.set('');
    this.isLoading.set(true);

    console.log('Calling chat service with:', { message: text });

    // Send to API
    this.chatService.sendMessage({ message: text }).subscribe({
      next: (response) => {
        console.log('Received response from API:', response);
        this.addMessage(response);
        this.isLoading.set(false);
        this.showToast('success', 'Message Sent', 'Response received successfully');
      },
      error: (error) => {
        console.error('Chat error:', error);
        this.isLoading.set(false);
        this.showToast('error', 'Chat Error', 'Failed to send message. Please try again.');
        
        // Add error message
        const errorMessage: Message = {
          id: this.generateId(),
          content: 'Sorry, I encountered an error processing your request. Please make sure the Flask API is running and try again.',
          role: 'assistant',
          timestamp: new Date(),
          isStreaming: false,
          isComplete: true
        };
        this.addMessage(errorMessage);
      }
    });
  }

  /**
   * Add message to the list
   */
  private addMessage(message: Message): void {
    const currentMessages = this.messages();
    this.messages.set([...currentMessages, message]);
  }

  /**
   * Toggle voice input
   */
  toggleVoiceInput(): void {
    console.log('=== TOGGLE VOICE INPUT ===');
    console.log('Current listening state:', this.isListening());
    console.log('Speech service supported:', this.speechService.isSupported());
    
    // Check if running in browser
    if (typeof window === 'undefined') {
      console.log('Running on server, voice input not available');
      this.showToast('warning', 'Voice Not Available', 'Voice input is not available on server side');
      return;
    }
    
    if (this.isListening()) {
      console.log('Stopping voice input');
      this.speechService.stop();
      this.showToast('info', 'Voice Input', 'Voice input stopped');
    } else {
      if (this.speechService.isSupported()) {
        console.log('Starting voice input');
        try {
          this.speechService.start();
          this.showToast('info', 'Voice Input', 'Listening... Speak now');
        } catch (error) {
          console.error('Error starting voice input:', error);
          this.showToast('error', 'Voice Error', 'Failed to start voice input');
        }
      } else {
        console.log('Voice input not supported');
        this.showToast('warning', 'Voice Not Supported', 'Voice input is not supported in this browser');
      }
    }
  }

  /**
   * Handle keyboard events
   */
  onKeyDown(event: KeyboardEvent): void {
    console.log('Key pressed:', event.key, 'Ctrl:', event.ctrlKey, 'Meta:', event.metaKey);
    
    if (event.key === 'Enter') {
      if (event.ctrlKey || event.metaKey) {
        // Ctrl+Enter or Cmd+Enter to send
        event.preventDefault();
        console.log('Ctrl+Enter detected, sending message');
        this.sendMessage();
      } else if (!event.shiftKey) {
        // Plain Enter without Shift also sends (prevent default textarea behavior)
        event.preventDefault();
        console.log('Enter detected, sending message');
        this.sendMessage();
      }
      // Shift+Enter allows new line (default textarea behavior)
    }
  }

  /**
   * Format message content (basic HTML support)
   */
  formatMessage(content: string): string {
    // Simple formatting - convert code blocks and inline code
    return content
      .replace(/```([\s\S]*?)```/g, '<pre class="bg-black/20 p-2 rounded text-xs overflow-x-auto"><code>$1</code></pre>')
      .replace(/`([^`]+)`/g, '<code class="bg-black/20 px-1 rounded text-xs">$1</code>')
      .replace(/\n/g, '<br>');
  }

  /**
   * Copy message content to clipboard
   */
  async copyMessage(content: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(content);
      this.showToast('success', 'Copied', 'Message copied to clipboard');
    } catch (error) {
      console.error('Failed to copy:', error);
      this.showToast('error', 'Copy Failed', 'Failed to copy message');
    }
  }

  /**
   * Track function for messages
   */
  trackMessage(index: number, message: Message): string {
    return message.id;
  }

  /**
   * Generate unique ID
   */
  private generateId(): string {
    return `id_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Toggle theme
   */
  toggleTheme(): void {
    console.log('=== TOGGLE THEME ===');
    try {
      this.themeService.toggleTheme();
      this.showToast('success', 'Theme Changed', 'Theme toggled successfully');
    } catch (error) {
      console.error('Error toggling theme:', error);
      this.showToast('error', 'Theme Error', 'Failed to toggle theme');
    }
  }

  /**
   * Handle theme change
   */
  onThemeChange(theme: Theme): void {
    console.log('Theme change requested:', theme);
    try {
      this.themeService.setTheme(theme);
      this.showToast('info', 'Theme Changed', `Switched to ${theme} theme`);
    } catch (error) {
      console.error('Error changing theme:', error);
      this.showToast('error', 'Theme Error', 'Failed to change theme');
    }
  }

  /**
   * Handle settings panel toggle
   */
  onSettingsToggle(): void {
    this.isSettingsPanelOpen.set(!this.isSettingsPanelOpen());
  }

  /**
   * Show toast notification
   */
  showToast(type: ToastMessage['type'], title: string, message: string, duration = 5000): void {
    const toast: ToastMessage = {
      id: this.generateToastId(),
      type,
      title,
      message,
      duration
    };

    const currentToasts = this.toasts();
    this.toasts.set([...currentToasts, toast]);

    // Auto-dismiss toast
    setTimeout(() => {
      this.dismissToast(toast.id);
    }, duration);
  }

  /**
   * Dismiss toast notification
   */
  dismissToast(toastId: string): void {
    const currentToasts = this.toasts();
    this.toasts.set(currentToasts.filter(toast => toast.id !== toastId));
  }

  /**
   * Get CSS classes for toast
   */
  getToastClasses(toast: ToastMessage): string {
    const baseClasses = 'toast backdrop-blur-md rounded-lg p-4 text-white shadow-lg animate-slide-in';
    const typeClasses = {
      success: 'bg-green-500/80',
      error: 'bg-red-500/80',
      warning: 'bg-yellow-500/80',
      info: 'bg-blue-500/80'
    };
    return `${baseClasses} ${typeClasses[toast.type]}`;
  }

  /**
   * Track function for toasts
   */
  trackToast(index: number, toast: ToastMessage): string {
    return toast.id;
  }

  /**
   * Generate unique toast ID
   */
  private generateToastId(): string {
    return `toast_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Debug test function
   */
  debugTest(): void {
    console.log('=== DEBUG TEST ===');
    console.log('Current state:');
    console.log('- Messages:', this.messages());
    console.log('- Is loading:', this.isLoading());
    console.log('- Is listening:', this.isListening());
    console.log('- Message text:', this.messageText);
    
    // Test toast
    this.showToast('info', 'Debug Test', 'Debug function called successfully');
    
    // Test message sending with a sample message
    this.messageText = 'Hello, this is a debug test message!';
    this.sendMessage();
  }
}
