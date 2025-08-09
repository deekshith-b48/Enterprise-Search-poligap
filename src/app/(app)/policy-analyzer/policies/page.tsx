'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Search,
  Filter,
  Plus,
  FileText,
  Eye,
  Edit,
  Trash2,
  Upload,
  MoreHorizontal,
  Calendar,
  Users,
  Grid,
  List
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { PolicyEditor } from '@/components/policy/policy-editor';
import { PolicyPreview } from '@/components/policy/policy-preview';
import { PolicyImportDialog } from '@/components/policy/policy-import-dialog';
import useEnhancedPolicyStore, { PolicyItem } from '@/stores/enhanced-policy-store';

export default function PoliciesPage() {
  const { 
    policies, 
    fetchPolicies, 
    createPolicy, 
    updatePolicy, 
    deletePolicy,
    loading,
    error,
    clearError
  } = useEnhancedPolicyStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedPriority, setSelectedPriority] = useState('all');
  const [sortBy, setSortBy] = useState('lastModified');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedPolicy, setSelectedPolicy] = useState<PolicyItem | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [showImportDialog, setShowImportDialog] = useState(false);

  // Load policies on component mount
  useEffect(() => {
    fetchPolicies();
  }, [fetchPolicies]);

  // Filter and sort policies with real-time updates
  const filteredPolicies = useMemo(() => {
    let filtered = policies.filter(policy => {
      const matchesSearch = policy.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           policy.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           policy.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
      
      const matchesCategory = selectedCategory === 'all' || policy.category === selectedCategory;
      const matchesStatus = selectedStatus === 'all' || policy.status === selectedStatus;
      const matchesPriority = selectedPriority === 'all' || policy.priority === selectedPriority;
      
      return matchesSearch && matchesCategory && matchesStatus && matchesPriority;
    });

    // Sort policies
    filtered.sort((a, b) => {
      let aValue, bValue;
      
      switch (sortBy) {
        case 'title':
          aValue = a.title.toLowerCase();
          bValue = b.title.toLowerCase();
          break;
        case 'lastModified':
          aValue = new Date(a.lastModified).getTime();
          bValue = new Date(b.lastModified).getTime();
          break;
        case 'priority':
          const priorityOrder = { low: 1, medium: 2, high: 3, critical: 4 };
          aValue = priorityOrder[a.priority];
          bValue = priorityOrder[b.priority];
          break;
        case 'compliance':
          aValue = a.compliance.score;
          bValue = b.compliance.score;
          break;
        default:
          aValue = new Date(a.lastModified).getTime();
          bValue = new Date(b.lastModified).getTime();
      }
      
      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    return filtered;
  }, [policies, searchTerm, selectedCategory, selectedStatus, selectedPriority, sortBy, sortOrder]);

  // Extract unique values for filters
  const categories = useMemo(() => {
    const unique = Array.from(new Set(policies.map(p => p.category)));
    return ['all', ...unique.sort()];
  }, [policies]);

  const statuses = useMemo(() => {
    const unique = Array.from(new Set(policies.map(p => p.status)));
    return ['all', ...unique.sort()];
  }, [policies]);

  const priorities = useMemo(() => {
    return ['all', 'low', 'medium', 'high', 'critical'];
  }, []);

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

  const handleCreatePolicy = () => {
    setSelectedPolicy(null);
    setIsEditing(true);
  };

  const handleEditPolicy = (policy: PolicyItem) => {
    setSelectedPolicy(policy);
    setIsEditing(true);
  };

  const handleDeletePolicy = async (policyId: string) => {
    if (window.confirm('Are you sure you want to delete this policy?')) {
      await deletePolicy(policyId);
    }
  };

  const handleSavePolicy = async (policyData: Partial<PolicyItem>) => {
    if (selectedPolicy) {
      // Update existing policy
      await updatePolicy(selectedPolicy.id, policyData);
    } else {
      // Create new policy
      await createPolicy({
        title: policyData.title || '',
        description: policyData.description || '',
        category: policyData.category || 'General',
        status: 'draft',
        version: '1.0.0',
        createdBy: 'Current User',
        assignedTo: [],
        priority: policyData.priority || 'medium',
        compliance: {
          frameworks: [],
          lastAssessment: new Date().toISOString(),
          score: 0
        },
        tags: policyData.tags || [],
        platform: policyData.platform || [],
        ruleCount: 0,
        violationCount: 0,
      });
    }
    setIsEditing(false);
    setSelectedPolicy(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white p-6 space-y-8">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-3xl font-light text-gray-900 tracking-tight">
            Policy Management
          </h1>
          <p className="text-gray-600 mt-1 font-light">
            Manage, track, and maintain organizational policies across all platforms
          </p>
        </div>
        
        <div className="flex items-center space-x-4">
          <Badge variant="outline" className="px-3 py-1">
            {filteredPolicies.length} Policies
          </Badge>
          
          <Button
            variant="outline"
            onClick={() => setShowImportDialog(true)}
          >
            <Upload className="w-4 h-4 mr-2" />
            Import
          </Button>
          
          <Button
            onClick={handleCreatePolicy}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Policy
          </Button>
        </div>
      </motion.div>

      {/* Search and Filters */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white rounded-lg border border-gray-200 p-6 space-y-4"
      >
        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            placeholder="Search policies by title, description, or tags..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 w-full"
          />
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-500" />
            <span className="text-sm font-medium text-gray-700">Filters:</span>
          </div>
          
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-1 border border-gray-200 rounded-md text-sm bg-white"
          >
            {categories.map(category => (
              <option key={category} value={category}>
                {category === 'all' ? 'All Categories' : category}
              </option>
            ))}
          </select>
          
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-1 border border-gray-200 rounded-md text-sm bg-white"
          >
            {statuses.map(status => (
              <option key={status} value={status}>
                {status === 'all' ? 'All Statuses' : status.replace('_', ' ').toUpperCase()}
              </option>
            ))}
          </select>
          
          <select
            value={selectedPriority}
            onChange={(e) => setSelectedPriority(e.target.value)}
            className="px-3 py-1 border border-gray-200 rounded-md text-sm bg-white"
          >
            {priorities.map(priority => (
              <option key={priority} value={priority}>
                {priority === 'all' ? 'All Priorities' : priority.toUpperCase()}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-2 ml-auto">
            <span className="text-sm text-gray-500">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-1 border border-gray-200 rounded-md text-sm bg-white"
            >
              <option value="lastModified">Last Modified</option>
              <option value="title">Title</option>
              <option value="priority">Priority</option>
              <option value="compliance">Compliance Score</option>
            </select>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
            >
              {sortOrder === 'asc' ? '↑' : '↓'}
            </Button>
            
            <div className="flex border border-gray-200 rounded-md">
              <Button
                variant={viewMode === 'grid' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('grid')}
                className="rounded-r-none"
              >
                <Grid className="w-4 h-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('list')}
                className="rounded-l-none"
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Policy Grid/List */}
      <AnimatePresence>
        {viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPolicies.map((policy, index) => (
              <motion.div
                key={policy.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className="h-full hover:shadow-lg transition-all duration-200 cursor-pointer group">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg font-semibold group-hover:text-blue-600 transition-colors">
                          {policy.title}
                        </CardTitle>
                        <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                          {policy.description}
                        </p>
                      </div>
                      
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => setSelectedPolicy(policy)}>
                            <Eye className="w-4 h-4 mr-2" />
                            View
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleEditPolicy(policy)}>
                            <Edit className="w-4 h-4 mr-2" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleDeletePolicy(policy.id)}>
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="space-y-4">
                    {/* Status and Priority */}
                    <div className="flex items-center gap-2">
                      <Badge className={getStatusColor(policy.status)}>
                        {policy.status.replace('_', ' ')}
                      </Badge>
                      <Badge className={getPriorityColor(policy.priority)}>
                        {policy.priority}
                      </Badge>
                    </div>

                    {/* Compliance Score */}
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Compliance Score</span>
                        <span className="font-medium">{policy.compliance.score}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${
                            policy.compliance.score >= 90 ? 'bg-green-500' :
                            policy.compliance.score >= 70 ? 'bg-yellow-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${policy.compliance.score}%` }}
                        />
                      </div>
                    </div>

                    {/* Meta Information */}
                    <div className="space-y-2 text-xs text-gray-500">
                      <div className="flex items-center justify-between">
                        <span>Rules: {policy.ruleCount}</span>
                        <span>Violations: {policy.violationCount}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        <span>Modified: {new Date(policy.lastModified).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        <span>By: {policy.createdBy}</span>
                      </div>
                    </div>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-1">
                      {policy.tags.slice(0, 3).map(tag => (
                        <Badge key={tag} variant="outline" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                      {policy.tags.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{policy.tags.length - 3}
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredPolicies.map((policy, index) => (
              <motion.div
                key={policy.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ delay: index * 0.02 }}
              >
                <Card className="hover:shadow-md transition-all duration-200 cursor-pointer group">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1 grid grid-cols-1 md:grid-cols-6 gap-4 items-center">
                        <div className="md:col-span-2">
                          <h3 className="font-semibold group-hover:text-blue-600 transition-colors">
                            {policy.title}
                          </h3>
                          <p className="text-sm text-gray-600 truncate">
                            {policy.description}
                          </p>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <Badge className={getStatusColor(policy.status)}>
                            {policy.status.replace('_', ' ')}
                          </Badge>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <Badge className={getPriorityColor(policy.priority)}>
                            {policy.priority}
                          </Badge>
                        </div>
                        
                        <div className="text-center">
                          <div className="text-sm font-medium">{policy.compliance.score}%</div>
                          <div className="text-xs text-gray-500">Compliance</div>
                        </div>
                        
                        <div className="text-right">
                          <div className="text-sm text-gray-600">
                            {new Date(policy.lastModified).toLocaleDateString()}
                          </div>
                          <div className="text-xs text-gray-500">
                            {policy.violationCount} violations
                          </div>
                        </div>
                      </div>
                      
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => setSelectedPolicy(policy)}>
                            <Eye className="w-4 h-4 mr-2" />
                            View
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleEditPolicy(policy)}>
                            <Edit className="w-4 h-4 mr-2" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleDeletePolicy(policy.id)}>
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>

      {/* Empty State */}
      {filteredPolicies.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-12"
        >
          <FileText className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <h3 className="text-lg font-medium mb-2 text-gray-900">No Policies Found</h3>
          <p className="text-gray-600 mb-4">
            {searchTerm || selectedCategory !== 'all' || selectedStatus !== 'all' 
              ? 'Try adjusting your search or filter criteria'
              : 'Create your first policy to get started'
            }
          </p>
          <Button onClick={handleCreatePolicy}>
            <Plus className="w-4 h-4 mr-2" />
            Create Policy
          </Button>
        </motion.div>
      )}

      {/* Dialogs */}
      <PolicyPreview
        open={!!selectedPolicy && !isEditing}
        onOpenChange={() => setSelectedPolicy(null)}
        policy={selectedPolicy}
        onEdit={() => {
          setIsEditing(true);
        }}
      />

      <PolicyEditor
        open={isEditing}
        onOpenChange={setIsEditing}
        policy={selectedPolicy}
        onSave={handleSavePolicy}
        loading={loading}
      />

      <PolicyImportDialog
        open={showImportDialog}
        onOpenChange={setShowImportDialog}
        onImport={(importedPolicies) => {
          // Handle import logic here
          console.log('Importing policies:', importedPolicies);
          setShowImportDialog(false);
        }}
      />
    </div>
  );
}
