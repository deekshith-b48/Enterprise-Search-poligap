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
  };
}

export interface FilterOptions {
  severity?: string[];
  platform?: string[];
  status?: string[];
  category?: string[];
}

interface PolicyState {
  // State
  selectedPlatforms: string[];
  analysisResults: PolicyAnalysisResult | null;
  findings: PolicyFinding[];
  availablePlatforms: Platform[];
  rules: PolicyRule[];
  complianceScore: number;
  isAnalyzing: boolean;
  isLoading: boolean;
  error: string | null;
  lastAnalyzed: string | null;
  companyId?: string;
  userId?: string;
  workflowStats: {
    assigned: number;
    inProgress: number;
    resolved: number;
    total: number;
  };

  // Actions
  addPlatform: (platformId: string) => void;
  removePlatform: (platformId: string) => void;
  setSelectedPlatforms: (platforms: string[]) => void;
  runAnalysis: () => Promise<void>;
  updateComplianceScore: (score: number) => void;
  addFinding: (finding: PolicyFinding) => void;
  updateFindingStatus: (findingId: string, status: string) => void;
  clearFindings: () => void;
  fetchFindings: (filters?: FilterOptions) => Promise<void>;
  assignFinding: (findingId: string, userId: string, notify?: boolean) => Promise<void>;
  bulkUpdateFindings: (findingIds: string[], updates: Partial<PolicyFinding>) => Promise<void>;
  resolveFinding: (findingId: string, resolution?: string) => Promise<void>;
  fetchRules: () => Promise<void>;
  createRule: (rule: Omit<PolicyRule, 'id' | 'lastUpdated'>) => Promise<void>;
  updateRule: (ruleId: string, updates: Partial<PolicyRule>) => Promise<void>;
  deleteRule: (ruleId: string) => Promise<void>;
  fetchAvailablePlatforms: () => Promise<void>;
  setCompanyId: (companyId: string) => void;
  setUserId: (userId: string) => void;
  fetchWorkflowStats: () => Promise<void>;
}

const usePolicyStore = create<PolicyState>()(
  devtools(
    (set, get) => ({
      // Initial state
      selectedPlatforms: [],
      analysisResults: null,
      findings: [],
      availablePlatforms: [],
      rules: [],
      complianceScore: 0,
      isAnalyzing: false,
      isLoading: false,
      error: null,
      lastAnalyzed: null,
      companyId: undefined,
      userId: undefined,
      workflowStats: {
        assigned: 0,
        inProgress: 0,
        resolved: 0,
        total: 0,
      },

      // Actions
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
        set({ isAnalyzing: true, error: null });
        
        try {
          const { companyId } = state;
          
          if (!companyId) {
            throw new Error('Company ID is required for analysis');
          }

          const response = await fetch('/api/policy', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              companyId,
              platforms: state.selectedPlatforms,
              type: 'full_analysis'
            })
          });

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Analysis failed');
          }

          const data = await response.json();
          
          if (data.success) {
            set({
              analysisResults: data.data.analysis,
              findings: data.data.findings || [],
              complianceScore: data.data.analysis?.complianceScore || 0,
              lastAnalyzed: new Date().toISOString()
            });
          }
        } catch (error) {
          console.error('Analysis failed:', error);
          set({
            error: error instanceof Error ? error.message : 'Analysis failed'
          });
        } finally {
          set({ isAnalyzing: false });
        }
      },

      updateComplianceScore: (score: number) => {
        set({ complianceScore: score });
      },

      addFinding: (finding: PolicyFinding) => {
        const state = get();
        set({ findings: [...state.findings, finding] });
      },

      updateFindingStatus: (findingId: string, status: string) => {
        const state = get();
        set({
          findings: state.findings.map(finding =>
            finding.id === findingId ? { ...finding, status: status as PolicyFinding['status'] } : finding
          )
        });
      },

      clearFindings: () => {
        set({ findings: [] });
      },

      fetchFindings: async (filters?: FilterOptions) => {
        const state = get();
        const { companyId } = state;
        
        if (!companyId) return;

        try {
          set({ isLoading: true, error: null });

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
        } finally {
          set({ isLoading: false });
        }
      },

      assignFinding: async (findingId: string, userId: string, notify: boolean = true) => {
        const state = get();
        const { companyId } = state;
        
        if (!companyId) return;

        try {
          const response = await fetch('/api/policy/workflow', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              action: 'assign',
              findingId,
              userId,
              companyId,
              notify
            })
          });

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to assign finding');
          }

          const data = await response.json();
          
          if (data.success) {
            // Update local state
            set(state => ({
              findings: state.findings.map(finding =>
                finding.id === findingId 
                  ? { ...finding, assignedTo: userId, status: 'assigned' }
                  : finding
              )
            }));
          }
        } catch (error) {
          console.error('Assign finding error:', error);
          set({
            error: error instanceof Error ? error.message : 'Failed to assign finding'
          });
        }
      },

      bulkUpdateFindings: async (findingIds: string[], updates: Partial<PolicyFinding>) => {
        const state = get();
        const { companyId } = state;
        
        if (!companyId) return;

        try {
          const response = await fetch('/api/policy/workflow', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              action: 'bulk_update',
              findingIds,
              updates,
              companyId
            })
          });

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to update findings');
          }

          const data = await response.json();
          
          if (data.success) {
            // Update local state
            set(state => ({
              findings: state.findings.map(finding =>
                findingIds.includes(finding.id) 
                  ? { ...finding, ...updates }
                  : finding
              )
            }));
          }
        } catch (error) {
          console.error('Bulk update error:', error);
          set({
            error: error instanceof Error ? error.message : 'Failed to update findings'
          });
        }
      },

      resolveFinding: async (findingId: string, resolution?: string) => {
        const state = get();
        const { companyId } = state;
        
        if (!companyId) return;

        try {
          const response = await fetch('/api/policy/workflow', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              action: 'resolve',
              findingId,
              resolution,
              companyId
            })
          });

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to resolve finding');
          }

          const data = await response.json();
          
          if (data.success) {
            // Update local state
            set(state => ({
              findings: state.findings.map(finding =>
                finding.id === findingId 
                  ? { ...finding, status: 'resolved' }
                  : finding
              )
            }));
          }
        } catch (error) {
          console.error('Resolve finding error:', error);
          set({
            error: error instanceof Error ? error.message : 'Failed to resolve finding'
          });
        }
      },

      fetchRules: async () => {
        const state = get();
        const { companyId } = state;
        
        if (!companyId) return;

        try {
          set({ isLoading: true, error: null });

          const response = await fetch(`/api/policy/rules?companyId=${companyId}`);
          
          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to fetch rules');
          }

          const data = await response.json();
          
          if (data.success) {
            set({ rules: data.data.rules || [] });
          }
        } catch (error) {
          console.error('Fetch rules error:', error);
          set({
            error: error instanceof Error ? error.message : 'Failed to fetch rules'
          });
        } finally {
          set({ isLoading: false });
        }
      },

      createRule: async (rule: Omit<PolicyRule, 'id' | 'lastUpdated'>) => {
        const state = get();
        const { companyId } = state;
        
        if (!companyId) return;

        try {
          const response = await fetch('/api/policy/rules', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              ...rule,
              companyId
            })
          });

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to create rule');
          }

          const data = await response.json();
          
          if (data.success) {
            // Refresh rules
            await get().fetchRules();
          }
        } catch (error) {
          console.error('Create rule error:', error);
          set({
            error: error instanceof Error ? error.message : 'Failed to create rule'
          });
        }
      },

      updateRule: async (ruleId: string, updates: Partial<PolicyRule>) => {
        const state = get();
        const { companyId } = state;
        
        if (!companyId) return;

        try {
          const response = await fetch('/api/policy/rules', {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              ruleId,
              updates,
              companyId
            })
          });

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to update rule');
          }

          const data = await response.json();
          
          if (data.success) {
            // Update local state
            set(state => ({
              rules: state.rules.map(rule =>
                rule.id === ruleId ? { ...rule, ...updates } : rule
              )
            }));
          }
        } catch (error) {
          console.error('Update rule error:', error);
          set({
            error: error instanceof Error ? error.message : 'Failed to update rule'
          });
        }
      },

      deleteRule: async (ruleId: string) => {
        const state = get();
        const { companyId } = state;
        
        if (!companyId) return;

        try {
          const response = await fetch('/api/policy/rules', {
            method: 'DELETE',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              ruleId,
              companyId
            })
          });

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to delete rule');
          }

          const data = await response.json();
          
          if (data.success) {
            // Update local state
            set(state => ({
              rules: state.rules.filter(rule => rule.id !== ruleId)
            }));
          }
        } catch (error) {
          console.error('Delete rule error:', error);
          set({
            error: error instanceof Error ? error.message : 'Failed to delete rule'
          });
        }
      },

      fetchAvailablePlatforms: async () => {
        const state = get();
        const { companyId } = state;
        
        if (!companyId) return;

        try {
          const response = await fetch(`/api/integrations?companyId=${companyId}`);
          
          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to fetch platforms');
          }

          const data = await response.json();
          
          if (data.success) {
            const platforms = data.data.integrations?.map((integration: any) => ({
              id: integration._id?.toString() || integration.id,
              name: integration.platformDetails?.name || integration.platform,
              status: integration.status === 'connected' ? 'connected' : 'disconnected',
              lastSync: integration.lastSync,
            })) || [];
            
            set({ availablePlatforms: platforms });
          }
        } catch (error) {
          console.error('Fetch platforms error:', error);
          set({
            error: error instanceof Error ? error.message : 'Failed to fetch platforms'
          });
        }
      },

      setCompanyId: (companyId: string) => {
        set({ companyId });
      },

      setUserId: (userId: string) => {
        set({ userId });
      },

      fetchWorkflowStats: async () => {
        const state = get();
        const { companyId } = state;
        
        if (!companyId) return;

        try {
          const response = await fetch(`/api/policy/workflow?companyId=${companyId}&type=stats`);
          
          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to fetch workflow stats');
          }

          const data = await response.json();
          
          if (data.success) {
            set({ workflowStats: data.data.stats || get().workflowStats });
          }
        } catch (error) {
          console.error('Fetch workflow stats error:', error);
          set({
            error: error instanceof Error ? error.message : 'Failed to fetch workflow stats'
          });
        }
      },
    }),
    {
      name: 'policy-store',
    }
  )
);

export default usePolicyStore;
