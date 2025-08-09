"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  AlertTriangle, 
  Clock, 
  CheckCircle, 
  Eye,
  ExternalLink 
} from "lucide-react";

const findings = [
  {
    id: 1,
    title: "Update GDPR Compliance Documentation",
    category: "Privacy",
    severity: "high" as const,
    status: "open" as const,
    platforms: ["Google Drive", "Slack"],
    timeEstimate: "2-3 hours",
    description: "Missing data processing agreements for EU users",
    recommendation: "Create GDPR compliance documentation template",
    assignedTo: "Legal Team"
  },
  {
    id: 2,
    title: "Enable Two-Factor Authentication",
    category: "Security",
    severity: "medium" as const,
    status: "in_progress" as const,
    platforms: ["GitHub", "Slack"],
    timeEstimate: "1 hour",
    description: "Several team members have not enabled 2FA",
    recommendation: "Enforce 2FA requirement for all team members",
    assignedTo: "IT Admin"
  },
  {
    id: 3,
    title: "Review Data Retention Policies",
    category: "Compliance",
    severity: "low" as const,
    status: "resolved" as const,
    platforms: ["Google Drive"],
    timeEstimate: "30 minutes",
    description: "Old files should be archived according to policy",
    recommendation: "Set up automated data retention workflows",
    assignedTo: "Data Team"
  },
  {
    id: 4,
    title: "Guest Access Review Required",
    category: "Access Control",
    severity: "medium" as const,
    status: "open" as const,
    platforms: ["Microsoft Teams", "Slack"],
    timeEstimate: "1-2 hours",
    description: "Review and audit all guest user permissions",
    recommendation: "Implement quarterly guest access reviews",
    assignedTo: "Security Team"
  },
  {
    id: 5,
    title: "API Key Rotation Policy",
    category: "Security",
    severity: "high" as const,
    status: "open" as const,
    platforms: ["GitHub"],
    timeEstimate: "3-4 hours",
    description: "API keys haven't been rotated in 6 months",
    recommendation: "Implement automated API key rotation",
    assignedTo: "DevOps Team"
  }
];

const reports = [
  {
    id: 1,
    name: "Monthly Compliance Report",
    date: "2025-01-15",
    type: "Scheduled",
    status: "completed"
  },
  {
    id: 2,
    name: "Security Audit Report",
    date: "2025-01-10",
    type: "On-demand",
    status: "completed"
  },
  {
    id: 3,
    name: "GDPR Compliance Assessment",
    date: "2025-01-05",
    type: "Scheduled",
    status: "completed"
  }
];

export function AnalysisResultsSection() {
  const [activeTab, setActiveTab] = useState("findings");
  const [selectedFinding, setSelectedFinding] = useState<typeof findings[0] | null>(null);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'destructive';
      case 'medium': return 'secondary';
      case 'low': return 'outline';
      default: return 'outline';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'destructive';
      case 'in_progress': return 'secondary';
      case 'resolved': return 'default';
      default: return 'outline';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'open': return <AlertTriangle className="w-4 h-4" />;
      case 'in_progress': return <Clock className="w-4 h-4" />;
      case 'resolved': return <CheckCircle className="w-4 h-4" />;
      default: return <AlertTriangle className="w-4 h-4" />;
    }
  };

  const formatStatus = (status: string) => {
    switch (status) {
      case 'open': return 'Open';
      case 'in_progress': return 'In Progress';
      case 'resolved': return 'Resolved';
      default: return status;
    }
  };

  const openFindings = findings.filter(f => f.status === 'open');
  const inProgressFindings = findings.filter(f => f.status === 'in_progress');
  const resolvedFindings = findings.filter(f => f.status === 'resolved');

  return (
    <Card>
      <CardHeader>
        <CardTitle>Analysis Results</CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="findings" className="flex items-center gap-2">
              Findings 
              <Badge variant="secondary" className="text-xs">
                {findings.length}
              </Badge>
            </TabsTrigger>
            <TabsTrigger value="reports" className="flex items-center gap-2">
              Reports
              <Badge variant="secondary" className="text-xs">
                {reports.length}
              </Badge>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="findings" className="mt-4">
            <div className="space-y-4">
              {/* Summary Stats */}
              <div className="grid grid-cols-3 gap-4 p-4 bg-muted/50 rounded-lg">
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-600">{openFindings.length}</div>
                  <div className="text-sm text-muted-foreground">Open</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-yellow-600">{inProgressFindings.length}</div>
                  <div className="text-sm text-muted-foreground">In Progress</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">{resolvedFindings.length}</div>
                  <div className="text-sm text-muted-foreground">Resolved</div>
                </div>
              </div>

              {/* Findings List */}
              <div className="divide-y">
                {findings.map(finding => (
                  <div key={finding.id} className="py-4 hover:bg-accent/50 rounded-lg px-2 transition-colors">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="font-medium">{finding.title}</h4>
                          <Badge variant={getSeverityColor(finding.severity)} className="text-xs">
                            {finding.severity.toUpperCase()}
                          </Badge>
                          <Badge variant={getStatusColor(finding.status)} className="text-xs flex items-center gap-1">
                            {getStatusIcon(finding.status)}
                            {formatStatus(finding.status)}
                          </Badge>
                        </div>
                        
                        <p className="text-sm text-muted-foreground mb-2">
                          {finding.description}
                        </p>
                        
                        <div className="flex flex-wrap gap-2 text-xs">
                          <Badge variant="outline">{finding.category}</Badge>
                          <span className="text-muted-foreground">
                            Platforms: {finding.platforms.join(", ")}
                          </span>
                          <span className="text-muted-foreground">
                            Est. time: {finding.timeEstimate}
                          </span>
                          <span className="text-muted-foreground">
                            Assigned: {finding.assignedTo}
                          </span>
                        </div>
                      </div>
                      
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => setSelectedFinding(finding)}
                      >
                        <Eye className="w-4 h-4" />
                        View Details
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="reports" className="mt-4">
            <div className="space-y-3">
              {reports.map(report => (
                <div key={report.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors">
                  <div>
                    <h4 className="font-medium">{report.name}</h4>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                      <span>Generated: {report.date}</span>
                      <Badge variant="outline">{report.type}</Badge>
                      <Badge variant="default">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        {report.status}
                      </Badge>
                    </div>
                  </div>
                  <Button variant="outline" size="sm">
                    <ExternalLink className="w-4 h-4 mr-2" />
                    Download
                  </Button>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
