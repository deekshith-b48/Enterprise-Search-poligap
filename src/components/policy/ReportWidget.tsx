'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { 
  BarChart3, 
  PieChart, 
  TrendingUp, 
  Activity,
  Table,
  Gauge,
  Clock,
  Settings
} from 'lucide-react';

interface ReportWidgetConfig {
  id: string;
  type: 'chart' | 'table' | 'metric' | 'gauge' | 'timeline';
  title: string;
  position: { x: number; y: number };
  size: { width: number; height: number };
  config: Record<string, any>;
}

interface ReportWidgetProps {
  widget: ReportWidgetConfig;
  data?: any;
  onEdit?: (widget: ReportWidgetConfig) => void;
  onDelete?: (widgetId: string) => void;
  isEditable?: boolean;
}

export const ReportWidget: React.FC<ReportWidgetProps> = ({
  widget,
  data,
  onEdit,
  onDelete,
  isEditable = false
}) => {
  const renderWidgetContent = () => {
    switch (widget.type) {
      case 'chart':
        return renderChart();
      case 'table':
        return renderTable();
      case 'metric':
        return renderMetric();
      case 'gauge':
        return renderGauge();
      case 'timeline':
        return renderTimeline();
      default:
        return renderDefault();
    }
  };

  const renderChart = () => {
    const { subtype = 'line', color = 'blue' } = widget.config;
    
    // Mock chart data for demo
    const chartData = [
      { name: 'Jan', value: 85 },
      { name: 'Feb', value: 88 },
      { name: 'Mar', value: 92 },
      { name: 'Apr', value: 89 },
      { name: 'May', value: 94 },
      { name: 'Jun', value: 96 }
    ];

    return (
      <div className="h-full flex flex-col">
        <div className="flex-1 relative">
          {subtype === 'line' && (
            <svg className="w-full h-full" viewBox="0 0 300 150">
              <defs>
                <linearGradient id={`gradient-${widget.id}`} x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="rgb(59, 130, 246)" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="rgb(59, 130, 246)" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M 30 120 Q 80 80 130 100 T 230 70 T 270 50"
                stroke="rgb(59, 130, 246)"
                strokeWidth="2"
                fill="none"
              />
              <path
                d="M 30 120 Q 80 80 130 100 T 230 70 T 270 50 L 270 150 L 30 150 Z"
                fill={`url(#gradient-${widget.id})`}
              />
              {chartData.map((point, index) => (
                <circle
                  key={index}
                  cx={30 + (index * 40)}
                  cy={150 - point.value}
                  r="3"
                  fill="rgb(59, 130, 246)"
                />
              ))}
            </svg>
          )}
          
          {subtype === 'bar' && (
            <div className="h-full flex items-end justify-around px-2">
              {chartData.map((bar, index) => (
                <motion.div
                  key={index}
                  initial={{ height: 0 }}
                  animate={{ height: `${bar.value}%` }}
                  transition={{ delay: index * 0.1 }}
                  className="w-8 bg-blue-500 rounded-t"
                  style={{ height: `${bar.value}%` }}
                />
              ))}
            </div>
          )}

          {subtype === 'pie' && (
            <div className="h-full flex items-center justify-center">
              <div className="relative w-24 h-24">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    stroke="#e5e7eb"
                    strokeWidth="10"
                    fill="none"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    stroke="rgb(59, 130, 246)"
                    strokeWidth="10"
                    fill="none"
                    strokeDasharray={`${2 * Math.PI * 40 * 0.75} ${2 * Math.PI * 40}`}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-lg font-bold text-gray-900 dark:text-white">75%</span>
                </div>
              </div>
            </div>
          )}
        </div>
        
        <div className="text-xs text-gray-500 dark:text-gray-400 mt-2 text-center">
          {subtype.charAt(0).toUpperCase() + subtype.slice(1)} Chart
        </div>
      </div>
    );
  };

  const renderTable = () => {
    const tableData = [
      { policy: 'GDPR Compliance', status: 'Active', score: 96 },
      { policy: 'SOC 2 Type II', status: 'Review', score: 88 },
      { policy: 'ISO 27001', status: 'Active', score: 92 },
      { policy: 'HIPAA', status: 'Draft', score: 75 }
    ];

    return (
      <div className="h-full flex flex-col">
        <div className="flex-1 overflow-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-600">
                <th className="text-left py-1 font-medium text-gray-700 dark:text-gray-300">Policy</th>
                <th className="text-left py-1 font-medium text-gray-700 dark:text-gray-300">Status</th>
                <th className="text-right py-1 font-medium text-gray-700 dark:text-gray-300">Score</th>
              </tr>
            </thead>
            <tbody>
              {tableData.map((row, index) => (
                <tr key={index} className="border-b border-gray-100 dark:border-gray-700">
                  <td className="py-1 text-gray-900 dark:text-white">{row.policy}</td>
                  <td className="py-1">
                    <span className={`px-2 py-0.5 rounded text-xs ${
                      row.status === 'Active' ? 'bg-green-100 text-green-800' :
                      row.status === 'Review' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {row.status}
                    </span>
                  </td>
                  <td className="py-1 text-right text-gray-900 dark:text-white">{row.score}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderMetric = () => {
    const { value = 87, unit = '%', color = 'green', trend = 'up' } = widget.config;
    
    return (
      <div className="h-full flex flex-col items-center justify-center">
        <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
          {value}{unit}
        </div>
        <div className="flex items-center space-x-1">
          <TrendingUp className={`w-3 h-3 ${trend === 'up' ? 'text-green-500' : 'text-red-500'}`} />
          <span className="text-xs text-gray-500 dark:text-gray-400">
            {trend === 'up' ? '+2.3%' : '-1.2%'} from last month
          </span>
        </div>
      </div>
    );
  };

  const renderGauge = () => {
    const { value = 65, max = 100, color = 'orange' } = widget.config;
    const percentage = (value / max) * 100;
    
    return (
      <div className="h-full flex items-center justify-center">
        <div className="relative w-20 h-20">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r="35"
              stroke="#e5e7eb"
              strokeWidth="8"
              fill="none"
            />
            <circle
              cx="50"
              cy="50"
              r="35"
              stroke={color === 'orange' ? 'rgb(249, 115, 22)' : 'rgb(59, 130, 246)'}
              strokeWidth="8"
              fill="none"
              strokeDasharray={`${2 * Math.PI * 35 * (percentage / 100)} ${2 * Math.PI * 35}`}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="text-sm font-bold text-gray-900 dark:text-white">{value}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400">Risk</div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderTimeline = () => {
    const timelineData = [
      { time: '09:00', event: 'Policy review started', type: 'info' },
      { time: '10:30', event: 'Violation detected', type: 'warning' },
      { time: '11:15', event: 'Issue resolved', type: 'success' },
      { time: '14:00', event: 'Report generated', type: 'info' }
    ];

    return (
      <div className="h-full flex flex-col">
        <div className="flex-1 space-y-2">
          {timelineData.map((item, index) => (
            <div key={index} className="flex items-center space-x-2">
              <div className={`w-2 h-2 rounded-full ${
                item.type === 'info' ? 'bg-blue-500' :
                item.type === 'warning' ? 'bg-yellow-500' :
                'bg-green-500'
              }`} />
              <div className="flex-1 text-xs">
                <div className="text-gray-500 dark:text-gray-400">{item.time}</div>
                <div className="text-gray-900 dark:text-white">{item.event}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderDefault = () => {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <Settings className="w-8 h-8 text-gray-400 mx-auto mb-2" />
          <div className="text-xs text-gray-500 dark:text-gray-400">
            Widget type: {widget.type}
          </div>
        </div>
      </div>
    );
  };

  const getWidgetIcon = () => {
    switch (widget.type) {
      case 'chart':
        return BarChart3;
      case 'table':
        return Table;
      case 'metric':
        return TrendingUp;
      case 'gauge':
        return Gauge;
      case 'timeline':
        return Clock;
      default:
        return Settings;
    }
  };

  const Icon = getWidgetIcon();

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 shadow-sm hover:shadow-md transition-shadow h-full"
    >
      {/* Widget Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <Icon className="w-4 h-4 text-blue-600" />
          <h4 className="font-medium text-gray-900 dark:text-white text-sm">
            {widget.title}
          </h4>
        </div>
        {isEditable && (
          <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => onEdit?.(widget)}
              className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
            >
              <Settings className="w-3 h-3" />
            </button>
          </div>
        )}
      </div>

      {/* Widget Content */}
      <div className="h-32">
        {renderWidgetContent()}
      </div>
    </motion.div>
  );
};
