"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  AlertTriangle, 
  Clock, 
  CheckCircle, 
  Eye,
  MoreHorizontal,
  Filter
} from "lucide-react";

const alerts = [
  {
    id: 'alert-1',
    title: 'Critical: API Keys Exposed in GitHub Repository',
    description: 'Sensitive API keys detected in public repository commits',
    severity: 'critical' as const,
    platform: 'GitHub',
    category: 'Security',
    status: 'open' as const,
    detectedAt: '2025-01-15 14:30',
    affectedResources: ['repo/backend-api', 'repo/frontend-config'],
    recommendation: 'Immediately rotate exposed keys and implement secret scanning'
  },
  {
    id: 'alert-2',
    title: 'Medium: Excessive Guest Permissions in Slack',
    description: 'Multiple guest users have elevated channel permissions',
    severity: 'medium' as const,
    platform: 'Slack',
    category: 'Access Control',
    status: 'investigating' as const,
    detectedAt: '2025-01-15 12:15',
    affectedResources: ['#engineering', '#product-planning'],
    recommendation: 'Review and restrict guest user permissions'
  },
  {
    id: 'alert-3',
    title: 'Low: Outdated Data Retention Settings',
    description: 'Google Drive retention policies have not been updated for 6 months',
    severity: 'low' as const,
    platform: 'Google Drive',
    category: 'Compliance',
    status: 'acknowledged' as const,
    detectedAt: '2025-01-14 09:45',
    affectedResources: ['Shared Drives', 'Team Folders'],
    recommendation: 'Update retention policies according to new regulations'
  },
  {
    id: 'alert-4',
    title: 'High: Unencrypted Data Transfer Detected',
    description: 'Microsoft Teams file sharing using unencrypted protocols',
    severity: 'high' as const,
    platform: 'Microsoft Teams',
    category: 'Data Protection',
    status: 'resolved' as const,
    detectedAt: '2025-01-13 16:20',
    affectedResources: ['File Sharing', 'External Collaboration'],
    recommendation: 'Enforce encrypted file transfer protocols'
  },
  {
    id: 'alert-5',
    title: 'Medium: GDPR Compliance Gap',
    description: 'Missing data processing agreements for EU user data',
    severity: 'medium' as const,
    platform: 'Multiple',
    category: 'Privacy',
    status: 'in_progress' as const,
    detectedAt: '2025-01-12 11:00',
    affectedResources: ['User Database', 'Analytics Platform'],
    recommendation: 'Complete GDPR documentation and user consent flows'
  }
];

export default function RiskAlertsPage() {
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'destructive';
      case 'high': return 'destructive';
      case 'medium': return 'secondary';
      case 'low': return 'outline';
      default: return 'outline';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical': return <AlertTriangle className="w-4 h-4 text-red-600" />;
      case 'high': return <AlertTriangle className="w-4 h-4 text-orange-600" />;
      case 'medium': return <AlertTriangle className="w-4 h-4 text-yellow-600" />;
      case 'low': return <AlertTriangle className="w-4 h-4 text-blue-600" />;
      default: return <AlertTriangle className="w-4 h-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'destructive';
      case 'investigating': return 'secondary';
      case 'in_progress': return 'secondary';
      case 'acknowledged': return 'outline';
      case 'resolved': return 'default';
      default: return 'outline';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'open': return <AlertTriangle className="w-4 h-4" />;
      case 'investigating': return <Clock className="w-4 h-4" />;
      case 'in_progress': return <Clock className="w-4 h-4" />;
      case 'acknowledged': return <Eye className="w-4 h-4" />;
      case 'resolved': return <CheckCircle className="w-4 h-4" />;
      default: return <AlertTriangle className="w-4 h-4" />;
    }
  };

  const formatStatus = (status: string) => {
    return status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const criticalAlerts = alerts.filter(a => a.severity === 'critical');
  const highAlerts = alerts.filter(a => a.severity === 'high');
  const mediumAlerts = alerts.filter(a => a.severity === 'medium');
  const lowAlerts = alerts.filter(a => a.severity === 'low');
  const openAlerts = alerts.filter(a => a.status === 'open');

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold">Risk Alerts</h1>
          <p className="text-muted-foreground">Monitor and respond to security and compliance risks</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Filter className="w-4 h-4 mr-2" />
            Filter Alerts
          </Button>
          <Button className="bg-primary hover:bg-primary/90">
            Create Alert Rule
          </Button>
        </div>
      </div>

      {/* Alert Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Critical</p>
                <p className="text-2xl font-bold text-red-600">{criticalAlerts.length}</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">High</p>
                <p className="text-2xl font-bold text-orange-600">{highAlerts.length}</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Medium</p>
                <p className="text-2xl font-bold text-yellow-600">{mediumAlerts.length}</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Low</p>
                <p className="text-2xl font-bold text-blue-600">{lowAlerts.length}</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Open</p>
                <p className="text-2xl font-bold">{openAlerts.length}</p>
              </div>
              <Clock className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Alerts List */}
      <Card>
        <CardHeader>
          <CardTitle>All Risk Alerts</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {alerts.map(alert => (
              <div key={alert.id} className="border rounded-lg p-4 hover:bg-accent/50 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3 flex-1">
                    {getSeverityIcon(alert.severity)}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-medium">{alert.title}</h4>
                        <Badge variant={getSeverityColor(alert.severity)}>
                          {alert.severity.toUpperCase()}
                        </Badge>
                        <Badge variant={getStatusColor(alert.status)} className="flex items-center gap-1">
                          {getStatusIcon(alert.status)}
                          {formatStatus(alert.status)}
                        </Badge>
                      </div>
                      
                      <p className="text-sm text-muted-foreground mb-3">
                        {alert.description}
                      </p>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">
                            <strong>Platform:</strong> {alert.platform}
                          </p>
                          <p className="text-muted-foreground">
                            <strong>Category:</strong> {alert.category}
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">
                            <strong>Detected:</strong> {alert.detectedAt}
                          </p>
                          <p className="text-muted-foreground">
                            <strong>Resources:</strong> {alert.affectedResources.join(', ')}
                          </p>
                        </div>
                      </div>
                      
                      <div className="mt-3 p-3 bg-muted/50 rounded-md">
                        <p className="text-sm">
                          <strong>Recommendation:</strong> {alert.recommendation}
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      <Eye className="w-4 h-4" />
                      View Details
                    </Button>
                    <Button variant="ghost" size="sm">
                      <MoreHorizontal className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
