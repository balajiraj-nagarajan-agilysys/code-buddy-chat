import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, Subject, map, catchError, of } from 'rxjs';
import { ChatRequest, ChatResponse, StreamEvent, Message } from '../types';

@Injectable({
  providedIn: 'root'
})
export class ChatService {
  private http = inject(HttpClient);
  private apiBaseUrl = 'http://localhost:5000/api'; // Default to your Flask API
  
  private messageSubject = new Subject<Message>();
  public messages$ = this.messageSubject.asObservable();

  setApiBaseUrl(url: string): void {
    this.apiBaseUrl = url;
  }

  /**
   * Send a chat message with Server-Sent Events streaming
   * Falls back to REST API if SSE is not available
   */
  sendMessage(request: ChatRequest): Observable<Message> {
    // Use REST API for now (SSE with POST is complex)
    return this.sendMessageRest(request);
  }

  /**
   * Send message using Server-Sent Events for streaming response
   */
  private sendMessageStream(request: ChatRequest): Observable<Message> {
    return new Observable<Message>(observer => {
      const eventSource = new EventSource(`${this.apiBaseUrl}/chat/stream`);
      
      // Create initial message
      const messageId = this.generateMessageId();
      let streamingMessage: Message = {
        id: messageId,
        content: '',
        role: 'assistant',
        timestamp: new Date(),
        isStreaming: true,
        isComplete: false
      };

      eventSource.addEventListener('message', (event) => {
        try {
          const data = JSON.parse(event.data);
          streamingMessage.content += data.content || '';
          observer.next({ ...streamingMessage });
        } catch (error) {
          console.error('Error parsing SSE data:', error);
        }
      });

      eventSource.addEventListener('done', () => {
        streamingMessage.isStreaming = false;
        streamingMessage.isComplete = true;
        observer.next({ ...streamingMessage });
        observer.complete();
        eventSource.close();
      });

      eventSource.addEventListener('error', (error) => {
        console.error('SSE Error:', error);
        observer.error(error);
        eventSource.close();
      });

      // Send the initial POST request to start streaming
      this.http.post(`${this.apiBaseUrl}/chat/stream`, request).subscribe({
        error: (error) => {
          observer.error(error);
          eventSource.close();
        }
      });

      // Return cleanup function
      return () => {
        eventSource.close();
      };
    });
  }

  /**
   * Send message using REST API (fallback)
   */
  private sendMessageRest(request: ChatRequest): Observable<Message> {
    return this.http.post<ChatResponse>(`${this.apiBaseUrl}/chat`, request).pipe(
      map(response => ({
        id: response.messageId || this.generateMessageId(),
        content: response.response,
        role: 'assistant' as const,
        timestamp: new Date(),
        isStreaming: false,
        isComplete: true
      })),
      catchError(error => {
        console.error('REST API Error:', error);
        return of({
          id: this.generateMessageId(),
          content: 'Sorry, I encountered an error processing your request.',
          role: 'assistant' as const,
          timestamp: new Date(),
          isStreaming: false,
          isComplete: true
        });
      })
    );
  }

  /**
   * Check API health
   */
  checkHealth(): Observable<boolean> {
    return this.http.get(`${this.apiBaseUrl}/health`).pipe(
      map(() => true),
      catchError(() => of(false))
    );
  }

  /**
   * Create a user message
   */
  createUserMessage(content: string): Message {
    return {
      id: this.generateMessageId(),
      content,
      role: 'user',
      timestamp: new Date(),
      isStreaming: false,
      isComplete: true
    };
  }

  /**
   * Emit a message through the message stream
   */
  emitMessage(message: Message): void {
    this.messageSubject.next(message);
  }

  /**
   * Check if Server-Sent Events are supported
   */
  private isSSESupported(): boolean {
    return typeof EventSource !== 'undefined';
  }

  /**
   * Generate a unique message ID
   */
  private generateMessageId(): string {
    return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Retry logic for failed requests
   */
  retryRequest(request: ChatRequest, maxRetries = 3): Observable<Message> {
    let attempts = 0;
    
    const attemptRequest = (): Observable<Message> => {
      return this.sendMessage(request).pipe(
        catchError(error => {
          attempts++;
          if (attempts < maxRetries) {
            console.log(`Retrying request, attempt ${attempts}/${maxRetries}`);
            return attemptRequest();
          }
          throw error;
        })
      );
    };

    return attemptRequest();
  }
}
