import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { X, Plus, Save, Loader2 } from 'lucide-react';
import { PolicyItem } from '@/stores/enhanced-policy-store';

interface PolicyEditorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  policy?: PolicyItem | null;
  onSave: (policy: Partial<PolicyItem>) => void;
  loading?: boolean;
}

export function PolicyEditor({ 
  open, 
  onOpenChange, 
  policy, 
  onSave, 
  loading = false 
}: PolicyEditorProps) {
  const [formData, setFormData] = useState<Partial<PolicyItem>>({
    title: '',
    description: '',
    category: 'General',
    priority: 'medium',
    tags: [],
    platform: [],
    compliance: {
      frameworks: [],
      lastAssessment: new Date().toISOString(),
      score: 0
    }
  });
  const [newTag, setNewTag] = useState('');
  const [newPlatform, setNewPlatform] = useState('');
  const [newFramework, setNewFramework] = useState('');

  useEffect(() => {
    if (policy) {
      setFormData(policy);
    } else {
      setFormData({
        title: '',
        description: '',
        category: 'General',
        priority: 'medium',
        tags: [],
        platform: [],
        compliance: {
          frameworks: [],
          lastAssessment: new Date().toISOString(),
          score: 0
        }
      });
    }
  }, [policy, open]);

  const handleSave = () => {
    onSave(formData);
  };

  const addTag = () => {
    if (newTag.trim() && !formData.tags?.includes(newTag.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...(prev.tags || []), newTag.trim()]
      }));
      setNewTag('');
    }
  };

  const removeTag = (tag: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags?.filter(t => t !== tag) || []
    }));
  };

  const addPlatform = () => {
    if (newPlatform.trim() && !formData.platform?.includes(newPlatform.trim())) {
      setFormData(prev => ({
        ...prev,
        platform: [...(prev.platform || []), newPlatform.trim()]
      }));
      setNewPlatform('');
    }
  };

  const removePlatform = (platform: string) => {
    setFormData(prev => ({
      ...prev,
      platform: prev.platform?.filter(p => p !== platform) || []
    }));
  };

  const addFramework = () => {
    if (newFramework.trim() && !formData.compliance?.frameworks?.includes(newFramework.trim())) {
      setFormData(prev => ({
        ...prev,
        compliance: {
          ...prev.compliance,
          frameworks: [...(prev.compliance?.frameworks || []), newFramework.trim()],
          lastAssessment: prev.compliance?.lastAssessment || new Date().toISOString(),
          score: prev.compliance?.score || 0
        }
      }));
      setNewFramework('');
    }
  };

  const removeFramework = (framework: string) => {
    setFormData(prev => ({
      ...prev,
      compliance: {
        ...prev.compliance,
        frameworks: prev.compliance?.frameworks?.filter(f => f !== framework) || [],
        lastAssessment: prev.compliance?.lastAssessment || new Date().toISOString(),
        score: prev.compliance?.score || 0
      }
    }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {policy ? 'Edit Policy' : 'Create New Policy'}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Basic Information */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                placeholder="Enter policy title"
              />
            </div>

            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Enter policy description"
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="category">Category</Label>
                <select
                  id="category"
                  value={formData.category}
                  onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-200 rounded-md text-sm bg-white"
                >
                  <option value="General">General</option>
                  <option value="Security">Security</option>
                  <option value="Access Control">Access Control</option>
                  <option value="Data Protection">Data Protection</option>
                  <option value="Compliance">Compliance</option>
                  <option value="Risk Management">Risk Management</option>
                </select>
              </div>

              <div>
                <Label htmlFor="priority">Priority</Label>
                <select
                  id="priority"
                  value={formData.priority}
                  onChange={(e) => setFormData(prev => ({ 
                    ...prev, 
                    priority: e.target.value as PolicyItem['priority']
                  }))}
                  className="w-full px-3 py-2 border border-gray-200 rounded-md text-sm bg-white"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>
            </div>
          </div>

          {/* Tags */}
          <div>
            <Label>Tags</Label>
            <div className="space-y-2">
              <div className="flex gap-2">
                <Input
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  placeholder="Add tag"
                  onKeyPress={(e) => e.key === 'Enter' && addTag()}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addTag}
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.tags?.map(tag => (
                  <Badge key={tag} variant="secondary" className="gap-1">
                    {tag}
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-auto p-0 hover:bg-transparent"
                      onClick={() => removeTag(tag)}
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          {/* Platforms */}
          <div>
            <Label>Platforms</Label>
            <div className="space-y-2">
              <div className="flex gap-2">
                <Input
                  value={newPlatform}
                  onChange={(e) => setNewPlatform(e.target.value)}
                  placeholder="Add platform"
                  onKeyPress={(e) => e.key === 'Enter' && addPlatform()}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addPlatform}
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.platform?.map(platform => (
                  <Badge key={platform} variant="outline" className="gap-1">
                    {platform}
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-auto p-0 hover:bg-transparent"
                      onClick={() => removePlatform(platform)}
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          {/* Compliance Frameworks */}
          <div>
            <Label>Compliance Frameworks</Label>
            <div className="space-y-2">
              <div className="flex gap-2">
                <Input
                  value={newFramework}
                  onChange={(e) => setNewFramework(e.target.value)}
                  placeholder="Add compliance framework"
                  onKeyPress={(e) => e.key === 'Enter' && addFramework()}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addFramework}
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.compliance?.frameworks?.map(framework => (
                  <Badge key={framework} variant="outline" className="gap-1">
                    {framework}
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-auto p-0 hover:bg-transparent"
                      onClick={() => removeFramework(framework)}
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={loading || !formData.title?.trim()}
            >
              {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              <Save className="w-4 h-4 mr-2" />
              {policy ? 'Update Policy' : 'Create Policy'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
