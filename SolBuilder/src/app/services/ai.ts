import { inject, Injectable } from '@angular/core';
import { OpenAI } from 'openai';
import { TauriStoreService } from './tauri-store';
import { environment } from '../../environments/environment';

interface ScriptAnalysisResult {
  isHarmful: boolean;
  reasons: string[];
}

interface LogAnalysisResult {
  summary: string;
  issues: string[];
  suggestions: string[];
}

interface AIError {
  code: string;
  message: string;
  details?: unknown;
}

@Injectable({
  providedIn: 'root'
})
export class AIService {
  private readonly tauriStore = inject(TauriStoreService);
  private client: OpenAI | null = null;
  private apiKey: string | null = null;
  private isInitialized = false;

  /**
   * Initialize the AI service with configuration
   */
  async init(): Promise<void> {
    try {
      const openAIKey = await this.tauriStore.getItem('openAIKey') as string;

      if (!openAIKey) {
        throw new Error('OpenAI API key missing in configuration');
      }

      const isValidKey = await this.validateKey(openAIKey);
      if (!isValidKey) {
        throw new Error('Invalid OpenAI API key');
      }

      this.apiKey = openAIKey;
      this.client = new OpenAI({
        apiKey: openAIKey,
        dangerouslyAllowBrowser: true // Safe for user-owned keys
      });

      this.isInitialized = true;

      if (environment.enableDebug) {
        console.log('AI Service initialized successfully');
      }
    } catch (error) {
      this.handleError('Failed to initialize AI service', error);
      throw error;
    }
  }

  /**
   * Analyze script for security threats
   */
  async analyzeScript(script: string): Promise<ScriptAnalysisResult> {
    if (!this.isInitialized) {
      await this.init();
    }

    if (!this.client) {
      throw new Error('AI client not available');
    }

    try {
      const prompt = `
You are a security auditor. Analyze the following script for harmful commands.
Return ONLY valid JSON in this exact format:
{"isHarmful": true|false, "reasons": ["reason1", "reason2"]}

Script to analyze:
${script}
      `;

      const response = await this.client.responses.create({
        model: 'gpt-4o-mini',
        input: prompt,
        temperature: 0
      });

      const result = this.parseAIResponse<ScriptAnalysisResult>(response.output_text);

      if (environment.enableDebug) {
        console.log('Script analysis completed:', result);
      }

      return result;
    } catch (error) {
      this.handleError('Script analysis failed', error);
      return {
        isHarmful: false,
        reasons: ['Failed to analyze script due to technical error']
      };
    }
  }

  /**
   * Analyze logs for issues and suggestions
   */
  async analyzeLogs(logSnippet: string): Promise<LogAnalysisResult> {
    if (!this.isInitialized) {
      await this.init();
    }

    if (!this.client) {
      throw new Error('AI client not available');
    }

    try {
      const prompt = `
You are a log analyzer. Analyze the following logs and provide insights.
Return ONLY valid JSON in this exact format:
{"summary": "brief summary", "issues": ["issue1", "issue2"], "suggestions": ["suggestion1", "suggestion2"]}

Logs to analyze:
${logSnippet}
      `;

      const response = await this.client.responses.create({
        model: 'gpt-4o-mini',
        input: prompt,
        temperature: 0
      });

      const result = this.parseAIResponse<LogAnalysisResult>(response.output_text);

      if (environment.enableDebug) {
        console.log('Log analysis completed:', result);
      }

      return result;
    } catch (error) {
      this.handleError('Log analysis failed', error);
      return {
        summary: 'Analysis failed due to technical error',
        issues: ['Unable to analyze logs'],
        suggestions: ['Check system connectivity and try again']
      };
    }
  }

  /**
   * Validate OpenAI API key
   */
  async validateKey(apiKey: string): Promise<boolean> {
    try {
      const testClient = new OpenAI({
        apiKey,
        dangerouslyAllowBrowser: true
      });

      const response = await testClient.models.list();
      return response.data.length > 0;
    } catch (error) {
      if (environment.enableDebug) {
        console.error('API key validation failed:', error);
      }
      return false;
    }
  }

  /**
   * Get service status
   */
  getStatus(): { isInitialized: boolean; hasApiKey: boolean } {
    return {
      isInitialized: this.isInitialized,
      hasApiKey: !!this.apiKey
    };
  }

  /**
   * Reset service state
   */
  reset(): void {
    this.client = null;
    this.apiKey = null;
    this.isInitialized = false;
  }

  /**
   * Parse AI response safely
   */
  private parseAIResponse<T>(response: string | undefined): T {
    try {
      const cleanedResponse = response?.trim() || '{}';
      const parsed = JSON.parse(cleanedResponse);

      if (environment.enableDebug) {
        console.log('Parsed AI response:', parsed);
      }

      return parsed;
    } catch (error) {
      this.handleError('Failed to parse AI response', error);
      throw new Error('Invalid response format from AI service');
    }
  }

  /**
   * Handle errors consistently
   */
  private handleError(message: string, error: unknown): void {
    const aiError: AIError = {
      code: 'AI_SERVICE_ERROR',
      message,
      details: error
    };

    if (environment.enableDebug) {
      console.error('AI Service Error:', aiError);
    }

    // In production, you might want to send this to a logging service
    if (environment.enableAnalytics) {
      // Send error to analytics service
    }
  }
}
