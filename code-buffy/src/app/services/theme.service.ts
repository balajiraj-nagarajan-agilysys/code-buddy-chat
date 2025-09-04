import { Injectable, signal, effect, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Theme, ThemeConfig } from '../types';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private readonly THEME_STORAGE_KEY = 'code-buffy-theme';
  private platformId = inject(PLATFORM_ID);
  private isBrowser = isPlatformBrowser(this.platformId);
  
  // Theme signal for reactive updates
  public currentTheme = signal<Theme>('glass');

  // Available theme configurations
  public readonly themes: Record<Theme, ThemeConfig> = {
    glass: {
      name: 'glass',
      label: 'Glass',
      colors: {
        primary: '#f39333',
        secondary: '#667eea',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        surface: 'rgba(255, 255, 255, 0.1)',
        text: 'rgba(255, 255, 255, 0.9)',
        border: 'rgba(255, 255, 255, 0.2)'
      },
      glassmorphism: true
    },
    light: {
      name: 'light',
      label: 'Light',
      colors: {
        primary: '#f17518',
        secondary: '#3b82f6',
        background: '#ffffff',
        surface: '#f9fafb',
        text: '#111827',
        border: '#e5e7eb'
      },
      glassmorphism: false
    },
    dark: {
      name: 'dark',
      label: 'Dark',
      colors: {
        primary: '#f39333',
        secondary: '#60a5fa',
        background: '#111827',
        surface: '#1f2937',
        text: '#f9fafb',
        border: '#374151'
      },
      glassmorphism: false
    },
    'high-contrast': {
      name: 'high-contrast',
      label: 'High Contrast',
      colors: {
        primary: '#ffff00',
        secondary: '#00ffff',
        background: '#000000',
        surface: '#000000',
        text: '#ffffff',
        border: '#ffffff'
      },
      glassmorphism: false
    }
  };

  constructor() {
    // Only load theme on client side
    if (this.isBrowser) {
      this.loadTheme();

      // Apply theme changes to DOM
      effect(() => {
        this.applyTheme(this.currentTheme());
      });
    }
  }

  /**
   * Set the current theme
   */
  setTheme(theme: Theme): void {
    this.currentTheme.set(theme);
    if (this.isBrowser) {
      this.saveTheme(theme);
    }
  }

  /**
   * Get the current theme configuration
   */
  getCurrentThemeConfig(): ThemeConfig {
    return this.themes[this.currentTheme()];
  }

  /**
   * Toggle between themes (for keyboard shortcut)
   */
  toggleTheme(): void {
    const themes: Theme[] = ['glass', 'light', 'dark', 'high-contrast'];
    const currentIndex = themes.indexOf(this.currentTheme());
    const nextIndex = (currentIndex + 1) % themes.length;
    this.setTheme(themes[nextIndex]);
  }

  /**
   * Check if current theme supports glassmorphism
   */
  isGlassmorphismEnabled(): boolean {
    return this.getCurrentThemeConfig().glassmorphism || false;
  }

  /**
   * Get theme-specific CSS classes
   */
  getThemeClasses(): string[] {
    const theme = this.currentTheme();
    const classes = [`theme-${theme}`];
    
    if (this.isGlassmorphismEnabled()) {
      classes.push('glassmorphism-enabled');
    }
    
    return classes;
  }

  /**
   * Apply theme to document
   */
  private applyTheme(theme: Theme): void {
    if (!this.isBrowser) return;

    const body = document.body;
    const config = this.themes[theme];

    // Remove all theme classes
    Object.keys(this.themes).forEach(t => {
      body.classList.remove(`theme-${t}`);
    });

    // Add current theme class
    body.classList.add(`theme-${theme}`);

    // Set CSS custom properties
    const root = document.documentElement;
    root.style.setProperty('--theme-primary', config.colors.primary);
    root.style.setProperty('--theme-secondary', config.colors.secondary);
    root.style.setProperty('--theme-background', config.colors.background);
    root.style.setProperty('--theme-surface', config.colors.surface);
    root.style.setProperty('--theme-text', config.colors.text);
    root.style.setProperty('--theme-border', config.colors.border);

    // Update meta theme-color for mobile browsers
    this.updateMetaThemeColor(config.colors.primary);
  }

  /**
   * Update meta theme-color for mobile browsers
   */
  private updateMetaThemeColor(color: string): void {
    if (!this.isBrowser) return;

    let metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (!metaThemeColor) {
      metaThemeColor = document.createElement('meta');
      metaThemeColor.setAttribute('name', 'theme-color');
      document.head.appendChild(metaThemeColor);
    }
    metaThemeColor.setAttribute('content', color);
  }

  /**
   * Save theme to localStorage
   */
  private saveTheme(theme: Theme): void {
    if (!this.isBrowser) return;

    try {
      localStorage.setItem(this.THEME_STORAGE_KEY, theme);
    } catch (error) {
      console.warn('Failed to save theme to localStorage:', error);
    }
  }

  /**
   * Load theme from localStorage
   */
  private loadTheme(): void {
    if (!this.isBrowser) return;

    try {
      const savedTheme = localStorage.getItem(this.THEME_STORAGE_KEY) as Theme;
      if (savedTheme && savedTheme in this.themes) {
        this.currentTheme.set(savedTheme);
      } else {
        // Detect system preference if no saved theme
        this.detectSystemTheme();
      }
    } catch (error) {
      console.warn('Failed to load theme from localStorage:', error);
      this.detectSystemTheme();
    }
  }

  /**
   * Detect system theme preference
   */
  private detectSystemTheme(): void {
    if (!this.isBrowser) return;

    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      this.currentTheme.set('dark');
    } else {
      this.currentTheme.set('light');
    }
  }

  /**
   * Listen for system theme changes
   */
  listenForSystemThemeChanges(): void {
    if (!this.isBrowser) return;

    if (window.matchMedia) {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      mediaQuery.addEventListener('change', (e) => {
        // Only auto-switch if user hasn't manually set a theme
        const savedTheme = localStorage.getItem(this.THEME_STORAGE_KEY);
        if (!savedTheme) {
          this.setTheme(e.matches ? 'dark' : 'light');
        }
      });
    }
  }
}
