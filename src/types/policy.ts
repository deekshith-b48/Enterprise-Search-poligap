export interface PolicyFinding {
  id: string;
  title: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  platform: string;
  platformId: string;
  category: string;
  status: 'open' | 'assigned' | 'in_progress' | 'resolved' | 'closed';
  recommendation: string;
  description: string;
  timeEstimate: string;
  assignedTo: string;
  createdAt?: string;
  updatedAt?: string;
  ruleId?: string;
  metadata?: {
    category?: string;
    timeEstimate?: string;
    assignedTo?: string;
    analysisId?: string;
    assignedBy?: string;
    assignedAt?: string;
    priorityUpdatedBy?: string;
    priorityUpdatedAt?: string;
    resolutionNotes?: string;
    bulkUpdatedBy?: string;
    closedReason?: string;
  };
}

export interface Platform {
  id: string;
  name: string;
  status: 'connected' | 'disconnected' | 'error';
  lastSync?: string;
  lastAnalyzed?: string;
  connectedAt?: string;
  integration?: {
    type: string;
    config: any;
    credentials?: any;
  };
}

export interface PolicyRule {
  id: string;
  name: string;
  description: string;
  platforms: string[];
  ruleType: string;
  category: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'active' | 'inactive' | 'review_required';
  compliance: number;
  lastUpdated: string;
  createdBy?: {
    id: string;
    name: string;
    email: string;
  };
  condition?: any;
  action?: string;
  isActive?: boolean;
  violationCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface PolicyAnalysisResult {
  complianceScore: number;
  findings: PolicyFinding[];
  summary: {
    totalIssues: number;
    highPriority: number;
    mediumPriority: number;
    lowPriority: number;
    platformsAnalyzed: number;
    platformAnalysis?: {
      platformId: string;
      platformName: string;
      complianceScore: number;
      issueCount: number;
      lastAnalyzed: string;
    }[];
  };
  timestamp: string;
  analysisId?: string;
  connectedPlatforms?: {
    id: string;
    name: string;
    status: string;
  }[];
}

export interface WorkflowStats {
  open: number;
  assigned: number;
  inProgress: number;
  resolved: number;
  critical: number;
  high: number;
  total: number;
}

export interface WorkflowActivity {
  id: string;
  title: string;
  action: string;
  timestamp: string;
  user?: {
    id: string;
    name: string;
    email: string;
  };
  severity: string;
}

export interface Member {
  id: string;
  name: string;
  email: string;
  role: string;
  department?: string;
}

export interface PolicyComplianceMetrics {
  overallScore: number;
  platformScores: {
    [platformId: string]: number;
  };
  categoryScores: {
    [category: string]: number;
  };
  trendData: {
    date: string;
    score: number;
  }[];
  riskAreas: {
    category: string;
    count: number;
    severity: string;
  }[];
}

export interface EnterpriseIntegration {
  id: string;
  companyId: string;
  platformId: string;
  platformDetails: {
    name: string;
    type: string;
    description?: string;
    icon?: string;
  };
  status: 'active' | 'inactive' | 'error' | 'pending';
  config: any;
  credentials?: any;
  lastSync?: string;
  createdAt: string;
  updatedAt: string;
}

export interface EnterpriseRule {
  id: string;
  name: string;
  description: string;
  companyId: string;
  platforms: string[];
  ruleType: string;
  category: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  condition: any;
  action: string;
  isActive: boolean;
  status: 'active' | 'inactive' | 'review_required';
  assignedTeam?: string;
  createdBy: string;
  updatedBy?: string;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
}

export interface PolicyAnalysisJob {
  id: string;
  companyId: string;
  userId: string;
  platforms: string[];
  analysisType: string;
  status: 'processing' | 'completed' | 'failed';
  startedAt: string;
  completedAt?: string;
  findings: PolicyFinding[];
  results?: PolicyAnalysisResult;
  error?: string;
}

export interface Platform {
  id: string;
  name: string;
  connected: boolean;
  lastAnalyzed?: string;
  icon?: string;
  color?: string;
}

export interface Policy {
  id: string;
  name: string;
  description: string;
  platforms: string[];
  lastUpdated: string;
  status: 'active' | 'inactive' | 'review_required' | 'draft';
  compliance: number;
  createdBy?: string;
  category?: string;
}

export interface ComplianceMetrics {
  overallScore: number;
  totalPolicies: number;
  activePolicies: number;
  findings: {
    total: number;
    high: number;
    medium: number;
    low: number;
    open: number;
    inProgress: number;
    resolved: number;
  };
  platformCoverage: {
    [platform: string]: {
      connected: boolean;
      compliance: number;
      lastAnalyzed?: string;
    };
  };
}

export interface AnalysisRequest {
  platforms: string[];
  analysisType?: 'quick' | 'full' | 'security' | 'privacy';
  includeHistorical?: boolean;
}

export interface AnalysisResult {
  complianceScore: number;
  findings: PolicyFinding[];
  summary: {
    totalIssues: number;
    highPriority: number;
    mediumPriority: number;
    lowPriority: number;
    platformsAnalyzed: number;
  };
  timestamp: string;
  analysisId: string;
}

export interface ActivityLog {
  id: string;
  type: 'analysis_completed' | 'policy_updated' | 'violation_resolved' | 'new_finding' | 'user_action';
  title: string;
  description: string;
  timestamp: string;
  severity: 'low' | 'medium' | 'high';
  user: string;
  metadata?: {
    [key: string]: any;
  };
}

export interface Report {
  id: string;
  name: string;
  type: 'scheduled' | 'on_demand' | 'audit';
  date: string;
  status: 'completed' | 'pending' | 'failed';
  format: 'pdf' | 'excel' | 'json';
  downloadUrl?: string;
  summary?: {
    complianceScore: number;
    totalFindings: number;
    platformsCovered: string[];
  };
}

export interface RiskAssessment {
  level: 'low' | 'medium' | 'high' | 'critical';
  score: number;
  factors: {
    name: string;
    impact: number;
    likelihood: number;
  }[];
  recommendations: string[];
}

export interface PolicyTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  template: {
    sections: {
      title: string;
      content: string;
      required: boolean;
    }[];
  };
  applicablePlatforms: string[];
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T = any> extends ApiResponse<T> {
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
