'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BarChart3, 
  FileText, 
  Download, 
  Plus, 
  Filter, 
  Calendar,
  Search,
  Grid3X3,
  List,
  Clock,
  AlertCircle,
  CheckCircle,
  TrendingUp,
  Users,
  Shield,
  Settings,
  Eye,
  Edit3,
  Trash2,
  Share2
} from 'lucide-react';
import useEnhancedPolicyStore from '@/stores/enhanced-policy-store';
import { ReportBuilder } from '@/components/policy/ReportBuilder';
import { ReportWidget } from '@/components/policy/ReportWidget';
import { ReportExport } from '@/components/policy/ReportExport';
import { ReportScheduler } from '@/components/policy/ReportScheduler';

interface Report {
  id: string;
  name: string;
  description: string;
  type: 'compliance' | 'risk' | 'activity' | 'custom';
  status: 'draft' | 'active' | 'scheduled' | 'completed';
  widgets: ReportWidgetConfig[];
  schedule?: {
    frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly';
    time: string;
    enabled: boolean;
  };
  lastGenerated?: Date;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
}

interface ReportWidgetConfig {
  id: string;
  type: 'chart' | 'table' | 'metric' | 'gauge' | 'timeline';
  title: string;
  position: { x: number; y: number };
  size: { width: number; height: number };
  config: Record<string, any>;
}

const ReportsPage: React.FC = () => {
  const [reports, setReports] = useState<Report[]>([]);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'compliance' | 'risk' | 'activity' | 'custom'>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'draft' | 'active' | 'scheduled' | 'completed'>('all');
  const [showReportBuilder, setShowReportBuilder] = useState(false);
  const [showExportDialog, setShowExportDialog] = useState(false);
  const [showSchedulerDialog, setShowSchedulerDialog] = useState(false);

  // Get policy store data
  const { 
    policies, 
    platforms, 
    fetchPolicies, 
    loading: isLoading
  } = useEnhancedPolicyStore();

  useEffect(() => {
    fetchPolicies();
    loadReports();
  }, [fetchPolicies]);

  const loadReports = () => {
    // Mock reports data - in real app, this would come from API
    const mockReports: Report[] = [
      {
        id: '1',
        name: 'Monthly Compliance Summary',
        description: 'Comprehensive monthly compliance report with key metrics and trends',
        type: 'compliance',
        status: 'active',
        widgets: [
          {
            id: 'w1',
            type: 'chart',
            title: 'Compliance Score Trend',
            position: { x: 0, y: 0 },
            size: { width: 6, height: 4 },
            config: { chartType: 'line', dataSource: 'compliance' }
          },
          {
            id: 'w2',
            type: 'metric',
            title: 'Overall Compliance',
            position: { x: 6, y: 0 },
            size: { width: 3, height: 2 },
            config: { value: 87, unit: '%', color: 'green' }
          }
        ],
        schedule: {
          frequency: 'monthly',
          time: '09:00',
          enabled: true
        },
        lastGenerated: new Date('2024-01-15'),
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-15'),
        createdBy: 'admin'
      },
      {
        id: '2',
        name: 'Risk Assessment Dashboard',
        description: 'Real-time risk monitoring and assessment report',
        type: 'risk',
        status: 'active',
        widgets: [
          {
            id: 'w3',
            type: 'gauge',
            title: 'Risk Level',
            position: { x: 0, y: 0 },
            size: { width: 4, height: 4 },
            config: { value: 65, max: 100, color: 'orange' }
          }
        ],
        schedule: {
          frequency: 'weekly',
          time: '08:00',
          enabled: true
        },
        lastGenerated: new Date('2024-01-14'),
        createdAt: new Date('2024-01-05'),
        updatedAt: new Date('2024-01-14'),
        createdBy: 'admin'
      },
      {
        id: '3',
        name: 'Activity Report',
        description: 'Weekly activity and user engagement report',
        type: 'activity',
        status: 'draft',
        widgets: [
          {
            id: 'w4',
            type: 'timeline',
            title: 'Recent Activities',
            position: { x: 0, y: 0 },
            size: { width: 12, height: 6 },
            config: { limit: 50, dateRange: 'week' }
          }
        ],
        createdAt: new Date('2024-01-10'),
        updatedAt: new Date('2024-01-12'),
        createdBy: 'user1'
      }
    ];

    setReports(mockReports);
  };

  const filteredReports = reports.filter(report => {
    const matchesSearch = report.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         report.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || report.type === filterType;
    const matchesStatus = filterStatus === 'all' || report.status === filterStatus;
    
    return matchesSearch && matchesType && matchesStatus;
  });

  const getStatusIcon = (status: Report['status']) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'draft':
        return <Edit3 className="w-4 h-4 text-yellow-500" />;
      case 'scheduled':
        return <Clock className="w-4 h-4 text-blue-500" />;
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-gray-500" />;
      default:
        return <AlertCircle className="w-4 h-4 text-gray-400" />;
    }
  };

  const getTypeIcon = (type: Report['type']) => {
    switch (type) {
      case 'compliance':
        return <Shield className="w-5 h-5 text-blue-500" />;
      case 'risk':
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      case 'activity':
        return <Users className="w-5 h-5 text-green-500" />;
      case 'custom':
        return <Settings className="w-5 h-5 text-purple-500" />;
      default:
        return <FileText className="w-5 h-5 text-gray-500" />;
    }
  };

  const handleCreateReport = () => {
    setSelectedReport(null);
    setShowReportBuilder(true);
  };

  const handleEditReport = (report: Report) => {
    setSelectedReport(report);
    setShowReportBuilder(true);
  };

  const handleDeleteReport = (reportId: string) => {
    setReports(reports.filter(r => r.id !== reportId));
  };

  const handleViewReport = (report: Report) => {
    setSelectedReport(report);
    // In a real app, this would navigate to the report view
    console.log('Viewing report:', report);
  };

  const handleExportReport = (report: Report) => {
    setSelectedReport(report);
    setShowExportDialog(true);
  };

  const handleScheduleReport = (report: Report) => {
    setSelectedReport(report);
    setShowSchedulerDialog(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <BarChart3 className="w-6 h-6 text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Reports</h1>
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              {filteredReports.length} report{filteredReports.length !== 1 ? 's' : ''}
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search reports..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 w-64 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* View Mode Toggle */}
            <div className="flex items-center bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded ${viewMode === 'grid' ? 'bg-white dark:bg-gray-600 shadow-sm' : ''}`}
              >
                <Grid3X3 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded ${viewMode === 'list' ? 'bg-white dark:bg-gray-600 shadow-sm' : ''}`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>

            {/* Create Report Button */}
            <motion.button
              onClick={handleCreateReport}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Create Report</span>
            </motion.button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-3">
        <div className="flex items-center space-x-4">
          <Filter className="w-4 h-4 text-gray-500" />
          
          {/* Type Filter */}
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as any)}
            className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Types</option>
            <option value="compliance">Compliance</option>
            <option value="risk">Risk</option>
            <option value="activity">Activity</option>
            <option value="custom">Custom</option>
          </select>

          {/* Status Filter */}
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as any)}
            className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Status</option>
            <option value="draft">Draft</option>
            <option value="active">Active</option>
            <option value="scheduled">Scheduled</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-6">
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : filteredReports.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No reports found</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-4">
              {searchTerm || filterType !== 'all' || filterStatus !== 'all' 
                ? 'Try adjusting your filters or search criteria.' 
                : 'Get started by creating your first report.'}
            </p>
            <motion.button
              onClick={handleCreateReport}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
            >
              Create Report
            </motion.button>
          </div>
        ) : (
          <motion.div 
            layout
            className={viewMode === 'grid' 
              ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" 
              : "space-y-4"
            }
          >
            <AnimatePresence>
              {filteredReports.map((report) => (
                <motion.div
                  key={report.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  whileHover={{ y: -2 }}
                  className={`bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-md transition-all duration-200 ${
                    viewMode === 'list' ? 'flex items-center p-4' : 'p-6'
                  }`}
                >
                  {viewMode === 'grid' ? (
                    <>
                      {/* Grid View */}
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          {getTypeIcon(report.type)}
                          <div>
                            <h3 className="font-semibold text-gray-900 dark:text-white">{report.name}</h3>
                            <div className="flex items-center space-x-2 mt-1">
                              {getStatusIcon(report.status)}
                              <span className="text-xs text-gray-500 dark:text-gray-400 capitalize">
                                {report.status}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <p className="text-gray-600 dark:text-gray-300 text-sm mb-4 line-clamp-2">
                        {report.description}
                      </p>

                      <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mb-4">
                        <span>{report.widgets.length} widget{report.widgets.length !== 1 ? 's' : ''}</span>
                        {report.lastGenerated && (
                          <span>
                            Last: {report.lastGenerated.toLocaleDateString()}
                          </span>
                        )}
                      </div>

                      {report.schedule?.enabled && (
                        <div className="flex items-center space-x-2 mb-4 p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                          <Clock className="w-4 h-4 text-blue-600" />
                          <span className="text-xs text-blue-600 dark:text-blue-400">
                            Scheduled {report.schedule.frequency} at {report.schedule.time}
                          </span>
                        </div>
                      )}

                      <div className="flex items-center space-x-2">
                        <motion.button
                          onClick={() => handleViewReport(report)}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className="flex-1 px-3 py-2 bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg text-xs font-medium transition-colors"
                        >
                          <Eye className="w-3 h-3 mr-1 inline" />
                          View
                        </motion.button>
                        
                        <motion.button
                          onClick={() => handleEditReport(report)}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className="px-3 py-2 bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 text-gray-600 dark:text-gray-300 rounded-lg text-xs transition-colors"
                        >
                          <Edit3 className="w-3 h-3" />
                        </motion.button>

                        <motion.button
                          onClick={() => handleExportReport(report)}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className="px-3 py-2 bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 text-gray-600 dark:text-gray-300 rounded-lg text-xs transition-colors"
                        >
                          <Download className="w-3 h-3" />
                        </motion.button>

                        <motion.button
                          onClick={() => handleDeleteReport(report.id)}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className="px-3 py-2 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400 rounded-lg text-xs transition-colors"
                        >
                          <Trash2 className="w-3 h-3" />
                        </motion.button>
                      </div>
                    </>
                  ) : (
                    <>
                      {/* List View */}
                      <div className="flex items-center space-x-4 flex-1">
                        {getTypeIcon(report.type)}
                        <div className="flex-1">
                          <div className="flex items-center space-x-3">
                            <h3 className="font-semibold text-gray-900 dark:text-white">{report.name}</h3>
                            <div className="flex items-center space-x-1">
                              {getStatusIcon(report.status)}
                              <span className="text-xs text-gray-500 dark:text-gray-400 capitalize">
                                {report.status}
                              </span>
                            </div>
                            {report.schedule?.enabled && (
                              <div className="flex items-center space-x-1 px-2 py-1 bg-blue-50 dark:bg-blue-900/20 rounded">
                                <Clock className="w-3 h-3 text-blue-600" />
                                <span className="text-xs text-blue-600 dark:text-blue-400">
                                  {report.schedule.frequency}
                                </span>
                              </div>
                            )}
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">{report.description}</p>
                        </div>
                        
                        <div className="text-xs text-gray-500 dark:text-gray-400 text-right">
                          <div>{report.widgets.length} widgets</div>
                          {report.lastGenerated && (
                            <div>Last: {report.lastGenerated.toLocaleDateString()}</div>
                          )}
                        </div>

                        <div className="flex items-center space-x-2">
                          <motion.button
                            onClick={() => handleViewReport(report)}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="p-2 bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg transition-colors"
                          >
                            <Eye className="w-4 h-4" />
                          </motion.button>
                          
                          <motion.button
                            onClick={() => handleEditReport(report)}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="p-2 bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 text-gray-600 dark:text-gray-300 rounded-lg transition-colors"
                          >
                            <Edit3 className="w-4 h-4" />
                          </motion.button>

                          <motion.button
                            onClick={() => handleExportReport(report)}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="p-2 bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 text-gray-600 dark:text-gray-300 rounded-lg transition-colors"
                          >
                            <Download className="w-4 h-4" />
                          </motion.button>

                          <motion.button
                            onClick={() => handleDeleteReport(report.id)}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="p-2 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </motion.button>
                        </div>
                      </div>
                    </>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {/* Dialogs */}
      <AnimatePresence>
        {showReportBuilder && (
          <ReportBuilder
            report={selectedReport}
            onClose={() => {
              setShowReportBuilder(false);
              setSelectedReport(null);
            }}
            onSave={(report) => {
              if (selectedReport) {
                setReports(reports.map(r => r.id === report.id ? report : r));
              } else {
                setReports([...reports, { ...report, id: Date.now().toString() }]);
              }
              setShowReportBuilder(false);
              setSelectedReport(null);
            }}
          />
        )}

        {showExportDialog && selectedReport && (
          <ReportExport
            report={selectedReport}
            onClose={() => {
              setShowExportDialog(false);
              setSelectedReport(null);
            }}
          />
        )}

        {showSchedulerDialog && selectedReport && (
          <ReportScheduler
            report={selectedReport}
            onClose={() => {
              setShowSchedulerDialog(false);
              setSelectedReport(null);
            }}
            onSave={(schedule) => {
              setReports(reports.map(r => 
                r.id === selectedReport.id 
                  ? { ...r, schedule }
                  : r
              ));
              setShowSchedulerDialog(false);
              setSelectedReport(null);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default ReportsPage;
