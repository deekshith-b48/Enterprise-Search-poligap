"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Clock, 
  AlertTriangle, 
  CheckCircle, 
  User 
} from "lucide-react";

const activities = [
  {
    id: 1,
    type: "analysis_completed",
    title: "GitHub Policy Analysis Completed",
    description: "Found 3 security policy violations",
    timestamp: "2 hours ago",
    severity: "medium",
    user: "System"
  },
  {
    id: 2,
    type: "policy_updated",
    title: "GDPR Policy Updated",
    description: "Data retention policy updated to 24 months",
    timestamp: "4 hours ago",
    severity: "low",
    user: "Legal Team"
  },
  {
    id: 3,
    type: "violation_resolved",
    title: "API Key Rotation Completed",
    description: "All GitHub API keys have been rotated",
    timestamp: "6 hours ago",
    severity: "high",
    user: "DevOps Team"
  },
  {
    id: 4,
    type: "new_finding",
    title: "New Compliance Issue Detected",
    description: "Slack guest access needs review",
    timestamp: "1 day ago",
    severity: "medium",
    user: "System"
  },
  {
    id: 5,
    type: "user_action",
    title: "2FA Enabled for Team Member",
    description: "john.doe@company.com enabled two-factor authentication",
    timestamp: "2 days ago",
    severity: "low",
    user: "John Doe"
  }
];

export function RecentActivity() {
  const getActivityIcon = (type: string, severity: string) => {
    switch (type) {
      case "analysis_completed":
        return <CheckCircle className="w-4 h-4 text-blue-500" />;
      case "policy_updated":
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case "violation_resolved":
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case "new_finding":
        return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      case "user_action":
        return <User className="w-4 h-4 text-blue-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'destructive';
      case 'medium': return 'secondary';
      case 'low': return 'outline';
      default: return 'outline';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          Recent Activity
          <Button variant="ghost" size="sm">
            View All
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activities.map(activity => (
            <div key={activity.id} className="flex gap-3">
              <div className="flex-shrink-0 mt-1">
                {getActivityIcon(activity.type, activity.severity)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-sm font-medium truncate">
                    {activity.title}
                  </p>
                  <Badge variant={getSeverityColor(activity.severity)} className="text-xs ml-2">
                    {activity.severity}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mb-1">
                  {activity.description}
                </p>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span>{activity.timestamp}</span>
                  <span>•</span>
                  <span>by {activity.user}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
