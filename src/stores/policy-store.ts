import { create } from "zustand";
import { devtools } from "zustand/middleware";

// Define types for our policy analyzer store
interface Policy {
  id: string;
  name: string;
  description: string;
  category: "security" | "compliance" | "governance" | "privacy";
  severity: "low" | "medium" | "high" | "critical";
  status: "active" | "draft" | "disabled";
  createdAt: string;
  updatedAt: string;
}

interface Violation {
  id: string;
  policyId: string;
  policyName: string;
  description: string;
  severity: "low" | "medium" | "high" | "critical";
  platform: string;
  affectedUsers: string[];
  detectedAt: string;
  status: "open" | "resolved" | "investigating" | "false_positive";
  remediation?: string;
}

interface ComplianceMetric {
  category: string;
  total: number;
  compliant: number;
  violations: number;
  percentage: number;
}

interface PolicyAnalyzerState {
  // Data state
  policies: Policy[];
  violations: Violation[];
  complianceMetrics: ComplianceMetric[];
  
  // UI state
  loading: boolean;
  error: string | null;
  
  // Analysis state
  isAnalyzing: boolean;
  lastAnalysisDate: string | null;
  
  // User context
  companyId: string | null;
  userId: string | null;
  
  // Actions
  setPolicies: (policies: Policy[]) => void;
  setViolations: (violations: Violation[]) => void;
  setComplianceMetrics: (metrics: ComplianceMetric[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setAnalyzing: (analyzing: boolean) => void;
  setLastAnalysisDate: (date: string) => void;
  setUserContext: (companyId: string, userId: string) => void;
  
  // API actions
  fetchPolicies: () => Promise<void>;
  fetchViolations: () => Promise<void>;
  runAnalysis: () => Promise<void>;
  clearData: () => void;
}

export const usePolicyAnalyzerStore = create<PolicyAnalyzerState>()(
  devtools(
    (set, get) => ({
      // Initial state
      policies: [],
      violations: [],
      complianceMetrics: [],
      loading: false,
      error: null,
      isAnalyzing: false,
      lastAnalysisDate: null,
      companyId: null,
      userId: null,
      
      // State setters
      setPolicies: (policies) => set({ policies }),
      setViolations: (violations) => set({ violations }),
      setComplianceMetrics: (metrics) => set({ complianceMetrics: metrics }),
      setLoading: (loading) => set({ loading }),
      setError: (error) => set({ error }),
      setAnalyzing: (analyzing) => set({ isAnalyzing: analyzing }),
      setLastAnalysisDate: (date) => set({ lastAnalysisDate: date }),
      setUserContext: (companyId, userId) => set({ companyId, userId }),
      
      // API actions
      fetchPolicies: async () => {
        const { companyId } = get();
        if (!companyId) return;
        
        set({ loading: true, error: null });
        try {
          const response = await fetch(`/api/policy?companyId=${companyId}&analysisType=policies`);
          const data = await response.json();
          
          if (data.success) {
            set({ policies: data.policies || [] });
          } else {
            set({ error: data.error || 'Failed to fetch policies' });
          }
        } catch (error) {
          set({ error: error instanceof Error ? error.message : 'Unknown error' });
        } finally {
          set({ loading: false });
        }
      },
      
      fetchViolations: async () => {
        const { companyId } = get();
        if (!companyId) return;
        
        set({ loading: true, error: null });
        try {
          const response = await fetch(`/api/policy?companyId=${companyId}&analysisType=violations`);
          const data = await response.json();
          
          if (data.success) {
            set({ violations: data.violations || [] });
          } else {
            set({ error: data.error || 'Failed to fetch violations' });
          }
        } catch (error) {
          set({ error: error instanceof Error ? error.message : 'Unknown error' });
        } finally {
          set({ loading: false });
        }
      },
      
      runAnalysis: async () => {
        const { companyId, userId } = get();
        if (!companyId || !userId) return;
        
        set({ isAnalyzing: true, error: null });
        try {
          const response = await fetch('/api/policy', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ companyId, userId, action: 'analyze' })
          });
          
          const data = await response.json();
          
          if (data.success) {
            set({ 
              violations: data.violations || [],
              complianceMetrics: data.metrics || [],
              lastAnalysisDate: new Date().toISOString()
            });
          } else {
            set({ error: data.error || 'Analysis failed' });
          }
        } catch (error) {
          set({ error: error instanceof Error ? error.message : 'Unknown error' });
        } finally {
          set({ isAnalyzing: false });
        }
      },
      
      clearData: () => set({
        policies: [],
        violations: [],
        complianceMetrics: [],
        loading: false,
        error: null,
        isAnalyzing: false,
        lastAnalysisDate: null,
        companyId: null,
        userId: null
      })
    }),
    { name: "policy-analyzer-store" }
  )
);
