import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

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
}

export interface Platform {
  id: string;
  name: string;
  status: 'connected' | 'disconnected' | 'error';
  lastSync?: string;
  lastAnalyzed?: string;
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
  createdBy?: any;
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
    platformAnalysis?: any[];
  };
  timestamp: string;
  analysisId?: string;
  connectedPlatforms?: any[];
}

interface PolicyStore {
  // State
  selectedPlatforms: Platform[];
  analysisResults: PolicyAnalysisResult | null;
  findings: PolicyFinding[];
  policies: PolicyRule[];
  isAnalyzing: boolean;
  lastAnalysis: Date | null;
  complianceScore: number;
  error: string | null;
  companyId: string | null;
  userId: string | null;

  // Platform management
  setSelectedPlatforms: (platforms: Platform[]) => void;
  togglePlatform: (platformId: string) => void;
  
  // Analysis actions
  runAnalysis: (platforms: Platform[], analysisType?: string) => Promise<void>;
  setAnalysisResults: (results: PolicyAnalysisResult) => void;
  clearAnalysis: () => void;
  
  // Findings management
  setFindings: (findings: PolicyFinding[]) => void;
  addFinding: (finding: PolicyFinding) => void;
  updateFinding: (id: string, updates: Partial<PolicyFinding>) => void;
  resolveFinding: (id: string, notes?: string) => Promise<void>;
  assignFinding: (id: string, assignedTo: string) => Promise<void>;
  
  // Policy management
  setPolicies: (policies: PolicyRule[]) => void;
  addPolicy: (policy: Omit<PolicyRule, 'id'>) => Promise<void>;
  updatePolicy: (id: string, updates: Partial<PolicyRule>) => Promise<void>;
  deletePolicy: (id: string) => Promise<void>;
  
  // Workflow actions
  bulkUpdateFindings: (updates: { id: string; data: Partial<PolicyFinding> }[]) => Promise<void>;
  getWorkflowStats: () => Promise<any>;
  getRecentActivity: () => Promise<any>;
  
  // Compliance actions
  updateComplianceScore: (score: number) => void;
  calculateComplianceScore: () => number;
  
  // Utility actions
  setError: (error: string | null) => void;
  setUserContext: (companyId: string, userId: string) => void;
  fetchPolicies: (filters?: { platform?: string; status?: string }) => Promise<void>;
  fetchFindings: (filters?: { platform?: string; status?: string }) => Promise<void>;
}

const usePolicyStore = create<PolicyStore>()(
  devtools(
    (set, get) => ({
      // Initial state
      selectedPlatforms: [],
      analysisResults: null,
      findings: [],
      policies: [],
      isAnalyzing: false,
      lastAnalysis: null,
      complianceScore: 0,
      error: null,
      companyId: null,
      userId: null,

      // Platform management
      setSelectedPlatforms: (platforms) => {
        set({ selectedPlatforms: platforms });
      },

      togglePlatform: (platformId) => {
        const { selectedPlatforms } = get();
        const exists = selectedPlatforms.find(p => p.id === platformId);
        
        if (exists) {
          set({
            selectedPlatforms: selectedPlatforms.filter(p => p.id !== platformId)
          });
        } else {
          // Add platform (you might want to fetch platform details from backend)
          const newPlatform: Platform = {
            id: platformId,
            name: platformId,
            status: 'connected',
            lastSync: new Date().toISOString()
          };
          set({
            selectedPlatforms: [...selectedPlatforms, newPlatform]
          });
        }
      },

      // Analysis actions
      runAnalysis: async (platforms, analysisType = 'full') => {
        const { companyId, userId } = get();
        
        if (!companyId || !userId) {
          set({ error: 'User context not set. Please login again.' });
          return;
        }

        set({ isAnalyzing: true, error: null });
        
        try {
          const response = await fetch('/api/policy', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              platforms: platforms.map(p => p.id),
              analysisType,
              companyId,
              userId
            }),
          });

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Analysis failed');
          }

          const data = await response.json();
          
          if (data.success) {
            set({
              analysisResults: data.data,
              findings: data.data.findings || [],
              complianceScore: data.data.complianceScore || 0,
              lastAnalysis: new Date(),
              isAnalyzing: false
            });
          } else {
            throw new Error(data.error || 'Analysis failed');
          }
        } catch (error) {
          console.error('Policy analysis error:', error);
          set({
            error: error instanceof Error ? error.message : 'Analysis failed',
            isAnalyzing: false
          });
        }
      },

      setAnalysisResults: (results) => {
        set({ 
          analysisResults: results,
          findings: results.findings || [],
          complianceScore: results.complianceScore || 0,
          lastAnalysis: new Date()
        });
      },

      clearAnalysis: () => {
        set({
          analysisResults: null,
          findings: [],
          complianceScore: 0,
          lastAnalysis: null
        });
      },

      // Findings management
      setFindings: (findings) => {
        set({ findings });
      },

      addFinding: (finding) => {
        const { findings } = get();
        set({ findings: [...findings, finding] });
      },

      updateFinding: (id, updates) => {
        const { findings } = get();
        set({
          findings: findings.map(f => f.id === id ? { ...f, ...updates } : f)
        });
      },

      resolveFinding: async (id, notes) => {
        const { companyId, userId } = get();
        
        if (!companyId || !userId) {
          set({ error: 'User context not set' });
          return;
        }

        try {
          const response = await fetch('/api/policy/workflow', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              action: 'resolve',
              findingIds: [id],
              notes,
              companyId,
              userId
            }),
          });

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to resolve finding');
          }

          // Update local state
          get().updateFinding(id, { status: 'resolved' });
        } catch (error) {
          console.error('Resolve finding error:', error);
          set({
            error: error instanceof Error ? error.message : 'Failed to resolve finding'
          });
        }
      },

      assignFinding: async (id, assignedTo) => {
        const { companyId, userId } = get();
        
        if (!companyId || !userId) {
          set({ error: 'User context not set' });
          return;
        }

        try {
          const response = await fetch('/api/policy/workflow', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              action: 'assign',
              findingIds: [id],
              assignedTo,
              companyId,
              userId
            }),
          });

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to assign finding');
          }

          // Update local state
          get().updateFinding(id, { assignedTo, status: 'assigned' });
        } catch (error) {
          console.error('Assign finding error:', error);
          set({
            error: error instanceof Error ? error.message : 'Failed to assign finding'
          });
        }
      },

      // Policy management
      setPolicies: (policies) => {
        set({ policies });
      },

      addPolicy: async (policy) => {
        const { companyId, userId } = get();
        
        if (!companyId || !userId) {
          set({ error: 'User context not set' });
          return;
        }

        try {
          const response = await fetch('/api/policy/rules', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              ...policy,
              companyId,
              userId
            }),
          });

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to create policy');
          }

          const data = await response.json();
          
          if (data.success) {
            const { policies } = get();
            set({ policies: [...policies, data.data.rule] });
          }
        } catch (error) {
          console.error('Add policy error:', error);
          set({
            error: error instanceof Error ? error.message : 'Failed to create policy'
          });
        }
      },

      updatePolicy: async (id, updates) => {
        const { companyId, userId } = get();
        
        if (!companyId || !userId) {
          set({ error: 'User context not set' });
          return;
        }

        try {
          const response = await fetch('/api/policy/rules', {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              id,
              ...updates,
              companyId,
              userId
            }),
          });

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to update policy');
          }

          // Update local state
          const { policies } = get();
          set({
            policies: policies.map(p => p.id === id ? { ...p, ...updates } : p)
          });
        } catch (error) {
          console.error('Update policy error:', error);
          set({
            error: error instanceof Error ? error.message : 'Failed to update policy'
          });
        }
      },

      deletePolicy: async (id) => {
        const { companyId } = get();
        
        if (!companyId) {
          set({ error: 'User context not set' });
          return;
        }

        try {
          const response = await fetch(`/api/policy/rules?id=${id}&companyId=${companyId}`, {
            method: 'DELETE',
          });

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to delete policy');
          }

          // Update local state
          const { policies } = get();
          set({
            policies: policies.filter(p => p.id !== id)
          });
        } catch (error) {
          console.error('Delete policy error:', error);
          set({
            error: error instanceof Error ? error.message : 'Failed to delete policy'
          });
        }
      },

      // Workflow actions
      bulkUpdateFindings: async (updates) => {
        const { companyId, userId } = get();
        
        if (!companyId || !userId) {
          set({ error: 'User context not set' });
          return;
        }

        try {
          const response = await fetch('/api/policy/workflow', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              action: 'bulk_update',
              updates,
              companyId,
              userId
            }),
          });

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to bulk update findings');
          }

          // Update local state
          const { findings } = get();
          const updatedFindings = findings.map(finding => {
            const update = updates.find(u => u.id === finding.id);
            return update ? { ...finding, ...update.data } : finding;
          });
          
          set({ findings: updatedFindings });
        } catch (error) {
          console.error('Bulk update findings error:', error);
          set({
            error: error instanceof Error ? error.message : 'Failed to bulk update findings'
          });
        }
      },

      getWorkflowStats: async () => {
        const { companyId } = get();
        
        if (!companyId) return null;

        try {
          const response = await fetch(`/api/policy/workflow?companyId=${companyId}&type=stats`);
          
          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to fetch workflow stats');
          }

          const data = await response.json();
          return data.success ? data.data.stats : null;
        } catch (error) {
          console.error('Get workflow stats error:', error);
          set({
            error: error instanceof Error ? error.message : 'Failed to fetch workflow stats'
          });
          return null;
        }
      },

      getRecentActivity: async () => {
        const { companyId } = get();
        
        if (!companyId) return null;

        try {
          const response = await fetch(`/api/policy/workflow?companyId=${companyId}&type=activity`);
          
          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to fetch recent activity');
          }

          const data = await response.json();
          return data.success ? data.data.activity : null;
        } catch (error) {
          console.error('Get recent activity error:', error);
          set({
            error: error instanceof Error ? error.message : 'Failed to fetch recent activity'
          });
          return null;
        }
      },

      // Compliance actions
      updateComplianceScore: (score) => {
        set({ complianceScore: score });
      },

      calculateComplianceScore: () => {
        const { findings } = get();
        
        if (findings.length === 0) return 100;
        
        const totalFindings = findings.length;
        const resolvedFindings = findings.filter(f => f.status === 'resolved').length;
        
        return Math.round((resolvedFindings / totalFindings) * 100);
      },

      // Utility actions
      setError: (error) => {
        set({ error });
      },

      setUserContext: (companyId, userId) => {
        set({ companyId, userId });
      },

      fetchPolicies: async (filters = {}) => {
        const { companyId } = get();
        
        if (!companyId) return;

        try {
          const params = new URLSearchParams({
            companyId,
            ...filters
          });

          const response = await fetch(`/api/policy?${params}`);
          
          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to fetch policies');
          }

          const data = await response.json();
          
          if (data.success) {
            set({ policies: data.data.policies || [] });
          }
        } catch (error) {
          console.error('Fetch policies error:', error);
          set({
            error: error instanceof Error ? error.message : 'Failed to fetch policies'
          });
        }
      },

      fetchFindings: async (filters = {}) => {
        const { companyId } = get();
        
        if (!companyId) return;

        try {
          const params = new URLSearchParams({
            companyId,
            type: 'findings',
            ...filters
          });

          const response = await fetch(`/api/policy?${params}`);
          
          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to fetch findings');
          }

          const data = await response.json();
          
          if (data.success) {
            set({ findings: data.data.findings || [] });
          }
        } catch (error) {
          console.error('Fetch findings error:', error);
          set({
            error: error instanceof Error ? error.message : 'Failed to fetch findings'
          });
        }
      },

      addPlatform: (platformId: string) => {
        const state = get();
        if (!state.selectedPlatforms.includes(platformId)) {
          set({
            selectedPlatforms: [...state.selectedPlatforms, platformId]
          });
        }
      },

      removePlatform: (platformId: string) => {
        const state = get();
        set({
          selectedPlatforms: state.selectedPlatforms.filter(id => id !== platformId)
        });
      },

      setSelectedPlatforms: (platforms: string[]) => {
        set({ selectedPlatforms: platforms });
      },

      runAnalysis: async () => {
        const state = get();
    set({ isAnalyzing: true });
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Mock findings based on selected platforms
      const mockFindings: PolicyFinding[] = [
        {
          id: '1',
          title: 'Update GDPR Compliance Documentation',
          severity: 'high',
          platform: state.selectedPlatforms[0] || 'GitHub',
          category: 'Privacy',
          status: 'open',
          recommendation: 'Create GDPR compliance documentation template',
          description: 'Missing data processing agreements for EU users',
          timeEstimate: '2-3 hours',
          assignedTo: 'Legal Team'
        },
        {
          id: '2',
          title: 'Enable Two-Factor Authentication',
          severity: 'medium',
          platform: state.selectedPlatforms[1] || 'Slack',
          category: 'Security',
          status: 'open',
          recommendation: 'Enforce 2FA requirement for all team members',
          description: 'Several team members have not enabled 2FA',
          timeEstimate: '1 hour',
          assignedTo: 'IT Admin'
        }
      ];
      
      set({ 
        findings: mockFindings,
        complianceScore: Math.floor(Math.random() * 30) + 70 // Random score between 70-100
      });
    } catch (error) {
      console.error('Analysis failed:', error);
    } finally {
      set({ isAnalyzing: false });
    }
  },

  updateComplianceScore: (score) => {
    set({ complianceScore: score });
  },

  addFinding: (finding) => {
    const state = get();
    set({ findings: [...state.findings, finding] });
  },

  updateFindingStatus: (findingId, status) => {
    const state = get();
    set({
      findings: state.findings.map(finding =>
        finding.id === findingId ? { ...finding, status } : finding
      )
    });
  },

  clearFindings: () => {
    set({ findings: [] });
  }
    }),
    {
      name: 'policy-store',
    }
  )
);

export default usePolicyStore;
