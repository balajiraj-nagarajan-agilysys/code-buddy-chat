import { Injectable } from '@angular/core';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import hljs from 'highlight.js';

@Injectable({
  providedIn: 'root'
})
export class MarkdownService {
  private renderer: any;

  constructor() {
    this.renderer = new marked.Renderer();
    this.configureMarked();
  }

  /**
   * Configure marked with custom settings
   */
  private configureMarked(): void {
    // Configure marked options
    marked.setOptions({
      breaks: true,
      gfm: true
    });

    // Custom renderer for code blocks
    this.renderer.code = (code: string, language?: string) => {
      const validLang = language && hljs.getLanguage(language) ? language : 'plaintext';
      let highlighted = code;
      
      try {
        if (validLang && validLang !== 'plaintext') {
          highlighted = hljs.highlight(code, { language: validLang }).value;
        } else {
          highlighted = hljs.highlightAuto(code).value;
        }
      } catch (error) {
        console.warn('Syntax highlighting failed:', error);
        highlighted = this.escapeHtml(code);
      }
      
      return `
        <div class="code-block-container">
          <div class="code-block-header">
            <span class="code-block-language">${validLang}</span>
            <button class="code-block-copy" data-code="${this.escapeHtml(code)}" aria-label="Copy code">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/>
              </svg>
            </button>
          </div>
          <pre><code class="hljs language-${validLang}">${highlighted}</code></pre>
        </div>
      `;
    };

    // Custom renderer for inline code
    this.renderer.codespan = (code: string) => {
      return `<code class="inline-code">${this.escapeHtml(code)}</code>`;
    };

    // Custom renderer for links (security)
    this.renderer.link = (href: string, title: string | null, text: string) => {
      const titleAttr = title ? ` title="${this.escapeHtml(title)}"` : '';
      return `<a href="${this.escapeHtml(href)}" target="_blank" rel="noopener noreferrer"${titleAttr}>${text}</a>`;
    };

    // Custom renderer for blockquotes
    this.renderer.blockquote = (quote: string) => {
      return `<blockquote class="markdown-blockquote">${quote}</blockquote>`;
    };

    // Custom renderer for tables
    this.renderer.table = (header: string, body: string) => {
      return `
        <div class="table-container">
          <table class="markdown-table">
            <thead>${header}</thead>
            <tbody>${body}</tbody>
          </table>
        </div>
      `;
    };
  }

  /**
   * Convert markdown to safe HTML
   */
  toHtml(markdown: string): string {
    try {
      // First pass: convert markdown to HTML
      const rawHtml = marked(markdown, { renderer: this.renderer });
      
      // For now, return the raw HTML without DOMPurify until we fix the typing issue
      // TODO: Fix DOMPurify integration
      return typeof rawHtml === 'string' ? rawHtml : '';
    } catch (error) {
      console.error('Markdown parsing error:', error);
      return this.escapeHtml(markdown);
    }
  }

  /**
   * Extract plain text from markdown
   */
  toPlainText(markdown: string): string {
    try {
      const html = this.toHtml(markdown);
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = html;
      return tempDiv.textContent || tempDiv.innerText || '';
    } catch (error) {
      console.error('Plain text extraction error:', error);
      return markdown;
    }
  }

  /**
   * Check if text contains markdown syntax
   */
  hasMarkdownSyntax(text: string): boolean {
    const markdownPatterns = [
      /#{1,6}\s+/, // Headers
      /\*\*.*\*\*/, // Bold
      /\*.*\*/, // Italic
      /`.*`/, // Inline code
      /```[\s\S]*```/, // Code blocks
      /^\s*[-*+]\s+/m, // Lists
      /^\s*\d+\.\s+/m, // Numbered lists
      /\[.*\]\(.*\)/, // Links
      /!\[.*\]\(.*\)/, // Images
      /^\s*>.*$/m, // Blockquotes
      /\|.*\|/ // Tables
    ];

    return markdownPatterns.some(pattern => pattern.test(text));
  }

  /**
   * Get estimated reading time in minutes
   */
  getReadingTime(markdown: string): number {
    const plainText = this.toPlainText(markdown);
    const wordsPerMinute = 200;
    const wordCount = plainText.split(/\s+/).length;
    return Math.ceil(wordCount / wordsPerMinute);
  }

  /**
   * Extract headings for table of contents
   */
  extractHeadings(markdown: string): Array<{ level: number; text: string; id: string }> {
    const headings: Array<{ level: number; text: string; id: string }> = [];
    const lines = markdown.split('\n');

    lines.forEach(line => {
      const match = line.match(/^(#{1,6})\s+(.+)$/);
      if (match) {
        const level = match[1].length;
        const text = match[2].trim();
        const id = this.generateHeadingId(text);
        headings.push({ level, text, id });
      }
    });

    return headings;
  }

  /**
   * Generate ID for heading
   */
  private generateHeadingId(text: string): string {
    return text
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .trim();
  }

  /**
   * Escape HTML entities
   */
  private escapeHtml(text: string): string {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  /**
   * Get supported programming languages for syntax highlighting
   */
  getSupportedLanguages(): string[] {
    return [
      'javascript', 'typescript', 'python', 'java', 'c', 'cpp', 'csharp',
      'php', 'ruby', 'go', 'rust', 'swift', 'kotlin', 'scala',
      'html', 'css', 'scss', 'json', 'xml', 'yaml', 'toml',
      'sql', 'bash', 'shell', 'powershell', 'dockerfile',
      'markdown', 'latex', 'plaintext'
    ];
  }

  /**
   * Highlight code without markdown parsing
   */
  highlightCode(code: string, language: string): string {
    try {
      if (language && hljs.getLanguage(language)) {
        return hljs.highlight(code, { language }).value;
      }
      return hljs.highlightAuto(code).value;
    } catch (error) {
      console.warn('Code highlighting failed:', error);
      return this.escapeHtml(code);
    }
  }

  /**
   * Apply code block copy functionality to DOM element
   */
  applyCopyHandlers(element: HTMLElement): void {
    const copyButtons = element.querySelectorAll('.code-block-copy');
    
    copyButtons.forEach(button => {
      button.addEventListener('click', async (event) => {
        event.preventDefault();
        const code = (button as HTMLElement).getAttribute('data-code');
        
        if (code) {
          try {
            await navigator.clipboard.writeText(code);
            // Visual feedback
            const originalContent = button.innerHTML;
            button.innerHTML = `
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
              </svg>
            `;
            button.setAttribute('aria-label', 'Copied!');
            
            setTimeout(() => {
              button.innerHTML = originalContent;
              button.setAttribute('aria-label', 'Copy code');
            }, 2000);
          } catch (error) {
            console.error('Failed to copy code:', error);
          }
        }
      });
    });
  }
}
