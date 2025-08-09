'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert } from '@/components/ui/alert';
import { usePolicyAnalyzerStore } from '@/stores/policy-store';
import { Shield, AlertTriangle, CheckCircle, TrendingUp, Loader2, Zap, Search, Plus } from 'lucide-react';
import { AnalysisResultsSection } from '@/components/policy/analysis-results';
import { RecentActivity } from '@/components/policy/activity-feed';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ElementType;
  className?: string;
  trend?: {
    value: string;
    isPositive: boolean;
  };
}

const StatCard = ({ title, value, icon: Icon, className = '', trend }: StatCardProps) => {
  return (
    <Card className={`p-4 border border-gray-100 shadow-sm hover:shadow-md transition-all ${className}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</p>
          <p className="text-2xl font-semibold mt-1 dark:text-white">{value}</p>
          {trend && (
            <span className={`text-xs mt-1 inline-flex items-center ${trend.isPositive ? 'text-green-600' : 'text-red-600'}`}>
              {trend.isPositive ? '↑' : '↓'} {trend.value}
            </span>
          )}
        </div>
        <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-900/30">
          <Icon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
        </div>
      </div>
    </Card>
  );
};

export default function PolicyAnalyzerDashboard() {
  const {
    violations = [],
    complianceMetrics = [],
    isAnalyzing,
    loading,
    error,
    runAnalysis,
    setError
  } = usePolicyAnalyzerStore();

  const [availablePlatforms, setAvailablePlatforms] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'overview' | 'policies' | 'violations'>('overview');

  // Mock data initialization
  useEffect(() => {
    // Simulate loading data
    setAvailablePlatforms([
      { id: 'github', name: 'GitHub', status: 'connected', lastSync: '2025-01-15T10:30:00Z' },
      { id: 'slack', name: 'Slack', status: 'connected', lastSync: '2025-01-15T09:15:00Z' },
      { id: 'google-drive', name: 'Google Drive', status: 'connected', lastSync: '2025-01-15T08:45:00Z' },
      { id: 'microsoft-teams', name: 'Microsoft Teams', status: 'disconnected' },
      { id: 'dropbox', name: 'Dropbox', status: 'error', lastSync: '2025-01-14T16:20:00Z' }
    ]);
  }, []);

  const handleRunAnalysis = async () => {
    try {
      await runAnalysis();
    } catch (error) {
      console.error('Analysis failed:', error);
      setError('Failed to run analysis');
    }
  };

  // Calculate overall compliance score from metrics
  const overallComplianceScore = complianceMetrics.length > 0 
    ? Math.round(complianceMetrics.reduce((acc, metric) => acc + metric.percentage, 0) / complianceMetrics.length)
    : 0;
  
  // Get compliance status
  const getComplianceStatus = (score: number) => {
    if (score >= 90) return { label: 'Excellent', color: 'text-green-600', bg: 'bg-green-50 dark:bg-green-900/30' };
    if (score >= 80) return { label: 'Good', color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-900/30' };
    if (score >= 70) return { label: 'Fair', color: 'text-yellow-600', bg: 'bg-yellow-50 dark:bg-yellow-900/30' };
    return { label: 'Needs Attention', color: 'text-red-600', bg: 'bg-red-50 dark:bg-red-900/30' };
  };
  
  const complianceStatus = getComplianceStatus(overallComplianceScore);
  
  // Filter violations based on search query
  const filteredViolations = violations.filter(violation => 
    violation.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    violation.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  // Get critical and high priority violations count
  const criticalIssues = violations.filter(v => v.severity === 'critical').length;
  const highPriorityIssues = violations.filter(v => v.severity === 'high').length;
  const activeIssues = violations.filter(v => v.status === 'open' || v.status === 'investigating').length;
  const resolvedIssues = violations.filter(v => v.status === 'resolved').length;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 md:p-6">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-semibold text-gray-900 dark:text-white">Policy Analyzer</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Monitor and analyze compliance across your connected platforms
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search policies or violations..."
              className="w-full pl-10 pr-4 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="px-3 py-1.5 border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-green-500"></div>
                <span className="text-sm font-medium">{availablePlatforms.filter(p => p.status === 'connected').length} Connected</span>
              </div>
            </Badge>
            <Button
              onClick={handleRunAnalysis}
              disabled={isAnalyzing || loading}
              className="bg-blue-600 hover:bg-blue-700 text-white transition-colors"
              size="sm"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4 mr-2" />
                  Run Analysis
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <Alert variant="destructive" className="border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/30">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0" />
            <span className="text-sm text-red-700 dark:text-red-300">{error}</span>
          </div>
        </Alert>
      )}

      {/* Compliance Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard 
          title="Overall Compliance" 
          value={`${overallComplianceScore}%`} 
          icon={Shield}
          className={complianceStatus.bg}
          trend={{
            value: overallComplianceScore >= 80 ? '+5%' : '-2%',
            isPositive: overallComplianceScore >= 80
          }}
        />
        
        <StatCard 
          title="Active Issues" 
          value={activeIssues} 
          icon={AlertTriangle}
          className="bg-white dark:bg-gray-800"
          trend={{
            value: activeIssues > 0 ? `${criticalIssues} critical` : 'No issues',
            isPositive: activeIssues === 0
          }}
        />
        
        <StatCard 
          title="Resolved Issues" 
          value={resolvedIssues} 
          icon={CheckCircle}
          className="bg-white dark:bg-gray-800"
          trend={{
            value: 'This month',
            isPositive: true
          }}
        />
        
        <StatCard 
          title="Connected Platforms" 
          value={availablePlatforms.filter(p => p.status === 'connected').length} 
          icon={TrendingUp}
          className="bg-white dark:bg-gray-800"
          trend={{
            value: availablePlatforms.filter(p => p.status === 'error').length > 0 
              ? `${availablePlatforms.filter(p => p.status === 'error').length} need attention` 
              : 'All good',
            isPositive: availablePlatforms.filter(p => p.status === 'error').length === 0
          }}
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Platform Selection & Compliance Breakdown */}
        <div className="space-y-6">
          {/* Platform Selection Card */}
          <Card className="border border-gray-200 dark:border-gray-800">
            <div className="p-4 border-b border-gray-200 dark:border-gray-800">
              <h3 className="font-medium text-gray-900 dark:text-white">Connected Platforms</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                {availablePlatforms.filter(p => p.status === 'connected').length} of {availablePlatforms.length} connected
              </p>
            </div>
            <div className="divide-y divide-gray-200 dark:divide-gray-800">
              {availablePlatforms.map((platform) => (
                <div 
                  key={platform.id} 
                  className="flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${
                      platform.status === 'connected' ? 'bg-green-500' : 
                      platform.status === 'error' ? 'bg-red-500' : 'bg-gray-300'
                    }`}></div>
                    <span className="text-sm font-medium text-gray-900 dark:text-white">{platform.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      platform.status === 'connected' 
                        ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' 
                        : platform.status === 'error'
                          ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                          : 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300'
                    }`}>
                      {platform.status === 'connected' 
                        ? 'Connected' 
                        : platform.status === 'error' 
                          ? 'Error' 
                          : 'Disconnected'}
                    </span>
                    {platform.lastSync && (
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {new Date(platform.lastSync).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div className="p-4 border-t border-gray-200 dark:border-gray-800">
              <Button variant="outline" size="sm" className="w-full">
                <Plus className="w-4 h-4 mr-2" />
                Add Platform
              </Button>
            </div>
          </Card>

          {/* Compliance Breakdown */}
          <Card className="border border-gray-200 dark:border-gray-800">
            <div className="p-4 border-b border-gray-200 dark:border-gray-800">
              <h3 className="font-medium text-gray-900 dark:text-white">Compliance by Category</h3>
            </div>
            <div className="p-4 space-y-4">
              {complianceMetrics.map((metric) => {
                const status = getComplianceStatus(metric.percentage);
                return (
                  <div key={metric.category} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{metric.category}</span>
                      <span className="text-sm font-medium">{Math.round(metric.percentage)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-800 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${status.color.replace('text', 'bg')}`}
                        style={{ width: `${metric.percentage}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        {/* Right Column - Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Tabs */}
          <div className="border-b border-gray-200 dark:border-gray-800">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setActiveTab('overview')}
                className={`py-3 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'overview' 
                    ? 'border-blue-500 text-blue-600 dark:text-blue-400' 
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200'
                }`}
              >
                Analysis Results
              </button>
              <button
                onClick={() => setActiveTab('activity')}
                className={`py-3 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'activity' 
                    ? 'border-blue-500 text-blue-600 dark:text-blue-400' 
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200'
                }`}
              >
                Recent Activity
                {activeIssues > 0 && (
                  <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300">
                    {activeIssues}
                  </span>
                )}
              </button>
            </nav>
          </div>

          {/* Tab Content */}
          <div className="space-y-6">
            {activeTab === 'overview' ? <AnalysisResultsSection /> : <RecentActivity />}
          </div>
        </div>
      </div>

      {/* Analysis Status */}
      {isAnalyzing && (
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="p-6">
            <div className="flex items-center space-x-3">
              <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
              <div>
                <h3 className="font-medium text-blue-900">Analysis in Progress</h3>
                <p className="text-sm text-blue-700">
                  Scanning connected platforms for policy violations...
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
