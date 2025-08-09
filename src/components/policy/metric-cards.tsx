"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, FileText, AlertTriangle, Users } from "lucide-react";

interface MetricCardProps {
  count: number;
  trend: string;
}

interface RiskCardProps {
  level: string;
  trend: string;
}

export function ActionPoliciesCard({ count, trend }: MetricCardProps) {
  const isPositive = trend.startsWith('+');
  
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
          <FileText className="w-4 h-4" />
          Active Policies
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between">
          <div className="text-2xl font-bold">{count}</div>
          <div className={`flex items-center gap-1 text-sm ${
            isPositive ? 'text-green-600' : 'text-red-600'
          }`}>
            {isPositive ? (
              <TrendingUp className="w-4 h-4" />
            ) : (
              <TrendingDown className="w-4 h-4" />
            )}
            {trend}
          </div>
        </div>
        <p className="text-xs text-muted-foreground mt-2">
          Policies currently active
        </p>
      </CardContent>
    </Card>
  );
}

export function RiskScoreCard({ level, trend }: RiskCardProps) {
  const getRiskColor = (level: string) => {
    switch (level.toLowerCase()) {
      case 'low': return 'text-green-600';
      case 'medium': return 'text-yellow-600';
      case 'high': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getBadgeVariant = (level: string) => {
    switch (level.toLowerCase()) {
      case 'low': return 'default';
      case 'medium': return 'secondary';
      case 'high': return 'destructive';
      default: return 'outline';
    }
  };
  
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" />
          Risk Level
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between">
          <Badge variant={getBadgeVariant(level)} className="text-sm">
            {level}
          </Badge>
          <div className={`flex items-center gap-1 text-sm ${
            trend.startsWith('+') ? 'text-red-600' : 'text-green-600'
          }`}>
            {trend.startsWith('+') ? (
              <TrendingUp className="w-4 h-4" />
            ) : (
              <TrendingDown className="w-4 h-4" />
            )}
            {trend}
          </div>
        </div>
        <p className="text-xs text-muted-foreground mt-2">
          Overall risk assessment
        </p>
      </CardContent>
    </Card>
  );
}

export function TeamMembersCard({ count, trend }: MetricCardProps) {
  const isPositive = trend.startsWith('+');
  
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
          <Users className="w-4 h-4" />
          Team Members
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between">
          <div className="text-2xl font-bold">{count}</div>
          <div className={`flex items-center gap-1 text-sm ${
            isPositive ? 'text-green-600' : 'text-red-600'
          }`}>
            {isPositive ? (
              <TrendingUp className="w-4 h-4" />
            ) : (
              <TrendingDown className="w-4 h-4" />
            )}
            {trend}
          </div>
        </div>
        <p className="text-xs text-muted-foreground mt-2">
          Active team members
        </p>
      </CardContent>
    </Card>
  );
}
