export interface Message {
  id: string;
  content: string;
  role: 'user' | 'assistant';
  timestamp: Date;
  isStreaming?: boolean;
  isComplete?: boolean;
  metadata?: {
    model?: string;
    tokens?: number;
    duration?: number;
  };
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: Date;
  updatedAt: Date;
  settings?: ConversationSettings;
}

export interface ConversationSettings {
  model?: string;
  temperature?: number;
  maxTokens?: number;
  systemPrompt?: string;
}

export interface StreamEvent {
  type: 'message' | 'done' | 'error';
  data: any;
}

export interface ChatRequest {
  message: string;
  conversationId?: string;
  settings?: ConversationSettings;
}

export interface ChatResponse {
  response: string;
  conversationId: string;
  messageId: string;
}

export interface SpeechConfig {
  enabled: boolean;
  language: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  googleCloudConfig?: {
    projectId: string;
    keyFilename?: string;
  };
}

export interface AppSettings {
  theme: 'glass' | 'light' | 'dark' | 'high-contrast';
  apiBaseUrl: string;
  speechConfig: SpeechConfig;
  hotkeysEnabled: boolean;
  autoSave: boolean;
  soundEnabled: boolean;
}

export interface PromptTemplate {
  id: string;
  name: string;
  description: string;
  template: string;
  category: 'debug' | 'refactor' | 'explain' | 'optimize' | 'custom';
  variables?: string[];
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  duration?: number;
}

export type Theme = 'glass' | 'light' | 'dark' | 'high-contrast';

export interface ThemeConfig {
  name: string;
  label: string;
  colors: {
    primary: string;
    secondary: string;
    background: string;
    surface: string;
    text: string;
    border: string;
  };
  glassmorphism?: boolean;
}
