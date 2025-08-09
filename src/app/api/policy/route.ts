import { NextRequest, NextResponse } from 'next/server';

// Mock data for demonstration of dynamic policy analysis
const mockPolicies = [
  {
    _id: 'policy-1',
    name: 'Data Access Control Policy',
    description: 'Controls access to sensitive enterprise data',
    category: 'data-security',
    severity: 'high',
    isActive: true,
    createdBy: { name: 'System Admin', email: 'admin@company.com' },
    complianceScore: 85,
    activeViolations: 3,
    totalChecks: 20
  },
  {
    _id: 'policy-2', 
    name: 'File Sharing Compliance',
    description: 'Ensures secure file sharing practices',
    category: 'compliance',
    severity: 'medium',
    isActive: true,
    createdBy: { name: 'Compliance Officer', email: 'compliance@company.com' },
    complianceScore: 92,
    activeViolations: 1,
    totalChecks: 15
  }
];

const mockFindings = [
  {
    _id: 'finding-1',
    title: 'Unauthorized File Access Detected',
    description: 'Multiple users accessed sensitive files without proper authorization',
    severity: 'high',
    status: 'open',
    source: 'google-drive',
    category: 'data-security',
    createdBy: { name: 'Security Bot', email: 'security@company.com' },
    assignedTo: null,
    createdAt: new Date('2024-01-15T10:30:00Z')
  },
  {
    _id: 'finding-2',
    title: 'External Sharing Policy Violation',
    description: 'Documents shared externally without approval',
    severity: 'medium',
    status: 'in_progress',
    source: 'sharepoint',
    category: 'compliance',
    createdBy: { name: 'Compliance Bot', email: 'compliance@company.com' },
    assignedTo: { name: 'Jane Smith', email: 'jane@company.com' },
    createdAt: new Date('2024-01-14T15:20:00Z')
  }
];

const mockRules = [
  {
    _id: 'rule-1',
    name: 'Sensitive Data Classification',
    description: 'Automatically classify and protect sensitive data',
    category: 'data-protection',
    isActive: true,
    severity: 'high',
    createdBy: { name: 'Data Officer', email: 'data@company.com' }
  },
  {
    _id: 'rule-2',
    name: 'External Access Monitoring',
    description: 'Monitor and control external access to company resources',
    category: 'access-control',
    isActive: true,
    severity: 'medium',
    createdBy: { name: 'Security Admin', email: 'security@company.com' }
  }
];

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const companyId = searchParams.get('companyId');
    const analysisType = searchParams.get('analysisType') || 'summary';
    
    if (!companyId) {
      return NextResponse.json(
        { error: 'Company ID is required' },
        { status: 400 }
      );
    }

    if (analysisType === 'findings') {
      // Return mock findings
      return NextResponse.json({
        success: true,
        findings: mockFindings,
        total: mockFindings.length
      });
    }

    if (analysisType === 'rules') {
      // Return mock rules
      return NextResponse.json({
        success: true,
        rules: mockRules,
        total: mockRules.length
      });
    }

    // Default: return policies with compliance data
    const totalViolations = mockFindings.filter(f => f.status === 'open').length;
    const totalRules = mockPolicies.length;
    const overallCompliance = totalRules > 0 ? 
      ((totalRules - totalViolations) / totalRules) * 100 : 100;

    return NextResponse.json({
      success: true,
      policies: mockPolicies,
      metrics: {
        totalPolicies: totalRules,
        totalViolations,
        overallCompliance: Math.round(overallCompliance),
        lastUpdated: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('Policy API Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { platforms, analysisType = 'full', companyId, userId } = body;

    if (!platforms || !Array.isArray(platforms)) {
      return NextResponse.json(
        { error: 'Platforms array is required' },
        { status: 400 }
      );
    }

    if (!companyId || !userId) {
      return NextResponse.json(
        { error: 'Company ID and User ID are required' },
        { status: 400 }
      );
    }

    // Mock connected platforms
    const connectedPlatforms = platforms.map(platform => ({
      _id: `platform-${platform}`,
      platform: platform,
      isActive: true,
      status: 'connected'
    }));

    if (connectedPlatforms.length === 0) {
      return NextResponse.json(
        { error: 'No connected platforms found for analysis' },
        { status: 400 }
      );
    }

    // Use mock enterprise rules
    const enterpriseRules = mockRules;

    if (enterpriseRules.length === 0) {
      return NextResponse.json(
        { error: 'No active enterprise rules found' },
        { status: 400 }
      );
    }

    // Perform dynamic policy analysis
    const analysisResults = await performDynamicPolicyAnalysis(
      connectedPlatforms,
      enterpriseRules,
      analysisType,
      companyId
    );

    // Mock creating flagged issues (in real implementation, these would be saved to database)
    const violations = analysisResults.violations.map((result: any, index: number) => ({
      _id: `violation-${Date.now()}-${index}`,
      title: result.title,
      description: result.description,
      severity: result.severity,
      status: 'open',
      source: result.platform,
      category: result.category,
      createdBy: userId,
      createdAt: new Date(),
      metadata: {
        ruleId: result.ruleId,
        platform: result.platform,
        analysisType: analysisType,
        timestamp: new Date()
      }
    }));

    return NextResponse.json({
      success: true,
      analysisId: analysisResults.analysisId,
      summary: {
        totalPlatforms: connectedPlatforms.length,
        rulesAnalyzed: enterpriseRules.length,
        violationsFound: violations.length,
        complianceScore: analysisResults.complianceScore
      },
      violations,
      recommendations: analysisResults.recommendations
    });

  } catch (error) {
    console.error('Policy Analysis Error:', error);
    return NextResponse.json(
      { error: 'Failed to perform policy analysis' },
      { status: 500 }
    );
  }
}

async function performDynamicPolicyAnalysis(
  connectedPlatforms: any[], 
  enterpriseRules: any[], 
  analysisType: string, 
  companyId: string
) {
  const analysisId = `analysis_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const violations: any[] = [];
  const recommendations: any[] = [];
  
  // Simulate dynamic policy analysis
  for (const platform of connectedPlatforms) {
    for (const rule of enterpriseRules) {
      // Mock analysis logic - in real implementation, this would connect to actual platforms
      const mockViolationChance = Math.random();
      
      if (mockViolationChance < 0.3) { // 30% chance of violation
        violations.push({
          analysisId,
          ruleId: rule._id,
          title: `Policy Violation: ${rule.name}`,
          description: `Violation detected on ${platform.platform} platform for rule: ${rule.description}`,
          severity: rule.severity || 'medium',
          platform: platform.platform,
          category: rule.category || 'compliance',
          detectedAt: new Date(),
          metadata: {
            platformId: platform._id,
            integrationStatus: platform.status
          }
        });
      }
    }
  }

  // Generate recommendations based on violations
  if (violations.length > 0) {
    const platformGroups = violations.reduce((acc: any, violation: any) => {
      acc[violation.platform] = (acc[violation.platform] || 0) + 1;
      return acc;
    }, {});

    for (const [platform, count] of Object.entries(platformGroups)) {
      const violationCount = count as number;
      recommendations.push({
        type: 'platform_review',
        priority: violationCount > 3 ? 'high' : 'medium',
        title: `Review ${platform} Configuration`,
        description: `${count} violations detected on ${platform}. Consider reviewing platform configuration and access controls.`,
        actionItems: [
          `Audit ${platform} user permissions`,
          `Review security settings`,
          `Update compliance policies`
        ]
      });
    }
  }

  const complianceScore = enterpriseRules.length > 0 
    ? Math.round(((enterpriseRules.length - violations.length) / enterpriseRules.length) * 100)
    : 100;

  return {
    analysisId,
    violations,
    recommendations,
    complianceScore,
    analysisDate: new Date(),
    platformsCovered: connectedPlatforms.map(p => p.platform),
    rulesEvaluated: enterpriseRules.length
  };
}
