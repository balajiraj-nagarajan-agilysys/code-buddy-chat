import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Observable, from, of, throwError } from 'rxjs';
import { Conversation, AppSettings, Message } from '../types';

@Injectable({
  providedIn: 'root'
})
export class StorageService {
  private readonly DB_NAME = 'CodeBuffyDB';
  private readonly DB_VERSION = 1;
  private readonly CONVERSATIONS_STORE = 'conversations';
  private readonly SETTINGS_STORE = 'settings';
  private readonly MESSAGES_STORE = 'messages';
  
  private platformId = inject(PLATFORM_ID);
  private isBrowser = isPlatformBrowser(this.platformId);
  private db: IDBDatabase | null = null;

  constructor() {
    if (this.isBrowser) {
      this.initializeDB();
    }
  }

  /**
   * Initialize IndexedDB
   */
  private async initializeDB(): Promise<void> {
    if (!this.isBrowser) return;

    try {
      this.db = await this.openDB();
    } catch (error) {
      console.error('Failed to initialize IndexedDB:', error);
    }
  }

  /**
   * Open IndexedDB connection
   */
  private openDB(): Promise<IDBDatabase> {
    if (!this.isBrowser) {
      return Promise.reject(new Error('IndexedDB not available on server'));
    }

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.DB_NAME, this.DB_VERSION);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Create conversations store
        if (!db.objectStoreNames.contains(this.CONVERSATIONS_STORE)) {
          const conversationsStore = db.createObjectStore(this.CONVERSATIONS_STORE, { keyPath: 'id' });
          conversationsStore.createIndex('createdAt', 'createdAt', { unique: false });
          conversationsStore.createIndex('updatedAt', 'updatedAt', { unique: false });
        }

        // Create settings store
        if (!db.objectStoreNames.contains(this.SETTINGS_STORE)) {
          db.createObjectStore(this.SETTINGS_STORE, { keyPath: 'key' });
        }

        // Create messages store (for better query performance)
        if (!db.objectStoreNames.contains(this.MESSAGES_STORE)) {
          const messagesStore = db.createObjectStore(this.MESSAGES_STORE, { keyPath: 'id' });
          messagesStore.createIndex('conversationId', 'conversationId', { unique: false });
          messagesStore.createIndex('timestamp', 'timestamp', { unique: false });
        }
      };
    });
  }

  /**
   * Ensure database is ready
   */
  private async ensureDB(): Promise<IDBDatabase> {
    if (!this.db) {
      this.db = await this.openDB();
    }
    return this.db;
  }

  // Conversation operations

  /**
   * Save a conversation
   */
  saveConversation(conversation: Conversation): Observable<void> {
    return from(this.saveConversationAsync(conversation));
  }

  private async saveConversationAsync(conversation: Conversation): Promise<void> {
    const db = await this.ensureDB();
    const transaction = db.transaction([this.CONVERSATIONS_STORE], 'readwrite');
    const store = transaction.objectStore(this.CONVERSATIONS_STORE);
    
    return new Promise((resolve, reject) => {
      const request = store.put(conversation);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Get a conversation by ID
   */
  getConversation(id: string): Observable<Conversation | null> {
    return from(this.getConversationAsync(id));
  }

  private async getConversationAsync(id: string): Promise<Conversation | null> {
    const db = await this.ensureDB();
    const transaction = db.transaction([this.CONVERSATIONS_STORE], 'readonly');
    const store = transaction.objectStore(this.CONVERSATIONS_STORE);
    
    return new Promise((resolve, reject) => {
      const request = store.get(id);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Get all conversations
   */
  getAllConversations(): Observable<Conversation[]> {
    return from(this.getAllConversationsAsync());
  }

  private async getAllConversationsAsync(): Promise<Conversation[]> {
    const db = await this.ensureDB();
    const transaction = db.transaction([this.CONVERSATIONS_STORE], 'readonly');
    const store = transaction.objectStore(this.CONVERSATIONS_STORE);
    const index = store.index('updatedAt');
    
    return new Promise((resolve, reject) => {
      const request = index.getAll();
      request.onsuccess = () => {
        const conversations = request.result.sort((a, b) => 
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        );
        resolve(conversations);
      };
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Delete a conversation
   */
  deleteConversation(id: string): Observable<void> {
    return from(this.deleteConversationAsync(id));
  }

  private async deleteConversationAsync(id: string): Promise<void> {
    const db = await this.ensureDB();
    const transaction = db.transaction([this.CONVERSATIONS_STORE], 'readwrite');
    const store = transaction.objectStore(this.CONVERSATIONS_STORE);
    
    return new Promise((resolve, reject) => {
      const request = store.delete(id);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Search conversations
   */
  searchConversations(query: string): Observable<Conversation[]> {
    return from(this.searchConversationsAsync(query));
  }

  private async searchConversationsAsync(query: string): Promise<Conversation[]> {
    const conversations = await this.getAllConversationsAsync();
    const searchTerm = query.toLowerCase();
    
    return conversations.filter(conversation => 
      conversation.title.toLowerCase().includes(searchTerm) ||
      conversation.messages.some(message => 
        message.content.toLowerCase().includes(searchTerm)
      )
    );
  }

  // Settings operations

  /**
   * Save app settings
   */
  saveSettings(settings: AppSettings): Observable<void> {
    return from(this.saveSettingsAsync(settings));
  }

  private async saveSettingsAsync(settings: AppSettings): Promise<void> {
    const db = await this.ensureDB();
    const transaction = db.transaction([this.SETTINGS_STORE], 'readwrite');
    const store = transaction.objectStore(this.SETTINGS_STORE);
    
    return new Promise((resolve, reject) => {
      const request = store.put({ key: 'appSettings', value: settings });
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Get app settings
   */
  getSettings(): Observable<AppSettings | null> {
    return from(this.getSettingsAsync());
  }

  private async getSettingsAsync(): Promise<AppSettings | null> {
    const db = await this.ensureDB();
    const transaction = db.transaction([this.SETTINGS_STORE], 'readonly');
    const store = transaction.objectStore(this.SETTINGS_STORE);
    
    return new Promise((resolve, reject) => {
      const request = store.get('appSettings');
      request.onsuccess = () => resolve(request.result?.value || null);
      request.onerror = () => reject(request.error);
    });
  }

  // Import/Export operations

  /**
   * Export all data as JSON
   */
  exportData(): Observable<string> {
    return from(this.exportDataAsync());
  }

  private async exportDataAsync(): Promise<string> {
    const conversations = await this.getAllConversationsAsync();
    const settings = await this.getSettingsAsync();
    
    const exportData = {
      version: this.DB_VERSION,
      timestamp: new Date().toISOString(),
      conversations,
      settings
    };
    
    return JSON.stringify(exportData, null, 2);
  }

  /**
   * Import data from JSON
   */
  importData(jsonData: string): Observable<void> {
    return from(this.importDataAsync(jsonData));
  }

  private async importDataAsync(jsonData: string): Promise<void> {
    try {
      const data = JSON.parse(jsonData);
      
      if (!data.conversations || !Array.isArray(data.conversations)) {
        throw new Error('Invalid data format');
      }

      // Import conversations
      for (const conversation of data.conversations) {
        await this.saveConversationAsync(conversation);
      }

      // Import settings if available
      if (data.settings) {
        await this.saveSettingsAsync(data.settings);
      }
    } catch (error) {
      throw new Error(`Failed to import data: ${error}`);
    }
  }

  /**
   * Clear all data
   */
  clearAllData(): Observable<void> {
    return from(this.clearAllDataAsync());
  }

  private async clearAllDataAsync(): Promise<void> {
    const db = await this.ensureDB();
    const transaction = db.transaction([this.CONVERSATIONS_STORE, this.SETTINGS_STORE], 'readwrite');
    
    const conversationsStore = transaction.objectStore(this.CONVERSATIONS_STORE);
    const settingsStore = transaction.objectStore(this.SETTINGS_STORE);
    
    await Promise.all([
      new Promise<void>((resolve, reject) => {
        const request = conversationsStore.clear();
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
      }),
      new Promise<void>((resolve, reject) => {
        const request = settingsStore.clear();
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
      })
    ]);
  }

  /**
   * Get storage usage info
   */
  getStorageInfo(): Observable<{ used: number; available: number }> {
    return from(this.getStorageInfoAsync());
  }

  private async getStorageInfoAsync(): Promise<{ used: number; available: number }> {
    if ('storage' in navigator && 'estimate' in navigator.storage) {
      const estimate = await navigator.storage.estimate();
      return {
        used: estimate.usage || 0,
        available: estimate.quota || 0
      };
    }
    
    return { used: 0, available: 0 };
  }

  /**
   * Check if storage is available
   */
  isStorageAvailable(): boolean {
    if (!this.isBrowser) return false;

    try {
      return 'indexedDB' in window && indexedDB !== null;
    } catch {
      return false;
    }
  }
}
