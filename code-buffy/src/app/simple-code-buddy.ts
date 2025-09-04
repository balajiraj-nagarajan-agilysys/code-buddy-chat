import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

interface Message {
  id: string;
  content: string;
  role: 'user' | 'assistant';
  timestamp: Date;
}

@Component({
  selector: 'app-root',
  imports: [CommonModule, FormsModule],
  template: `
    <div style="min-height: 100vh; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 20px; font-family: Arial, sans-serif;">
      <div style="max-width: 800px; margin: 0 auto; background: rgba(255, 255, 255, 0.1); backdrop-filter: blur(10px); border-radius: 20px; padding: 30px;">
        
        <!-- Header -->
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: white; font-size: 2.5rem; margin: 0;">{{title()}}</h1>
          <p style="color: rgba(255, 255, 255, 0.8); margin: 10px 0 0 0;">Your AI Assistant</p>
        </div>

        <!-- Status -->
        @if (status()) {
          <div style="background: rgba(255, 255, 255, 0.1); color: white; padding: 10px; border-radius: 10px; margin-bottom: 20px; text-align: center;">
            {{ status() }}
          </div>
        }

        <!-- Chat Messages -->
        <div style="background: rgba(255, 255, 255, 0.05); border-radius: 15px; min-height: 400px; max-height: 500px; overflow-y: auto; padding: 20px; margin-bottom: 20px;">
          @if (messages().length === 0) {
            <div style="text-align: center; color: rgba(255, 255, 255, 0.6); padding: 50px 20px;">
              <h3>👋 Welcome to Code Buddy!</h3>
              <p>Send a message to start chatting with your AI assistant.</p>
            </div>
          }
          
          @for (message of messages(); track message.id) {
            <div style="margin-bottom: 15px; display: flex; justify-content: {{ message.role === 'user' ? 'flex-end' : 'flex-start' }};">
              <div style="
                max-width: 70%; 
                padding: 12px 16px; 
                border-radius: 18px; 
                background: {{ message.role === 'user' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(255, 255, 255, 0.1)' }};
                color: white;
                word-wrap: break-word;
              ">
                <div style="font-size: 0.8rem; opacity: 0.7; margin-bottom: 5px;">
                  {{ message.role === 'user' ? 'You' : 'Assistant' }} - {{ formatTime(message.timestamp) }}
                </div>
                <div>{{ message.content }}</div>
              </div>
            </div>
          }
          
          @if (isLoading()) {
            <div style="display: flex; justify-content: flex-start; margin-bottom: 15px;">
              <div style="
                padding: 12px 16px; 
                border-radius: 18px; 
                background: rgba(255, 255, 255, 0.1);
                color: white;
              ">
                <div style="font-size: 0.8rem; opacity: 0.7; margin-bottom: 5px;">Assistant</div>
                <div>🤔 Thinking...</div>
              </div>
            </div>
          }
        </div>

        <!-- Input Area -->
        <div style="display: flex; gap: 10px; align-items: center;">
          <input 
            [(ngModel)]="messageText" 
            (keyup.enter)="sendMessage()"
            placeholder="Type your message here..." 
            style="
              flex: 1; 
              padding: 15px 20px; 
              border: none; 
              border-radius: 25px; 
              background: rgba(255, 255, 255, 0.1); 
              color: white; 
              font-size: 16px;
              outline: none;
            "
            [disabled]="isLoading()"
          />
          
          <button 
            (click)="sendMessage()" 
            [disabled]="!canSend()"
            style="
              padding: 15px 25px; 
              background: {{ canSend() ? 'rgba(255, 255, 255, 0.2)' : 'rgba(255, 255, 255, 0.1)' }}; 
              color: white; 
              border: none; 
              border-radius: 25px; 
              cursor: {{ canSend() ? 'pointer' : 'not-allowed' }}; 
              font-weight: 600;
              opacity: {{ canSend() ? '1' : '0.5' }};
            "
          >
            {{ isLoading() ? '⏳ Sending...' : '📤 Send' }}
          </button>
        </div>

        <!-- Error Display -->
        @if (errorMessage()) {
          <div style="margin-top: 15px; padding: 10px 15px; background: rgba(255, 0, 0, 0.2); color: white; border-radius: 10px;">
            ❌ {{ errorMessage() }}
            <button (click)="clearError()" style="background: none; border: none; color: white; margin-left: 10px; cursor: pointer;">✖️</button>
          </div>
        }

        <!-- Test Buttons -->
        <div style="margin-top: 20px; display: flex; gap: 10px; justify-content: center;">
          <button 
            (click)="testAPI()" 
            style="padding: 10px 20px; background: rgba(0, 255, 0, 0.2); color: white; border: none; border-radius: 15px; cursor: pointer;"
          >
            🧪 Test API
          </button>
          <button 
            (click)="clearChat()" 
            style="padding: 10px 20px; background: rgba(255, 255, 0, 0.2); color: white; border: none; border-radius: 15px; cursor: pointer;"
          >
            🗑️ Clear Chat
          </button>
        </div>
      </div>
    </div>
  `
})
export class SimpleCodeBuddy {
  title = signal('Code Buddy - Simple');
  messageText = '';
  messages = signal<Message[]>([]);
  isLoading = signal(false);
  errorMessage = signal('');
  status = signal('');
  
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:5000/api/chat';

  constructor() {
    this.status.set('🟢 Application loaded successfully!');
    setTimeout(() => this.status.set(''), 3000);
  }

  canSend(): boolean {
    return this.messageText.trim().length > 0 && !this.isLoading();
  }

  async sendMessage(): Promise<void> {
    const text = this.messageText.trim();
    if (!text || this.isLoading()) return;

    console.log('📤 Sending message:', text);

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      content: text,
      role: 'user',
      timestamp: new Date()
    };

    this.messages.update(msgs => [...msgs, userMessage]);
    this.messageText = '';
    this.isLoading.set(true);
    this.errorMessage.set('');

    try {
      const response = await this.http.post<any>(this.apiUrl, { 
        message: text 
      }).toPromise();

      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: response.content || 'No response received',
        role: 'assistant',
        timestamp: new Date()
      };

      this.messages.update(msgs => [...msgs, botMessage]);
      console.log('✅ Response received');

    } catch (error: any) {
      console.error('❌ API Error:', error);
      this.errorMessage.set(`Failed to send message: ${error.message || 'Unknown error'}`);
    } finally {
      this.isLoading.set(false);
    }
  }

  async testAPI(): Promise<void> {
    this.status.set('🧪 Testing API connection...');
    
    try {
      const response = await this.http.get<any>('http://localhost:5000/api/health').toPromise();
      this.status.set(`✅ API Test Successful: ${response.status}`);
    } catch (error: any) {
      this.status.set(`❌ API Test Failed: ${error.message}`);
    }

    setTimeout(() => this.status.set(''), 5000);
  }

  clearChat(): void {
    this.messages.set([]);
    this.errorMessage.set('');
    this.status.set('🗑️ Chat cleared');
    setTimeout(() => this.status.set(''), 2000);
  }

  clearError(): void {
    this.errorMessage.set('');
  }

  formatTime(date: Date): string {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
}
