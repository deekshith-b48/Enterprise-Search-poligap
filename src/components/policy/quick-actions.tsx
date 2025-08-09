"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Scan, 
  FileText, 
  Shield, 
  Download,
  Settings,
  Users 
} from "lucide-react";

const quickActions = [
  {
    id: "run_scan",
    title: "Run Quick Scan",
    description: "Scan all connected platforms",
    icon: Scan,
    color: "text-blue-600",
    action: "scan"
  },
  {
    id: "generate_report",
    title: "Generate Report",
    description: "Create compliance summary",
    icon: FileText,
    color: "text-green-600",
    action: "report"
  },
  {
    id: "update_policies",
    title: "Update Policies",
    description: "Modify organization policies",
    icon: Shield,
    color: "text-purple-600",
    action: "policies"
  },
  {
    id: "export_data",
    title: "Export Data",
    description: "Download compliance data",
    icon: Download,
    color: "text-orange-600",
    action: "export"
  },
  {
    id: "manage_users",
    title: "Manage Users",
    description: "Review user permissions",
    icon: Users,
    color: "text-indigo-600",
    action: "users"
  },
  {
    id: "settings",
    title: "Settings",
    description: "Configure analyzer settings",
    icon: Settings,
    color: "text-gray-600",
    action: "settings"
  }
];

export function QuickActions() {
  const handleAction = (action: string) => {
    switch (action) {
      case "scan":
        console.log("Starting quick scan...");
        break;
      case "report":
        console.log("Generating report...");
        break;
      case "policies":
        console.log("Opening policy editor...");
        break;
      case "export":
        console.log("Exporting data...");
        break;
      case "users":
        console.log("Opening user management...");
        break;
      case "settings":
        console.log("Opening settings...");
        break;
      default:
        console.log("Unknown action:", action);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick Actions</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 gap-2">
          {quickActions.map(action => {
            const Icon = action.icon;
            return (
              <Button
                key={action.id}
                variant="ghost"
                className="h-auto p-3 justify-start hover:bg-accent/50"
                onClick={() => handleAction(action.action)}
              >
                <div className="flex items-center gap-3 w-full">
                  <Icon className={`w-5 h-5 ${action.color}`} />
                  <div className="text-left">
                    <div className="font-medium text-sm">{action.title}</div>
                    <div className="text-xs text-muted-foreground">
                      {action.description}
                    </div>
                  </div>
                </div>
              </Button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
