import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { 
  Calendar, 
  User, 
  Users, 
  Shield, 
  AlertTriangle,
  CheckCircle,
  Clock,
  FileText,
  Tag,
  Server,
  Award
} from 'lucide-react';
import { PolicyItem } from '@/stores/enhanced-policy-store';

interface PolicyPreviewProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  policy: PolicyItem | null;
  onEdit?: () => void;
}

export function PolicyPreview({ 
  open, 
  onOpenChange, 
  policy, 
  onEdit 
}: PolicyPreviewProps) {
  if (!policy) return null;

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'draft': return <FileText className="w-4 h-4 text-gray-600" />;
      case 'under_review': return <Clock className="w-4 h-4 text-yellow-600" />;
      case 'deprecated': return <AlertTriangle className="w-4 h-4 text-red-600" />;
      default: return <FileText className="w-4 h-4 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800 border-green-200';
      case 'draft': return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'under_review': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'deprecated': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getComplianceColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="space-y-3">
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <DialogTitle className="text-2xl font-semibold">
                {policy.title}
              </DialogTitle>
              <div className="flex items-center gap-2">
                {getStatusIcon(policy.status)}
                <Badge className={getStatusColor(policy.status)}>
                  {policy.status.replace('_', ' ').toUpperCase()}
                </Badge>
                <Badge className={getPriorityColor(policy.priority)}>
                  {policy.priority.toUpperCase()}
                </Badge>
                <Badge variant="outline">{policy.category}</Badge>
              </div>
            </div>
            
            {onEdit && (
              <Button onClick={onEdit} variant="outline">
                Edit Policy
              </Button>
            )}
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* Policy Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Policy Overview
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-medium mb-2">Description</h4>
                <p className="text-gray-700 leading-relaxed">
                  {policy.description}
                </p>
              </div>

              <Separator />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
                    <Calendar className="w-4 h-4" />
                    Last Modified
                  </div>
                  <p className="text-sm">
                    {new Date(policy.lastModified).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
                    <User className="w-4 h-4" />
                    Created By
                  </div>
                  <p className="text-sm">{policy.createdBy}</p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
                    <Shield className="w-4 h-4" />
                    Version
                  </div>
                  <p className="text-sm">{policy.version}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Compliance Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="w-5 h-5" />
                Compliance & Risk
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-600">Compliance Score</span>
                    <span className={`text-lg font-semibold ${getComplianceColor(policy.compliance.score)}`}>
                      {policy.compliance.score}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full transition-all duration-500 ${
                        policy.compliance.score >= 90 ? 'bg-green-500' :
                        policy.compliance.score >= 70 ? 'bg-yellow-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${policy.compliance.score}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
                    <AlertTriangle className="w-4 h-4" />
                    Active Rules
                  </div>
                  <p className="text-2xl font-semibold">{policy.ruleCount}</p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
                    <AlertTriangle className="w-4 h-4" />
                    Violations
                  </div>
                  <p className="text-2xl font-semibold text-red-600">{policy.violationCount}</p>
                </div>
              </div>

              {policy.compliance.frameworks.length > 0 && (
                <>
                  <Separator />
                  <div>
                    <h4 className="font-medium mb-2">Compliance Frameworks</h4>
                    <div className="flex flex-wrap gap-2">
                      {policy.compliance.frameworks.map(framework => (
                        <Badge key={framework} variant="outline">
                          {framework}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </>
              )}

              <Separator />

              <div>
                <div className="flex items-center gap-2 text-sm font-medium text-gray-600 mb-2">
                  <Calendar className="w-4 h-4" />
                  Last Assessment
                </div>
                <p className="text-sm">
                  {new Date(policy.compliance.lastAssessment).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Assignment & Platforms */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Team Assignment */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Team Assignment
                </CardTitle>
              </CardHeader>
              <CardContent>
                {policy.assignedTo.length > 0 ? (
                  <div className="space-y-2">
                    {policy.assignedTo.map(team => (
                      <div key={team} className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-gray-500" />
                        <span className="text-sm">{team}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">No teams assigned</p>
                )}
              </CardContent>
            </Card>

            {/* Platforms */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Server className="w-5 h-5" />
                  Platforms
                </CardTitle>
              </CardHeader>
              <CardContent>
                {policy.platform.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {policy.platform.map(platform => (
                      <Badge key={platform} variant="secondary">
                        {platform}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">No platforms specified</p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Tags */}
          {policy.tags.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Tag className="w-5 h-5" />
                  Tags
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {policy.tags.map(tag => (
                    <Badge key={tag} variant="outline">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
