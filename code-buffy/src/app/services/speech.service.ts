import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, Subject, BehaviorSubject, map } from 'rxjs';
import { SpeechConfig } from '../types';

@Injectable({
  providedIn: 'root'
})
export class SpeechService {
  private http = inject(HttpClient);
  
  // Speech recognition instance
  private recognition: any = null;
  private isListening = false;
  
  // Subjects for reactive streams
  private transcriptSubject = new Subject<string>();
  private finalTranscriptSubject = new Subject<string>();
  private listeningSubject = new BehaviorSubject<boolean>(false);
  private errorSubject = new Subject<string>();
  
  // Public observables
  public transcript$ = this.transcriptSubject.asObservable();
  public finalTranscript$ = this.finalTranscriptSubject.asObservable();
  public isListening$ = this.listeningSubject.asObservable();
  public error$ = this.errorSubject.asObservable();
  
  // Configuration
  private config: SpeechConfig = {
    enabled: true,
    language: 'en-US',
    continuous: true,
    interimResults: true,
    maxAlternatives: 1,
    googleCloudConfig: {
      projectId: process.env['GOOGLE_PROJECT_ID'] || ''
    }
  };

  constructor() {
    // Only initialize on browser side
    if (this.isBrowser()) {
      this.initializeSpeechRecognition();
    }
  }

  /**
   * Check if running in browser environment
   */
  private isBrowser(): boolean {
    return typeof window !== 'undefined' && typeof navigator !== 'undefined';
  }

  /**
   * Initialize speech recognition with fallback support
   */
  private initializeSpeechRecognition(): void {
    if (!this.isBrowser()) {
      console.log('Speech service: Running on server, skipping initialization');
      return;
    }

    // Check for Web Speech API support
    const SpeechRecognition = (window as any).SpeechRecognition || 
                             (window as any).webkitSpeechRecognition;
    
    if (SpeechRecognition) {
      this.recognition = new SpeechRecognition();
      this.setupWebSpeechAPI();
    } else {
      console.warn('Web Speech API not supported. Will use Google Cloud STT via proxy.');
    }
  }

  /**
   * Setup Web Speech API configuration
   */
  private setupWebSpeechAPI(): void {
    if (!this.recognition) return;

    this.recognition.continuous = this.config.continuous;
    this.recognition.interimResults = this.config.interimResults;
    this.recognition.lang = this.config.language;
    this.recognition.maxAlternatives = this.config.maxAlternatives;

    // Event handlers
    this.recognition.onstart = () => {
      this.isListening = true;
      this.listeningSubject.next(true);
      console.log('Speech recognition started');
    };

    this.recognition.onend = () => {
      this.isListening = false;
      this.listeningSubject.next(false);
      console.log('Speech recognition ended');
    };

    this.recognition.onresult = (event: any) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          interimTranscript += transcript;
        }
      }

      if (interimTranscript) {
        this.transcriptSubject.next(interimTranscript);
      }

      if (finalTranscript) {
        this.finalTranscriptSubject.next(finalTranscript);
      }
    };

    this.recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      this.errorSubject.next(`Speech recognition error: ${event.error}`);
      this.stop();
    };

    this.recognition.onnomatch = () => {
      console.log('No speech was recognized');
      this.errorSubject.next('No speech was recognized');
    };
  }

  /**
   * Start speech recognition
   */
  start(): void {
    if (!this.isBrowser()) {
      console.warn('Speech recognition not available on server');
      this.errorSubject.next('Speech recognition not available on server');
      return;
    }

    if (!this.config.enabled) {
      console.warn('Speech recognition is disabled');
      return;
    }

    if (this.isListening) {
      console.warn('Speech recognition is already active');
      return;
    }

    if (this.recognition) {
      // Use Web Speech API
      try {
        this.recognition.start();
      } catch (error) {
        console.error('Error starting speech recognition:', error);
        this.errorSubject.next('Failed to start speech recognition');
      }
    } else {
      // Fallback to Google Cloud STT via proxy
      this.startGoogleCloudSTT();
    }
  }

  /**
   * Stop speech recognition
   */
  stop(): void {
    if (this.recognition && this.isListening) {
      this.recognition.stop();
    }
    
    this.isListening = false;
    this.listeningSubject.next(false);
  }

  /**
   * Toggle speech recognition
   */
  toggle(): void {
    if (this.isListening) {
      this.stop();
    } else {
      this.start();
    }
  }

  /**
   * Update speech configuration
   */
  updateConfig(config: Partial<SpeechConfig>): void {
    this.config = { ...this.config, ...config };
    
    if (this.recognition) {
      this.recognition.lang = this.config.language;
      this.recognition.continuous = this.config.continuous;
      this.recognition.interimResults = this.config.interimResults;
      this.recognition.maxAlternatives = this.config.maxAlternatives;
    }
  }

  /**
   * Get current configuration
   */
  getConfig(): SpeechConfig {
    return { ...this.config };
  }

  /**
   * Check if speech recognition is supported
   */
  isSupported(): boolean {
    if (!this.isBrowser()) {
      return false;
    }
    
    const SpeechRecognition = (window as any).SpeechRecognition || 
                             (window as any).webkitSpeechRecognition;
    return !!SpeechRecognition || !!this.config.googleCloudConfig?.projectId;
  }

  /**
   * Get supported languages (simplified list)
   */
  getSupportedLanguages(): Array<{ code: string; name: string }> {
    return [
      { code: 'en-US', name: 'English (US)' },
      { code: 'en-GB', name: 'English (UK)' },
      { code: 'es-ES', name: 'Spanish' },
      { code: 'fr-FR', name: 'French' },
      { code: 'de-DE', name: 'German' },
      { code: 'it-IT', name: 'Italian' },
      { code: 'pt-BR', name: 'Portuguese (Brazil)' },
      { code: 'ru-RU', name: 'Russian' },
      { code: 'ja-JP', name: 'Japanese' },
      { code: 'ko-KR', name: 'Korean' },
      { code: 'zh-CN', name: 'Chinese (Simplified)' },
      { code: 'hi-IN', name: 'Hindi' }
    ];
  }

  /**
   * Google Cloud Speech-to-Text via proxy (fallback)
   */
  private startGoogleCloudSTT(): void {
    if (!this.config.googleCloudConfig?.projectId) {
      this.errorSubject.next('Google Cloud STT not configured');
      return;
    }

    // This would require a more complex implementation with audio streaming
    // For now, we'll just indicate that it's not available
    this.errorSubject.next('Google Cloud STT proxy not implemented yet. Please use Web Speech API.');
  }

  /**
   * Send audio data to Google Cloud STT proxy
   */
  sendAudioToProxy(audioBlob: Blob): Observable<string> {
    const formData = new FormData();
    formData.append('audio', audioBlob);
    formData.append('language', this.config.language);

    return this.http.post<{ transcript: string }>('/api/speech', formData)
      .pipe(
        map(response => response.transcript || '')
      );
  }

  /**
   * Test microphone access
   */
  async testMicrophone(): Promise<boolean> {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach(track => track.stop());
      return true;
    } catch (error) {
      console.error('Microphone access denied:', error);
      return false;
    }
  }

  /**
   * Request microphone permission
   */
  async requestMicrophonePermission(): Promise<boolean> {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach(track => track.stop());
      return true;
    } catch (error) {
      console.error('Microphone permission denied:', error);
      this.errorSubject.next('Microphone permission is required for voice input');
      return false;
    }
  }
}
