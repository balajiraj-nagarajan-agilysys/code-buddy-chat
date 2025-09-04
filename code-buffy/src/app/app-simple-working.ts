import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { inject } from '@angular/core';

interface Message {
  content: string;
  role: 'user' | 'assistant';
  timestamp: Date;
}

@Component({
  selector: 'app-root',
  imports: [CommonModule, FormsModule],
  template: `
    <div style="min-height: 100vh; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 20px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
      <div style="max-width: 800px; margin: 0 auto; background: rgba(255, 255, 255, 0.1); backdrop-filter: blur(10px); border-radius: 20px; padding: 30px; box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);">
        
        <!-- Header -->
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: white; font-size: 2.5rem; margin: 0; font-weight: 300;">{{title()}}</h1>
          <p style="color: rgba(255, 255, 255, 0.8); margin: 10px 0 0 0;">Your AI Assistant</p>
        </div>

        <!-- Chat Messages -->
        <div style="background: rgba(255, 255, 255, 0.05); border-radius: 15px; min-height: 400px; max-height: 500px; overflow-y: auto; padding: 20px; margin-bottom: 20px; border: 1px solid rgba(255, 255, 255, 0.1);">
          @if (messages().length === 0) {
            <div style="text-align: center; color: rgba(255, 255, 255, 0.6); padding: 50px 20px;">
              Welcome! Send a message to start chatting.
            </div>
          }
          
          @for (message of messages(); track $index) {
            <div style="margin-bottom: 15px; display: flex; justify-content: {{ message.role === 'user' ? 'flex-end' : 'flex-start' }};">
              <div style="
                max-width: 70%; 
                padding: 12px 16px; 
                border-radius: 18px; 
                background: {{ message.role === 'user' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(255, 255, 255, 0.1)' }};
                color: white;
                border: 1px solid rgba(255, 255, 255, 0.1);
                word-wrap: break-word;
              ">
                <div style="font-size: 0.8rem; opacity: 0.7; margin-bottom: 5px;">
                  {{ message.role === 'user' ? 'You' : 'Assistant' }}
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
                border: 1px solid rgba(255, 255, 255, 0.1);
              ">
                <div style="font-size: 0.8rem; opacity: 0.7; margin-bottom: 5px;">Assistant</div>
                <div>Thinking...</div>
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
              border: 1px solid rgba(255, 255, 255, 0.2);
            "
            [disabled]="isLoading()"
          />
          
          <button 
            (click)="sendMessage()" 
            [disabled]="isLoading() || !messageText.trim()"
            style="
              padding: 15px 25px; 
              background: rgba(255, 255, 255, 0.2); 
              color: white; 
              border: none; 
              border-radius: 25px; 
              cursor: pointer; 
              font-weight: 600;
              border: 1px solid rgba(255, 255, 255, 0.3);
              transition: all 0.3s ease;
            "
          >
            {{ isLoading() ? 'Sending...' : 'Send' }}
          </button>
        </div>

        <!-- Status -->
        @if (errorMessage()) {
          <div style="margin-top: 15px; padding: 10px 15px; background: rgba(255, 0, 0, 0.2); color: white; border-radius: 10px; border: 1px solid rgba(255, 0, 0, 0.3);">
            {{ errorMessage() }}
          </div>
        }
      </div>
    </div>
  `
})
export class App {
  title = signal('Code Buddy');
  messages = signal<Message[]>([]);
  messageText = '';
  isLoading = signal(false);
  errorMessage = signal('');
  
  private http = inject(HttpClient);

  sendMessage(): void {
    const text = this.messageText.trim();
    if (!text || this.isLoading()) return;

    // Add user message
    const userMessage: Message = {
      content: text,
      role: 'user',
      timestamp: new Date()
    };

    this.messages.update(msgs => [...msgs, userMessage]);
    this.messageText = '';
    this.isLoading.set(true);
    this.errorMessage.set('');

    // Send to API
    this.http.post<any>('http://localhost:5000/api/chat', { message: text })
      .subscribe({
        next: (response) => {
          const assistantMessage: Message = {
            content: response.content || response.message || 'No response received',
            role: 'assistant',
            timestamp: new Date()
          };
          this.messages.update(msgs => [...msgs, assistantMessage]);
          this.isLoading.set(false);
        },
        error: (error) => {
          console.error('Chat error:', error);
          this.errorMessage.set('Failed to send message. Please try again.');
          this.isLoading.set(false);
        }
      });
  }
}
