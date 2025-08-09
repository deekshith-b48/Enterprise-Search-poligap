'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  X, 
  Calendar, 
  Clock, 
  Mail,
  Save,
  AlertCircle,
  CheckCircle,
  Settings
} from 'lucide-react';

interface Report {
  id: string;
  name: string;
  description: string;
  type: 'compliance' | 'risk' | 'activity' | 'custom';
  status: 'draft' | 'active' | 'scheduled' | 'completed';
  widgets: any[];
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

interface ReportSchedulerProps {
  report: Report;
  onClose: () => void;
  onSave: (schedule: {
    frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly';
    time: string;
    enabled: boolean;
    recipients?: string[];
    format?: string;
    timezone?: string;
  }) => void;
}

const frequencies = [
  {
    value: 'daily',
    label: 'Daily',
    description: 'Generate report every day at specified time'
  },
  {
    value: 'weekly',
    label: 'Weekly',
    description: 'Generate report every week on specified day'
  },
  {
    value: 'monthly',
    label: 'Monthly',
    description: 'Generate report on the first day of each month'
  },
  {
    value: 'quarterly',
    label: 'Quarterly',
    description: 'Generate report every three months'
  }
];

const weekdays = [
  'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'
];

const timezones = [
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'Europe/London',
  'Europe/Paris',
  'Asia/Tokyo',
  'Asia/Shanghai',
  'Australia/Sydney'
];

export const ReportScheduler: React.FC<ReportSchedulerProps> = ({
  report,
  onClose,
  onSave
}) => {
  const [scheduleData, setScheduleData] = useState({
    frequency: report.schedule?.frequency || 'weekly' as const,
    time: report.schedule?.time || '09:00',
    enabled: report.schedule?.enabled ?? true,
    weekday: 'Monday',
    dayOfMonth: 1,
    recipients: [] as string[],
    format: 'pdf',
    timezone: 'America/New_York',
    emailSubject: `${report.name} - Automated Report`,
    emailBody: 'Please find the attached automated report.'
  });

  const [recipientInput, setRecipientInput] = useState('');

  const handleSave = () => {
    onSave({
      frequency: scheduleData.frequency,
      time: scheduleData.time,
      enabled: scheduleData.enabled,
      recipients: scheduleData.recipients,
      format: scheduleData.format,
      timezone: scheduleData.timezone
    });
  };

  const addRecipient = () => {
    if (recipientInput.trim() && !scheduleData.recipients.includes(recipientInput.trim())) {
      setScheduleData(prev => ({
        ...prev,
        recipients: [...prev.recipients, recipientInput.trim()]
      }));
      setRecipientInput('');
    }
  };

  const removeRecipient = (email: string) => {
    setScheduleData(prev => ({
      ...prev,
      recipients: prev.recipients.filter(r => r !== email)
    }));
  };

  const getNextRunTime = () => {
    const now = new Date();
    const [hours, minutes] = scheduleData.time.split(':').map(Number);
    
    let nextRun = new Date(now);
    nextRun.setHours(hours, minutes, 0, 0);
    
    switch (scheduleData.frequency) {
      case 'daily':
        if (nextRun <= now) {
          nextRun.setDate(nextRun.getDate() + 1);
        }
        break;
      case 'weekly':
        const today = now.getDay();
        const targetDay = weekdays.indexOf(scheduleData.weekday) + 1;
        const daysUntilTarget = (targetDay - today + 7) % 7;
        nextRun.setDate(nextRun.getDate() + (daysUntilTarget || 7));
        break;
      case 'monthly':
        nextRun.setDate(scheduleData.dayOfMonth);
        if (nextRun <= now) {
          nextRun.setMonth(nextRun.getMonth() + 1);
        }
        break;
      case 'quarterly':
        const currentQuarter = Math.floor(now.getMonth() / 3);
        const nextQuarter = (currentQuarter + 1) % 4;
        nextRun.setMonth(nextQuarter * 3);
        nextRun.setDate(1);
        if (nextRun <= now) {
          nextRun.setFullYear(nextRun.getFullYear() + (nextQuarter === 0 ? 1 : 0));
        }
        break;
    }
    
    return nextRun;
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
        className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                Schedule Report
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                {report.name}
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          {/* Enable/Disable Schedule */}
          <div className="mb-6">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={scheduleData.enabled}
                onChange={(e) => setScheduleData(prev => ({
                  ...prev,
                  enabled: e.target.checked
                }))}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="ml-2 font-medium text-gray-900 dark:text-white">
                Enable automatic report generation
              </span>
            </label>
          </div>

          {scheduleData.enabled && (
            <>
              {/* Frequency Selection */}
              <div className="mb-6">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-3">
                  Frequency
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {frequencies.map((freq) => (
                    <motion.button
                      key={freq.value}
                      onClick={() => setScheduleData(prev => ({
                        ...prev,
                        frequency: freq.value as any
                      }))}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className={`p-4 border rounded-lg text-left transition-all ${
                        scheduleData.frequency === freq.value
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                          : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
                      }`}
                    >
                      <div className="font-medium text-gray-900 dark:text-white">
                        {freq.label}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                        {freq.description}
                      </div>
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Time and Day Configuration */}
              <div className="mb-6">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-3">
                  Timing
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Time */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Time
                    </label>
                    <input
                      type="time"
                      value={scheduleData.time}
                      onChange={(e) => setScheduleData(prev => ({
                        ...prev,
                        time: e.target.value
                      }))}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  {/* Day Configuration */}
                  {scheduleData.frequency === 'weekly' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Day of Week
                      </label>
                      <select
                        value={scheduleData.weekday}
                        onChange={(e) => setScheduleData(prev => ({
                          ...prev,
                          weekday: e.target.value
                        }))}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        {weekdays.map(day => (
                          <option key={day} value={day}>{day}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  {scheduleData.frequency === 'monthly' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Day of Month
                      </label>
                      <select
                        value={scheduleData.dayOfMonth}
                        onChange={(e) => setScheduleData(prev => ({
                          ...prev,
                          dayOfMonth: parseInt(e.target.value)
                        }))}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        {Array.from({ length: 28 }, (_, i) => i + 1).map(day => (
                          <option key={day} value={day}>{day}</option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                {/* Timezone */}
                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Timezone
                  </label>
                  <select
                    value={scheduleData.timezone}
                    onChange={(e) => setScheduleData(prev => ({
                      ...prev,
                      timezone: e.target.value
                    }))}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {timezones.map(tz => (
                      <option key={tz} value={tz}>{tz}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Next Run Preview */}
              <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <div className="flex items-center space-x-2">
                  <Clock className="w-5 h-5 text-blue-600" />
                  <span className="font-medium text-blue-900 dark:text-blue-300">
                    Next scheduled run:
                  </span>
                </div>
                <div className="text-lg font-semibold text-blue-900 dark:text-blue-300 mt-1">
                  {getNextRunTime().toLocaleDateString()} at {scheduleData.time}
                </div>
                <div className="text-sm text-blue-700 dark:text-blue-400 mt-1">
                  {scheduleData.timezone}
                </div>
              </div>

              {/* Export Format */}
              <div className="mb-6">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-3">
                  Export Settings
                </h3>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Export Format
                  </label>
                  <select
                    value={scheduleData.format}
                    onChange={(e) => setScheduleData(prev => ({
                      ...prev,
                      format: e.target.value
                    }))}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="pdf">PDF Document</option>
                    <option value="excel">Excel Spreadsheet</option>
                    <option value="csv">CSV Data</option>
                    <option value="json">JSON Data</option>
                  </select>
                </div>
              </div>

              {/* Email Recipients */}
              <div className="mb-6">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-3">
                  Email Recipients
                </h3>
                
                <div className="space-y-3">
                  <div className="flex space-x-2">
                    <input
                      type="email"
                      value={recipientInput}
                      onChange={(e) => setRecipientInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && addRecipient()}
                      placeholder="Enter email address"
                      className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <motion.button
                      onClick={addRecipient}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                    >
                      Add
                    </motion.button>
                  </div>

                  {scheduleData.recipients.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Recipients ({scheduleData.recipients.length}):
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {scheduleData.recipients.map((email, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 text-sm rounded-full"
                          >
                            {email}
                            <button
                              onClick={() => removeRecipient(email)}
                              className="ml-2 text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Email Configuration */}
              <div className="mb-6">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-3">
                  Email Configuration
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Subject Line
                    </label>
                    <input
                      type="text"
                      value={scheduleData.emailSubject}
                      onChange={(e) => setScheduleData(prev => ({
                        ...prev,
                        emailSubject: e.target.value
                      }))}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Email Body
                    </label>
                    <textarea
                      value={scheduleData.emailBody}
                      onChange={(e) => setScheduleData(prev => ({
                        ...prev,
                        emailBody: e.target.value
                      }))}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700">
          <div className="flex space-x-3">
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
              className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center justify-center space-x-2"
            >
              <Save className="w-4 h-4" />
              <span>Save Schedule</span>
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
