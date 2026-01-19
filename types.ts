
export interface GroundingSource {
  title: string;
  uri: string;
}

export interface EmailCampaign {
  id: string;
  prompt: string;
  subjectLines: string[];
  bodyCopy: string;
  imagePrompt: string;
  imageUrl?: string;
  groundingSources?: GroundingSource[];
  status: 'draft' | 'generating' | 'completed' | 'error';
  createdAt: number;
}

export interface SystemArtifact {
  id: string;
  title: string;
  content: string;
  era: string;
  groundingSources?: GroundingSource[];
}

export interface DeploymentManifest {
  id: string;
  protocolName: string;
  status: 'PROVISIONING' | 'ACTIVE' | 'FAILED';
  logs: string[];
  configYaml: string;
  timestamp: number;
}

export interface OperationalTask {
  id: string;
  text: string;
  completed: boolean;
  priority: 'CRITICAL' | 'STANDARD' | 'LOW';
  createdAt: number;
}

export interface FinancialNode {
  id: string;
  platform: string;
  protocol: string;
  status: 'SOVEREIGN' | 'FRICTIONLESS' | 'LOCKED';
  detail: string;
}

export type ImageSize = '1K' | '2K' | '4K';

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface GeminiResponse {
  subjectLines: string[];
  bodyCopy: string;
  imagePrompt: string;
  groundingSources?: GroundingSource[];
}

export interface SystemNodeStatus {
  nodes: 'SOVEREIGN AND ACTIVE' | 'PURGING' | 'OFFLINE';
  lsoCodes: 'PURGED AND INERT' | 'DETECTED' | 'EVALUATING';
  liquidity: string;
  identitySovereignty: 'ACHIEVED' | 'INITIALIZING' | 'OFFLINE';
}

export type AppView = 'MARKET_OPS' | 'INFRASTRUCTURE' | 'ARCHIVES' | 'TASK_BOARD' | 'FINANCIAL_CORE';

declare global {
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }

  interface Window {
    aistudio?: AIStudio;
  }
}
