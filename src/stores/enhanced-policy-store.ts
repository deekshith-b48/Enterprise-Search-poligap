import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

// Types
export interface PolicyItem {
  id: string;
  title: string;
  description: string;
  category: string;
  status: 'active' | 'draft' | 'under_review' | 'deprecated';
  version: string;
  lastModified: string;
  createdBy: string;
  assignedTo: string[];
  priority: 'critical' | 'high' | 'medium' | 'low';
  compliance: {
    frameworks: string[];
    lastAssessment: string;
    score: number;
  };
  tags: string[];
  platform: string[];
  ruleCount: number;
  violationCount: number;
}

export interface PolicyRule {
  id: string;
  name: string;
  description: string;
  category: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  platform: string;
  ruleType: string;
  query: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  tags: string[];
  complianceFrameworks: string[];
  violationCount: number;
  lastTriggered?: string;
}

export interface PolicyFinding {
  id: string;
  ruleId: string;
  ruleName: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  status: 'open' | 'reviewing' | 'resolved' | 'false_positive' | 'accepted_risk';
  platform: string;
  resourceType: string;
  resourceId: string;
  resourceName: string;
  description: string;
  evidence: any;
  detectedAt: string;
  resolvedAt?: string;
  assignedTo?: string;
  notes: string[];
  tags: string[];
  complianceFrameworks: string[];
}

export interface Platform {
  id: string;
  name: string;
  type: 'cloud' | 'saas' | 'onprem';
  status: 'connected' | 'error' | 'pending';
  lastSync: string;
  resourceCount: number;
  findingCount: number;
  icon: string;
  description: string;
}

interface PolicyStore {
  // State
  policies: PolicyItem[];
  rules: PolicyRule[];
  findings: PolicyFinding[];
  platforms: Platform[];
  selectedPlatforms: string[];
  loading: boolean;
  error: string | null;
  complianceScore: number;
  lastAnalysisRun: string | null;
  analysisProgress: number;
  isAnalysisRunning: boolean;
  filters: {
    severity: string[];
    platform: string[];
    status: string[];
    category: string[];
  };
  
  // Actions
  fetchPolicies: () => Promise<void>;
  createPolicy: (policy: Omit<PolicyItem, 'id' | 'lastModified'>) => Promise<void>;
  updatePolicy: (id: string, updates: Partial<PolicyItem>) => Promise<void>;
  deletePolicy: (id: string) => Promise<void>;
  
  fetchRules: () => Promise<void>;
  createRule: (rule: Omit<PolicyRule, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateRule: (id: string, updates: Partial<PolicyRule>) => Promise<void>;
  deleteRule: (id: string) => Promise<void>;
  
  fetchFindings: () => Promise<void>;
  updateFindingStatus: (id: string, status: PolicyFinding['status']) => Promise<void>;
  addFindingNote: (id: string, note: string) => Promise<void>;
  
  fetchPlatforms: () => Promise<void>;
  connectPlatform: (platform: Omit<Platform, 'id' | 'lastSync'>) => Promise<void>;
  disconnectPlatform: (id: string) => Promise<void>;
  
  setSelectedPlatforms: (platforms: string[]) => void;
  setFilters: (filters: Partial<PolicyStore['filters']>) => void;
  
  runAnalysis: () => Promise<void>;
  updateComplianceScore: (score: number) => void;
  
  clearError: () => void;
  reset: () => void;
}

const useEnhancedPolicyStore = create<PolicyStore>()(
  devtools(
    persist(
      immer((set, get) => ({
        // Initial state
        policies: [],
        rules: [],
        findings: [],
        platforms: [],
        selectedPlatforms: [],
        loading: false,
        error: null,
        complianceScore: 85,
        lastAnalysisRun: null,
        analysisProgress: 0,
        isAnalysisRunning: false,
        filters: {
          severity: [],
          platform: [],
          status: [],
          category: [],
        },

        // Policy actions
        fetchPolicies: async () => {
          set((state) => {
            state.loading = true;
            state.error = null;
          });

          try {
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            const mockPolicies: PolicyItem[] = [
              {
                id: 'pol-1',
                title: 'Data Classification Policy',
                description: 'Comprehensive policy for data classification and handling procedures',
                category: 'Security',
                status: 'active',
                version: '2.1.0',
                lastModified: '2024-01-15T10:30:00Z',
                createdBy: 'John Doe',
                assignedTo: ['team-security', 'team-compliance'],
                priority: 'high',
                compliance: {
                  frameworks: ['SOC2', 'GDPR', 'HIPAA'],
                  lastAssessment: '2024-01-10T00:00:00Z',
                  score: 92
                },
                tags: ['data', 'classification', 'security'],
                platform: ['AWS', 'Azure', 'GCP'],
                ruleCount: 15,
                violationCount: 3
              },
              {
                id: 'pol-2',
                title: 'Access Control Framework',
                description: 'Identity and access management policies for enterprise systems',
                category: 'Access Control',
                status: 'active',
                version: '1.5.2',
                lastModified: '2024-01-12T14:20:00Z',
                createdBy: 'Jane Smith',
                assignedTo: ['team-iam', 'team-security'],
                priority: 'critical',
                compliance: {
                  frameworks: ['SOC2', 'ISO27001'],
                  lastAssessment: '2024-01-08T00:00:00Z',
                  score: 88
                },
                tags: ['access', 'identity', 'authentication'],
                platform: ['Okta', 'Azure AD', 'AWS IAM'],
                ruleCount: 22,
                violationCount: 1
              }
            ];

            set((state) => {
              state.policies = mockPolicies;
              state.loading = false;
            });
          } catch (error) {
            set((state) => {
              state.error = error instanceof Error ? error.message : 'Failed to fetch policies';
              state.loading = false;
            });
          }
        },

        createPolicy: async (policy) => {
          set((state) => {
            state.loading = true;
            state.error = null;
          });

          try {
            await new Promise(resolve => setTimeout(resolve, 500));
            
            const newPolicy: PolicyItem = {
              ...policy,
              id: `pol-${Date.now()}`,
              lastModified: new Date().toISOString(),
            };

            set((state) => {
              state.policies.unshift(newPolicy);
              state.loading = false;
            });
          } catch (error) {
            set((state) => {
              state.error = error instanceof Error ? error.message : 'Failed to create policy';
              state.loading = false;
            });
          }
        },

        updatePolicy: async (id, updates) => {
          set((state) => {
            state.loading = true;
            state.error = null;
          });

          try {
            await new Promise(resolve => setTimeout(resolve, 500));

            set((state) => {
              const index = state.policies.findIndex(p => p.id === id);
              if (index !== -1) {
                state.policies[index] = {
                  ...state.policies[index],
                  ...updates,
                  lastModified: new Date().toISOString(),
                };
              }
              state.loading = false;
            });
          } catch (error) {
            set((state) => {
              state.error = error instanceof Error ? error.message : 'Failed to update policy';
              state.loading = false;
            });
          }
        },

        deletePolicy: async (id) => {
          set((state) => {
            state.loading = true;
            state.error = null;
          });

          try {
            await new Promise(resolve => setTimeout(resolve, 500));

            set((state) => {
              state.policies = state.policies.filter(p => p.id !== id);
              state.loading = false;
            });
          } catch (error) {
            set((state) => {
              state.error = error instanceof Error ? error.message : 'Failed to delete policy';
              state.loading = false;
            });
          }
        },

        // Rule actions
        fetchRules: async () => {
          set((state) => {
            state.loading = true;
            state.error = null;
          });

          try {
            await new Promise(resolve => setTimeout(resolve, 800));
            
            const mockRules: PolicyRule[] = [
              {
                id: 'rule-1',
                name: 'Unencrypted S3 Buckets',
                description: 'Detects S3 buckets without encryption enabled',
                category: 'Data Protection',
                severity: 'high',
                platform: 'AWS',
                ruleType: 'security',
                query: 'resource.type == "aws_s3_bucket" AND encryption.enabled == false',
                isActive: true,
                createdAt: '2024-01-01T00:00:00Z',
                updatedAt: '2024-01-10T00:00:00Z',
                createdBy: 'Security Team',
                tags: ['encryption', 's3', 'data-protection'],
                complianceFrameworks: ['SOC2', 'GDPR'],
                violationCount: 5,
                lastTriggered: '2024-01-14T08:30:00Z'
              }
            ];

            set((state) => {
              state.rules = mockRules;
              state.loading = false;
            });
          } catch (error) {
            set((state) => {
              state.error = error instanceof Error ? error.message : 'Failed to fetch rules';
              state.loading = false;
            });
          }
        },

        createRule: async (rule) => {
          set((state) => {
            state.loading = true;
            state.error = null;
          });

          try {
            await new Promise(resolve => setTimeout(resolve, 500));
            
            const newRule: PolicyRule = {
              ...rule,
              id: `rule-${Date.now()}`,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              violationCount: 0,
            };

            set((state) => {
              state.rules.unshift(newRule);
              state.loading = false;
            });
          } catch (error) {
            set((state) => {
              state.error = error instanceof Error ? error.message : 'Failed to create rule';
              state.loading = false;
            });
          }
        },

        updateRule: async (id, updates) => {
          set((state) => {
            state.loading = true;
            state.error = null;
          });

          try {
            await new Promise(resolve => setTimeout(resolve, 500));

            set((state) => {
              const index = state.rules.findIndex(r => r.id === id);
              if (index !== -1) {
                state.rules[index] = {
                  ...state.rules[index],
                  ...updates,
                  updatedAt: new Date().toISOString(),
                };
              }
              state.loading = false;
            });
          } catch (error) {
            set((state) => {
              state.error = error instanceof Error ? error.message : 'Failed to update rule';
              state.loading = false;
            });
          }
        },

        deleteRule: async (id) => {
          set((state) => {
            state.loading = true;
            state.error = null;
          });

          try {
            await new Promise(resolve => setTimeout(resolve, 500));

            set((state) => {
              state.rules = state.rules.filter(r => r.id !== id);
              state.loading = false;
            });
          } catch (error) {
            set((state) => {
              state.error = error instanceof Error ? error.message : 'Failed to delete rule';
              state.loading = false;
            });
          }
        },

        // Finding actions
        fetchFindings: async () => {
          set((state) => {
            state.loading = true;
            state.error = null;
          });

          try {
            await new Promise(resolve => setTimeout(resolve, 1200));
            
            const mockFindings: PolicyFinding[] = [
              {
                id: 'finding-1',
                ruleId: 'rule-1',
                ruleName: 'Unencrypted S3 Buckets',
                severity: 'high',
                status: 'open',
                platform: 'AWS',
                resourceType: 'S3 Bucket',
                resourceId: 'arn:aws:s3:::my-bucket',
                resourceName: 'my-bucket',
                description: 'S3 bucket found without encryption enabled',
                evidence: {
                  bucketName: 'my-bucket',
                  region: 'us-east-1',
                  encryptionStatus: 'disabled'
                },
                detectedAt: '2024-01-14T08:30:00Z',
                assignedTo: 'security-team',
                notes: [],
                tags: ['encryption', 's3'],
                complianceFrameworks: ['SOC2', 'GDPR']
              }
            ];

            set((state) => {
              state.findings = mockFindings;
              state.loading = false;
            });
          } catch (error) {
            set((state) => {
              state.error = error instanceof Error ? error.message : 'Failed to fetch findings';
              state.loading = false;
            });
          }
        },

        updateFindingStatus: async (id, status) => {
          set((state) => {
            state.loading = true;
            state.error = null;
          });

          try {
            await new Promise(resolve => setTimeout(resolve, 500));

            set((state) => {
              const index = state.findings.findIndex(f => f.id === id);
              if (index !== -1) {
                state.findings[index].status = status;
                if (status === 'resolved') {
                  state.findings[index].resolvedAt = new Date().toISOString();
                }
              }
              state.loading = false;
            });
          } catch (error) {
            set((state) => {
              state.error = error instanceof Error ? error.message : 'Failed to update finding';
              state.loading = false;
            });
          }
        },

        addFindingNote: async (id, note) => {
          set((state) => {
            state.loading = true;
            state.error = null;
          });

          try {
            await new Promise(resolve => setTimeout(resolve, 300));

            set((state) => {
              const index = state.findings.findIndex(f => f.id === id);
              if (index !== -1) {
                state.findings[index].notes.push(`${new Date().toISOString()}: ${note}`);
              }
              state.loading = false;
            });
          } catch (error) {
            set((state) => {
              state.error = error instanceof Error ? error.message : 'Failed to add note';
              state.loading = false;
            });
          }
        },

        // Platform actions
        fetchPlatforms: async () => {
          set((state) => {
            state.loading = true;
            state.error = null;
          });

          try {
            await new Promise(resolve => setTimeout(resolve, 600));
            
            const mockPlatforms: Platform[] = [
              {
                id: 'aws-prod',
                name: 'AWS Production',
                type: 'cloud',
                status: 'connected',
                lastSync: '2024-01-15T10:00:00Z',
                resourceCount: 1250,
                findingCount: 15,
                icon: 'aws',
                description: 'Production AWS environment'
              },
              {
                id: 'azure-dev',
                name: 'Azure Development',
                type: 'cloud',
                status: 'connected',
                lastSync: '2024-01-15T09:45:00Z',
                resourceCount: 340,
                findingCount: 3,
                icon: 'azure',
                description: 'Development Azure environment'
              }
            ];

            set((state) => {
              state.platforms = mockPlatforms;
              state.loading = false;
            });
          } catch (error) {
            set((state) => {
              state.error = error instanceof Error ? error.message : 'Failed to fetch platforms';
              state.loading = false;
            });
          }
        },

        connectPlatform: async (platform) => {
          set((state) => {
            state.loading = true;
            state.error = null;
          });

          try {
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            const newPlatform: Platform = {
              ...platform,
              id: `platform-${Date.now()}`,
              lastSync: new Date().toISOString(),
              resourceCount: 0,
              findingCount: 0,
            };

            set((state) => {
              state.platforms.push(newPlatform);
              state.loading = false;
            });
          } catch (error) {
            set((state) => {
              state.error = error instanceof Error ? error.message : 'Failed to connect platform';
              state.loading = false;
            });
          }
        },

        disconnectPlatform: async (id) => {
          set((state) => {
            state.loading = true;
            state.error = null;
          });

          try {
            await new Promise(resolve => setTimeout(resolve, 500));

            set((state) => {
              state.platforms = state.platforms.filter(p => p.id !== id);
              state.selectedPlatforms = state.selectedPlatforms.filter(p => p !== id);
              state.loading = false;
            });
          } catch (error) {
            set((state) => {
              state.error = error instanceof Error ? error.message : 'Failed to disconnect platform';
              state.loading = false;
            });
          }
        },

        // Utility actions
        setSelectedPlatforms: (platforms) => {
          set((state) => {
            state.selectedPlatforms = platforms;
          });
        },

        setFilters: (filters) => {
          set((state) => {
            state.filters = { ...state.filters, ...filters };
          });
        },

        runAnalysis: async () => {
          set((state) => {
            state.isAnalysisRunning = true;
            state.analysisProgress = 0;
            state.error = null;
          });

          try {
            // Simulate analysis progress
            for (let i = 0; i <= 100; i += 10) {
              await new Promise(resolve => setTimeout(resolve, 200));
              set((state) => {
                state.analysisProgress = i;
              });
            }

            set((state) => {
              state.isAnalysisRunning = false;
              state.lastAnalysisRun = new Date().toISOString();
              state.complianceScore = Math.floor(Math.random() * 20) + 75; // 75-95
            });
          } catch (error) {
            set((state) => {
              state.error = error instanceof Error ? error.message : 'Analysis failed';
              state.isAnalysisRunning = false;
            });
          }
        },

        updateComplianceScore: (score) => {
          set((state) => {
            state.complianceScore = score;
          });
        },

        clearError: () => {
          set((state) => {
            state.error = null;
          });
        },

        reset: () => {
          set((state) => {
            state.policies = [];
            state.rules = [];
            state.findings = [];
            state.platforms = [];
            state.selectedPlatforms = [];
            state.loading = false;
            state.error = null;
            state.complianceScore = 0;
            state.lastAnalysisRun = null;
            state.analysisProgress = 0;
            state.isAnalysisRunning = false;
            state.filters = {
              severity: [],
              platform: [],
              status: [],
              category: [],
            };
          });
        },
      })),
      {
        name: 'enhanced-policy-store',
        partialize: (state) => ({
          policies: state.policies,
          rules: state.rules,
          findings: state.findings,
          platforms: state.platforms,
          selectedPlatforms: state.selectedPlatforms,
          complianceScore: state.complianceScore,
          lastAnalysisRun: state.lastAnalysisRun,
        }),
      }
    ),
    {
      name: 'enhanced-policy-store',
    }
  )
);

export default useEnhancedPolicyStore;
