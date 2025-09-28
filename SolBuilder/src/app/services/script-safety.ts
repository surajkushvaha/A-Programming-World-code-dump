import { Injectable, inject } from '@angular/core';
import { AIService } from './ai';

// Local risky command patterns
const dangerousPatterns = [
  /rm\s+-rf\s+\/?/i,            // Delete root or recursive remove
  /mkfs\./i,                    // Format file system
  /shutdown/i,                  // Shutdown command
  /reboot/i,                    // Reboot
  /:\(\)\s*\{\s*:\s*\|\s*:\s*&\s*\}\s*;/, // Fork bomb
  /del\s+\/f\s+\/q\s+c:\\/i,    // Windows delete root drive
  /format\s+c:/i,               // Format C drive
  /powershell\s+.*Remove-Item/i // Remove item in PowerShell
];

interface SafetyCheckResult {
  localFindings: string[];
  aiFindings: {
    isHarmful: boolean;
    reasons: string[];
  };
  overallRisk: 'low' | 'medium' | 'high';
}

@Injectable({
  providedIn: 'root'
})
export class ScriptSafetyService {
  private readonly aiService = inject(AIService);

  constructor() { }

  /** Local check for obvious dangerous commands */
  private localScan(script: string): string[] {
    return dangerousPatterns
      .filter(pattern => pattern.test(script))
      .map(pattern => pattern.toString());
  }

  /** AI-based deep check */
  async aiScan(script: string): Promise<{ isHarmful: boolean; reasons: string[] }> {
    try {
      const status = this.aiService.getStatus();
      if (!status.hasApiKey) {
        return {
          isHarmful: false,
          reasons: ['AI service not configured - using local scan only']
        };
      }

      return await this.aiService.analyzeScript(script);
    } catch (error) {
      console.error('AI scan failed:', error);
      return {
        isHarmful: false,
        reasons: ['AI analysis failed - using local scan only']
      };
    }
  }

  /** Combined safety check */
  async checkScript(script: string): Promise<SafetyCheckResult> {
    const localFindings = this.localScan(script);
    const aiFindings = await this.aiScan(script);

    // Determine overall risk level
    let overallRisk: 'low' | 'medium' | 'high' = 'low';

    if (localFindings.length > 0 || aiFindings.isHarmful) {
      overallRisk = 'high';
    } else if (localFindings.length > 0 || aiFindings.reasons.length > 0) {
      overallRisk = 'medium';
    }

    return {
      localFindings,
      aiFindings,
      overallRisk
    };
  }

  /** Quick safety check without AI */
  quickCheck(script: string): { isSafe: boolean; findings: string[] } {
    const findings = this.localScan(script);
    return {
      isSafe: findings.length === 0,
      findings
    };
  }

  /** Get safety statistics */
  getSafetyStats(): { totalPatterns: number; enabledPatterns: number } {
    return {
      totalPatterns: dangerousPatterns.length,
      enabledPatterns: dangerousPatterns.length
    };
  }
}
