# AI Policy Analyzer - Dynamic Workflow System

## Overview

The AI Policy Analyzer is a comprehensive compliance monitoring system integrated with Kroolo's backend infrastructure. It provides dynamic workflows, real-time policy analysis, and automated compliance monitoring across multiple enterprise platforms.

## Architecture

### Backend Integration
- **Database**: MongoDB with Mongoose ODM
- **Models**: Enterprise Rules, Flagged Issues, Enterprise Integrations, Members
- **API Routes**: RESTful endpoints for policy management, workflow operations, and platform integrations
- **Real-time Monitoring**: WebSocket support for live updates

### Frontend Components
- **Dashboard**: Real-time compliance monitoring with dynamic metrics
- **Policy Management**: CRUD operations for enterprise rules
- **Workflow Management**: Assignment, resolution, and bulk operations
- **Platform Integration**: Dynamic platform connection management
- **Reporting**: Advanced analytics and compliance reports

## Features

### 🔍 Dynamic Policy Analysis
- **Real-time Scanning**: Continuous monitoring of connected platforms
- **Rule-based Engine**: Customizable compliance rules with dynamic evaluation
- **Multi-platform Support**: GitHub, Slack, Google Drive, Microsoft Teams, and more
- **Severity Classification**: Critical, High, Medium, Low priority findings

### 📊 Comprehensive Dashboard
- **Live Metrics**: Real-time compliance scores and violation counts
- **Platform Status**: Connection status and last sync information
- **Trend Analysis**: Historical compliance data and improvement tracking
- **Quick Actions**: One-click analysis and report generation

### 🔄 Advanced Workflow Management
- **Assignment System**: Automatic and manual assignment to team members
- **Status Tracking**: Open, Assigned, In Progress, Resolved, Closed
- **Bulk Operations**: Multi-select actions for efficient management
- **Notification System**: Real-time alerts for critical violations

### 🏢 Enterprise Integration
- **Multi-tenant**: Company-based data isolation
- **Role-based Access**: Permission-controlled operations
- **Audit Trail**: Complete history of all policy-related activities
- **API Integration**: RESTful APIs for external system integration

## API Endpoints

### Policy Analysis
```
POST /api/policy
- Runs dynamic policy analysis on selected platforms
- Body: { platforms, analysisType, companyId, userId }
- Returns: Analysis results with findings and compliance score

GET /api/policy?type=findings&companyId={id}
- Retrieves policy violations from database
- Supports filtering by platform, status, severity

GET /api/policy?type=analysis&companyId={id}
- Gets analysis history and trend data
```

### Workflow Management
```
POST /api/policy/workflow
- Performs workflow actions (assign, resolve, bulk_update)
- Body: { action, findingIds, assignedTo, companyId, userId }

GET /api/policy/workflow?type=stats&companyId={id}
- Returns workflow statistics (open, resolved, etc.)

GET /api/policy/workflow?type=activity&companyId={id}
- Gets recent workflow activity feed
```

### Policy Rules
```
POST /api/policy/rules
- Creates new enterprise compliance rule
- Body: { name, description, platforms, ruleType, category, severity }

PUT /api/policy/rules
- Updates existing policy rule
- Body: { id, ...updates, companyId, userId }

DELETE /api/policy/rules?id={ruleId}&companyId={id}
- Soft deletes policy rule and closes related findings
```

### Platform Integrations
```
GET /api/integrations?companyId={id}
- Lists connected platforms and their status

POST /api/integrations
- Connects new platform integration
- Body: { platformId, config, companyId, userId }

DELETE /api/integrations?id={integrationId}&companyId={id}
- Disconnects platform integration
```

## Data Models

### PolicyFinding
```typescript
interface PolicyFinding {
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
  createdAt: string;
  updatedAt: string;
  ruleId?: string;
  metadata?: {
    category: string;
    analysisId: string;
    assignedBy: string;
    resolutionNotes: string;
  };
}
```

### PolicyRule
```typescript
interface PolicyRule {
  id: string;
  name: string;
  description: string;
  platforms: string[];
  ruleType: string;
  category: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'active' | 'inactive' | 'review_required';
  compliance: number;
  condition: any;
  action: string;
  isActive: boolean;
}
```

### Platform
```typescript
interface Platform {
  id: string;
  name: string;
  status: 'connected' | 'disconnected' | 'error';
  lastSync: string;
  lastAnalyzed: string;
  integration: {
    type: string;
    config: any;
  };
}
```

## State Management

### Policy Store (Zustand)
- **Centralized State**: All policy-related data and operations
- **Real-time Updates**: Automatic state synchronization with backend
- **Error Handling**: Comprehensive error management and user feedback
- **Caching**: Intelligent data caching for performance optimization

```typescript
const usePolicyStore = create((set, get) => ({
  // State
  selectedPlatforms: [],
  analysisResults: null,
  findings: [],
  policies: [],
  isAnalyzing: false,
  
  // Actions
  runAnalysis: async (platforms, analysisType) => { /* ... */ },
  fetchFindings: async (filters) => { /* ... */ },
  assignFinding: async (id, assignedTo) => { /* ... */ },
  resolveFinding: async (id, notes) => { /* ... */ },
  bulkUpdateFindings: async (updates) => { /* ... */ },
}));
```

## Component Architecture

### Dashboard Components
- **PolicyAnalyzerDashboard**: Main dashboard with metrics and controls
- **PolicyComplianceCard**: Compliance score visualization
- **PlatformSelectionCard**: Multi-platform selection interface
- **AnalysisResultsSection**: Dynamic results display with actions
- **ActivityFeedSection**: Real-time activity updates
- **QuickActionsSection**: Common actions and shortcuts

### Workflow Components
- **FindingsList**: Sortable, filterable findings table
- **FindingDetail**: Detailed view with assignment and resolution
- **BulkActions**: Multi-select operations interface
- **AssignmentModal**: Team member assignment interface
- **ResolutionModal**: Finding resolution with notes

## Integration Patterns

### Real-time Updates
```typescript
// WebSocket integration for live updates
const usePolicyMonitoring = () => {
  useEffect(() => {
    const ws = new WebSocket(`ws://api.kroolo.com/ws/policy/${companyId}`);
    
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'new_violation') {
        addFinding(data.finding);
      }
    };
    
    return () => ws.close();
  }, []);
};
```

### Dynamic Rule Engine
```typescript
// Rule-based compliance checking
const checkRuleCompliance = async (platform, rule) => {
  const ruleChecks = {
    'two_factor_auth': () => checkTwoFactorAuth(platform),
    'data_retention': () => checkDataRetention(platform),
    'access_control': () => checkAccessControl(platform),
    'encryption': () => checkEncryption(platform)
  };
  
  const ruleCheck = ruleChecks[rule.ruleType];
  return ruleCheck ? await ruleCheck() : null;
};
```

### Platform-specific Analysis
```typescript
// Dynamic platform analysis
const analyzePlatformCompliance = async (platform, rules, analysisType) => {
  const findings = [];
  
  for (const rule of rules) {
    const violation = await checkRuleCompliance(platform, rule);
    if (violation) {
      findings.push({
        ...violation,
        platformId: platform.platformId,
        ruleId: rule._id
      });
    }
  }
  
  return { findings, complianceScore: calculateScore(findings) };
};
```

## Security & Performance

### Security Features
- **Company Isolation**: All data scoped to company ID
- **Permission Control**: Role-based access to sensitive operations
- **Audit Logging**: Complete trail of all policy modifications
- **Data Encryption**: Sensitive data encrypted in transit and at rest

### Performance Optimizations
- **Lazy Loading**: Components and data loaded on demand
- **Caching Strategy**: Intelligent caching with automatic invalidation
- **Batch Operations**: Efficient bulk processing for large datasets
- **Connection Pooling**: Optimized database connections

## Deployment & Configuration

### Environment Variables
```bash
MONGODB_URI=mongodb://localhost:27017/enterprise
NEXT_PUBLIC_DEMO_COMPANY_ID=demo-company-123
NEXT_PUBLIC_DEMO_USER_ID=demo-user-456
WEBSOCKET_URL=ws://api.kroolo.com/ws
```

### Database Setup
```bash
# Initialize MongoDB collections
npm run db:migrate

# Seed initial policy rules
npm run db:seed:policies

# Create indexes for performance
npm run db:index
```

### Production Deployment
```bash
# Build optimized production bundle
npm run build

# Start production server
npm start

# Deploy to Kubernetes
kubectl apply -f k8s/prod-enterprise-search-manifest/
```

## Usage Examples

### Running Policy Analysis
```typescript
// Initialize policy store with user context
const { setUserContext, runAnalysis } = usePolicyStore();

// Set user context
setUserContext('company-123', 'user-456');

// Run analysis on selected platforms
await runAnalysis([
  { id: 'github', name: 'GitHub', status: 'connected' },
  { id: 'slack', name: 'Slack', status: 'connected' }
], 'full');
```

### Managing Findings
```typescript
// Assign finding to team member
await assignFinding('finding-123', 'security-team-lead');

// Resolve finding with notes
await resolveFinding('finding-123', 'Implemented 2FA requirement');

// Bulk update multiple findings
await bulkUpdateFindings([
  { id: 'finding-1', data: { severity: 'high' } },
  { id: 'finding-2', data: { assignedTo: 'admin' } }
]);
```

### Creating Custom Rules
```typescript
// Add new compliance rule
await addPolicy({
  name: 'Data Encryption Policy',
  description: 'Ensure all data is encrypted in transit and at rest',
  platforms: ['github', 'slack'],
  ruleType: 'encryption',
  category: 'Security',
  severity: 'critical'
});
```

## Testing

### Unit Tests
```bash
# Run component tests
npm run test:components

# Run API route tests
npm run test:api

# Run store tests
npm run test:stores
```

### Integration Tests
```bash
# Run full workflow tests
npm run test:integration

# Run database tests
npm run test:db
```

### E2E Tests
```bash
# Run end-to-end tests
npm run test:e2e

# Run accessibility tests
npm run test:a11y
```

## Contributing

1. **Fork the repository**
2. **Create feature branch**: `git checkout -b feature/policy-enhancement`
3. **Make changes and test**: `npm run test`
4. **Commit changes**: `git commit -m "Add policy enhancement"`
5. **Push to branch**: `git push origin feature/policy-enhancement`
6. **Create Pull Request**

## Support

For technical support or questions:
- **Documentation**: [docs.kroolo.com/policy-analyzer](https://docs.kroolo.com/policy-analyzer)
- **Issues**: [GitHub Issues](https://github.com/kroolo/enterprise-search/issues)
- **Community**: [Discord](https://discord.gg/kroolo)
- **Email**: support@kroolo.com

---

**Last Updated**: January 2025
**Version**: 2.0.0
**License**: MIT
