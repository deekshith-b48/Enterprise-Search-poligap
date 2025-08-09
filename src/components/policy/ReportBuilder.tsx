'use client';

import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  Plus, 
  Save, 
  Grid, 
  BarChart3, 
  PieChart, 
  TrendingUp, 
  Activity,
  Table,
  Gauge,
  Clock,
  Settings,
  Eye,
  Edit3,
  Trash2,
  GripVertical,
  Layout
} from 'lucide-react';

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

interface ReportBuilderProps {
  report?: Report | null;
  onClose: () => void;
  onSave: (report: Report) => void;
}

const widgetTypes = [
  {
    type: 'chart',
    name: 'Chart',
    icon: BarChart3,
    description: 'Line, bar, pie charts and more',
    defaultSize: { width: 6, height: 4 },
    subtypes: ['line', 'bar', 'pie', 'area', 'scatter']
  },
  {
    type: 'table',
    name: 'Table',
    icon: Table,
    description: 'Tabular data display',
    defaultSize: { width: 8, height: 6 },
    subtypes: ['basic', 'paginated', 'sortable', 'filtered']
  },
  {
    type: 'metric',
    name: 'Metric',
    icon: TrendingUp,
    description: 'Single key performance indicator',
    defaultSize: { width: 3, height: 2 },
    subtypes: ['number', 'percentage', 'currency', 'trend']
  },
  {
    type: 'gauge',
    name: 'Gauge',
    icon: Gauge,
    description: 'Progress and status indicators',
    defaultSize: { width: 4, height: 4 },
    subtypes: ['radial', 'linear', 'speedometer']
  },
  {
    type: 'timeline',
    name: 'Timeline',
    icon: Clock,
    description: 'Chronological event display',
    defaultSize: { width: 12, height: 6 },
    subtypes: ['vertical', 'horizontal', 'grouped']
  }
];

export const ReportBuilder: React.FC<ReportBuilderProps> = ({
  report,
  onClose,
  onSave
}) => {
  const [reportData, setReportData] = useState<Partial<Report>>({
    name: report?.name || '',
    description: report?.description || '',
    type: report?.type || 'custom',
    status: report?.status || 'draft',
    widgets: report?.widgets || [],
    createdAt: report?.createdAt || new Date(),
    updatedAt: new Date(),
    createdBy: report?.createdBy || 'current-user'
  });

  const [selectedWidget, setSelectedWidget] = useState<ReportWidgetConfig | null>(null);
  const [showWidgetConfig, setShowWidgetConfig] = useState(false);
  const [draggedWidget, setDraggedWidget] = useState<string | null>(null);

  const handleSave = () => {
    const finalReport: Report = {
      id: report?.id || Date.now().toString(),
      name: reportData.name!,
      description: reportData.description!,
      type: reportData.type!,
      status: reportData.status!,
      widgets: reportData.widgets!,
      schedule: report?.schedule,
      lastGenerated: report?.lastGenerated,
      createdAt: reportData.createdAt!,
      updatedAt: reportData.updatedAt!,
      createdBy: reportData.createdBy!
    };

    onSave(finalReport);
  };

  const addWidget = (widgetType: any) => {
    const newWidget: ReportWidgetConfig = {
      id: `widget-${Date.now()}`,
      type: widgetType.type,
      title: `New ${widgetType.name}`,
      position: { x: 0, y: 0 },
      size: widgetType.defaultSize,
      config: {
        subtype: widgetType.subtypes[0],
        dataSource: 'policies',
        color: 'blue'
      }
    };

    setReportData(prev => ({
      ...prev,
      widgets: [...(prev.widgets || []), newWidget]
    }));
  };

  const updateWidget = (widgetId: string, updates: Partial<ReportWidgetConfig>) => {
    setReportData(prev => ({
      ...prev,
      widgets: (prev.widgets || []).map(widget => 
        widget.id === widgetId ? { ...widget, ...updates } : widget
      )
    }));
  };

  const deleteWidget = (widgetId: string) => {
    setReportData(prev => ({
      ...prev,
      widgets: (prev.widgets || []).filter(widget => widget.id !== widgetId)
    }));
  };

  const getWidgetIcon = (type: string) => {
    const widgetType = widgetTypes.find(wt => wt.type === type);
    return widgetType?.icon || Settings;
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 20 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden flex"
      >
        {/* Left Panel - Report Config */}
        <div className="w-80 border-r border-gray-200 dark:border-gray-700 flex flex-col">
          {/* Header */}
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                {report ? 'Edit Report' : 'Create Report'}
              </h2>
              <button
                onClick={onClose}
                className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Report Details Form */}
          <div className="flex-1 p-6 space-y-6 overflow-y-auto">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Report Name
              </label>
              <input
                type="text"
                value={reportData.name}
                onChange={(e) => setReportData(prev => ({ ...prev, name: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter report name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Description
              </label>
              <textarea
                value={reportData.description}
                onChange={(e) => setReportData(prev => ({ ...prev, description: e.target.value }))}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Describe what this report shows"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Report Type
              </label>
              <select
                value={reportData.type}
                onChange={(e) => setReportData(prev => ({ ...prev, type: e.target.value as any }))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="compliance">Compliance</option>
                <option value="risk">Risk</option>
                <option value="activity">Activity</option>
                <option value="custom">Custom</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Status
              </label>
              <select
                value={reportData.status}
                onChange={(e) => setReportData(prev => ({ ...prev, status: e.target.value as any }))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="draft">Draft</option>
                <option value="active">Active</option>
                <option value="scheduled">Scheduled</option>
              </select>
            </div>

            {/* Widget Palette */}
            <div>
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Add Widgets
              </h3>
              <div className="space-y-2">
                {widgetTypes.map((widgetType) => {
                  const Icon = widgetType.icon;
                  return (
                    <motion.button
                      key={widgetType.type}
                      onClick={() => addWidget(widgetType)}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="w-full p-3 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center space-x-3"
                    >
                      <Icon className="w-5 h-5 text-blue-600" />
                      <div className="text-left">
                        <div className="font-medium text-gray-900 dark:text-white">
                          {widgetType.name}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          {widgetType.description}
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex space-x-3">
            <motion.button
              onClick={onClose}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              Cancel
            </motion.button>
            <motion.button
              onClick={handleSave}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              disabled={!reportData.name || !reportData.description}
              className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-lg transition-colors flex items-center justify-center space-x-2"
            >
              <Save className="w-4 h-4" />
              <span>Save Report</span>
            </motion.button>
          </div>
        </div>

        {/* Right Panel - Report Canvas */}
        <div className="flex-1 flex flex-col">
          {/* Canvas Header */}
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Layout className="w-5 h-5 text-gray-600" />
                <h3 className="font-semibold text-gray-900 dark:text-white">Report Canvas</h3>
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                {reportData.widgets?.length || 0} widget{(reportData.widgets?.length || 0) !== 1 ? 's' : ''}
              </div>
            </div>
          </div>

          {/* Canvas */}
          <div className="flex-1 p-6 bg-gray-50 dark:bg-gray-900 overflow-auto">
            {reportData.widgets && reportData.widgets.length > 0 ? (
              <div className="grid grid-cols-12 gap-4 min-h-full">
                {reportData.widgets.map((widget) => {
                  const Icon = getWidgetIcon(widget.type);
                  return (
                    <motion.div
                      key={widget.id}
                      layout
                      style={{
                        gridColumn: `span ${widget.size.width}`,
                        gridRow: `span ${widget.size.height}`
                      }}
                      className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 relative group hover:shadow-md transition-shadow"
                    >
                      {/* Widget Header */}
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <Icon className="w-4 h-4 text-blue-600" />
                          <span className="font-medium text-gray-900 dark:text-white text-sm">
                            {widget.title}
                          </span>
                        </div>
                        <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => {
                              setSelectedWidget(widget);
                              setShowWidgetConfig(true);
                            }}
                            className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                          >
                            <Edit3 className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => deleteWidget(widget.id)}
                            className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                          <button className="p-1 text-gray-400 hover:text-gray-600 transition-colors cursor-move">
                            <GripVertical className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      {/* Widget Content Preview */}
                      <div className="h-24 bg-gray-100 dark:bg-gray-700 rounded flex items-center justify-center">
                        <div className="text-center">
                          <Icon className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {widget.type} preview
                          </div>
                        </div>
                      </div>

                      {/* Widget Info */}
                      <div className="mt-3 text-xs text-gray-500 dark:text-gray-400">
                        <div>Type: {widget.config.subtype || widget.type}</div>
                        <div>Size: {widget.size.width}x{widget.size.height}</div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            ) : (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <Grid className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                    Empty Canvas
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400">
                    Add widgets from the left panel to start building your report
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {/* Widget Configuration Modal */}
      <AnimatePresence>
        {showWidgetConfig && selectedWidget && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-60 p-4"
            onClick={() => setShowWidgetConfig(false)}
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md"
            >
              <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Configure Widget
                  </h3>
                  <button
                    onClick={() => setShowWidgetConfig(false)}
                    className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Widget Title
                  </label>
                  <input
                    type="text"
                    value={selectedWidget.title}
                    onChange={(e) => setSelectedWidget({ ...selectedWidget, title: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Width
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="12"
                      value={selectedWidget.size.width}
                      onChange={(e) => setSelectedWidget({ 
                        ...selectedWidget, 
                        size: { ...selectedWidget.size, width: parseInt(e.target.value) }
                      })}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Height
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="12"
                      value={selectedWidget.size.height}
                      onChange={(e) => setSelectedWidget({ 
                        ...selectedWidget, 
                        size: { ...selectedWidget.size, height: parseInt(e.target.value) }
                      })}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="flex space-x-3 pt-4">
                  <button
                    onClick={() => setShowWidgetConfig(false)}
                    className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      updateWidget(selectedWidget.id, selectedWidget);
                      setShowWidgetConfig(false);
                    }}
                    className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                  >
                    Save
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
