import React, { useState, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Upload, 
  FileText, 
  AlertTriangle, 
  CheckCircle, 
  X,
  Download,
  Loader2
} from 'lucide-react';

interface PolicyImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImport: (policies: any[]) => void;
}

interface ImportedPolicy {
  title: string;
  description: string;
  category: string;
  priority: string;
  status: 'valid' | 'warning' | 'error';
  issues: string[];
}

export function PolicyImportDialog({ 
  open, 
  onOpenChange, 
  onImport 
}: PolicyImportDialogProps) {
  const [dragActive, setDragActive] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [importing, setImporting] = useState(false);
  const [importedPolicies, setImportedPolicies] = useState<ImportedPolicy[]>([]);
  const [step, setStep] = useState<'upload' | 'preview' | 'complete'>('upload');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFiles(Array.from(e.target.files));
    }
  };

  const handleFiles = (newFiles: File[]) => {
    const validFiles = newFiles.filter(file => 
      file.type === 'application/json' || 
      file.type === 'text/csv' || 
      file.name.endsWith('.json') || 
      file.name.endsWith('.csv')
    );
    
    setFiles(prev => [...prev, ...validFiles]);
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const processFiles = async () => {
    setImporting(true);
    
    // Simulate file processing
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Mock imported policies with validation
    const mockImported: ImportedPolicy[] = [
      {
        title: 'Data Encryption Policy',
        description: 'Comprehensive data encryption requirements for all systems',
        category: 'Security',
        priority: 'high',
        status: 'valid',
        issues: []
      },
      {
        title: 'Access Control Framework',
        description: 'Identity and access management policies',
        category: 'Access Control',
        priority: 'critical',
        status: 'warning',
        issues: ['Missing compliance frameworks', 'No assigned teams specified']
      },
      {
        title: 'Invalid Policy Entry',
        description: '',
        category: '',
        priority: '',
        status: 'error',
        issues: ['Missing required title', 'Empty description', 'Invalid category']
      }
    ];
    
    setImportedPolicies(mockImported);
    setImporting(false);
    setStep('preview');
  };

  const confirmImport = () => {
    const validPolicies = importedPolicies.filter(p => p.status !== 'error');
    onImport(validPolicies);
    setStep('complete');
  };

  const resetDialog = () => {
    setFiles([]);
    setImportedPolicies([]);
    setStep('upload');
    setImporting(false);
    onOpenChange(false);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'valid': return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'warning': return <AlertTriangle className="w-5 h-5 text-yellow-600" />;
      case 'error': return <X className="w-5 h-5 text-red-600" />;
      default: return <FileText className="w-5 h-5 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'valid': return 'bg-green-100 text-green-800 border-green-200';
      case 'warning': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'error': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const validCount = importedPolicies.filter(p => p.status === 'valid').length;
  const warningCount = importedPolicies.filter(p => p.status === 'warning').length;
  const errorCount = importedPolicies.filter(p => p.status === 'error').length;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Import Policies</DialogTitle>
        </DialogHeader>

        {step === 'upload' && (
          <div className="space-y-6">
            {/* File Upload Area */}
            <div
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                dragActive 
                  ? 'border-blue-400 bg-blue-50' 
                  : 'border-gray-300 hover:border-gray-400'
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <Upload className="w-12 h-12 mx-auto mb-4 text-gray-400" />
              <h3 className="text-lg font-medium mb-2">
                Drag and drop your policy files here
              </h3>
              <p className="text-gray-600 mb-4">
                Supports JSON and CSV formats
              </p>
              <Button
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
              >
                Browse Files
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".json,.csv"
                onChange={handleChange}
                className="hidden"
              />
            </div>

            {/* File List */}
            {files.length > 0 && (
              <div className="space-y-3">
                <h4 className="font-medium">Selected Files</h4>
                {files.map((file, index) => (
                  <Card key={index}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <FileText className="w-5 h-5 text-gray-500" />
                          <div>
                            <p className="font-medium">{file.name}</p>
                            <p className="text-sm text-gray-500">
                              {(file.size / 1024).toFixed(1)} KB
                            </p>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeFile(index)}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {/* Download Template */}
            <div className="border-t pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Need a template?</h4>
                  <p className="text-sm text-gray-600">
                    Download our policy import template to get started
                  </p>
                </div>
                <Button variant="outline" size="sm">
                  <Download className="w-4 h-4 mr-2" />
                  Download Template
                </Button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={processFiles}
                disabled={files.length === 0 || importing}
              >
                {importing && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Process Files
              </Button>
            </div>
          </div>
        )}

        {step === 'preview' && (
          <div className="space-y-6">
            {/* Import Summary */}
            <div className="grid grid-cols-3 gap-4">
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-green-600">{validCount}</div>
                  <div className="text-sm text-gray-600">Valid</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-yellow-600">{warningCount}</div>
                  <div className="text-sm text-gray-600">Warnings</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-red-600">{errorCount}</div>
                  <div className="text-sm text-gray-600">Errors</div>
                </CardContent>
              </Card>
            </div>

            {/* Policy Preview */}
            <div className="space-y-3 max-h-96 overflow-y-auto">
              <h4 className="font-medium">Policy Preview</h4>
              {importedPolicies.map((policy, index) => (
                <Card key={index}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          {getStatusIcon(policy.status)}
                          <h5 className="font-medium">{policy.title || 'Untitled Policy'}</h5>
                          <Badge className={getStatusColor(policy.status)}>
                            {policy.status}
                          </Badge>
                        </div>
                        
                        <p className="text-sm text-gray-600 mb-2">
                          {policy.description || 'No description provided'}
                        </p>
                        
                        <div className="flex items-center gap-4 text-xs text-gray-500">
                          <span>Category: {policy.category || 'Unknown'}</span>
                          <span>Priority: {policy.priority || 'Unknown'}</span>
                        </div>
                        
                        {policy.issues.length > 0 && (
                          <div className="mt-2">
                            <p className="text-xs font-medium text-red-600 mb-1">Issues:</p>
                            <ul className="text-xs text-red-600 space-y-1">
                              {policy.issues.map((issue, i) => (
                                <li key={i}>• {issue}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="flex justify-between pt-4 border-t">
              <Button
                variant="outline"
                onClick={() => setStep('upload')}
              >
                Back
              </Button>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={resetDialog}
                >
                  Cancel
                </Button>
                <Button
                  onClick={confirmImport}
                  disabled={validCount + warningCount === 0}
                >
                  Import {validCount + warningCount} Policies
                </Button>
              </div>
            </div>
          </div>
        )}

        {step === 'complete' && (
          <div className="text-center space-y-6 py-8">
            <CheckCircle className="w-16 h-16 mx-auto text-green-600" />
            <div>
              <h3 className="text-xl font-semibold mb-2">Import Complete!</h3>
              <p className="text-gray-600">
                Successfully imported {validCount + warningCount} policies
              </p>
            </div>
            <Button onClick={resetDialog}>
              Done
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
