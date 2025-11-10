import React, { useState, useEffect } from 'react';
import { FileCheck, Calendar, AlertCircle, Upload, Download, Eye, Trash2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useDropzone } from 'react-dropzone';
import { uploadFileToCategory } from '../lib/fileUpload';
import FileViewer from './FileViewer';
import ConfirmDialog from './ConfirmDialog';

interface PlansRegistryProps {
  project: any;
}

function PlansRegistry({ project }: PlansRegistryProps) {
  const [plans, setPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<{ url: string; type: string } | null>(null);
  const [editingName, setEditingName] = useState<string | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    type: 'rename' | 'delete';
    documentId: string;
    documentName: string;
  } | null>(null);

  useEffect(() => {
    loadPlans();
  }, [project.id]);

  const loadPlans = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`/api/projects/${project.id}/documents`);
      if (!response.ok) throw new Error('Failed to load documents');
      
      const documents = await response.json();
      // Filter for plans category
      const planDocuments = documents.filter((doc: any) => doc.category === 'plans');
      setPlans(planDocuments);

    } catch (err) {
      console.error('Error loading plans:', err);
      setError('Failed to load plans');
    } finally {
      setLoading(false);
    }
  };

  const onDrop = React.useCallback(async (acceptedFiles: File[]) => {
    setUploading(true);
    setError(null);

    try {
      for (const file of acceptedFiles) {
        // Upload to our local API
        const formData = new FormData();
        formData.append('file', file);
        formData.append('category', 'plans');

        const response = await fetch(`/api/projects/${project.id}/documents/upload`, {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) {
          throw new Error('Upload failed');
        }

        const data = await response.json();
        console.log('Upload successful:', data);
      }

      setUploading(false);
      loadPlans();
    } catch (err: any) {
      console.error('Upload error:', err);
      setError(err.message || 'Upload failed');
      setUploading(false);
    }
  }, [project.id]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'image/*': ['.png', '.jpg', '.jpeg']
    },
    maxSize: 10 * 1024 * 1024
  });

  const handleDownload = async (plan: any) => {
    try {
      setError(null);
      
      // Download from local API
      const response = await fetch(`/api/documents/${plan.id}/download`);
      if (!response.ok) throw new Error('Download failed');
      
      const blob = await response.blob();
      
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = plan.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err: any) {
      console.error('Error downloading plan:', err);
      setError(err.message || 'Failed to download plan');
    }
  };

  const handlePreview = async (plan: any) => {
    try {
      setError(null);

      // Use the local API download endpoint
      const downloadUrl = `/api/documents/${plan.id}/download`;
      
      setPreview({ url: downloadUrl, type: plan.type || 'application/pdf' });
    } catch (err: any) {
      console.error('Error getting preview URL:', err);
      setError(err.message || 'Failed to load preview');
    }
  };

  const handleDelete = async (plan: any) => {
    setConfirmDialog({
      isOpen: true,
      type: 'delete',
      documentId: plan.id,
      documentName: plan.name
    });
  };

  const handleNameClick = (documentId: string, documentName: string) => {
    setConfirmDialog({
      isOpen: true,
      type: 'rename',
      documentId: documentId,
      documentName: documentName
    });
  };

  const handleConfirmAction = async () => {
    if (!confirmDialog) return;

    if (confirmDialog.type === 'delete') {
      await performDelete(confirmDialog.documentId);
    } else if (confirmDialog.type === 'rename') {
      setTimeout(() => {
        setEditingName(confirmDialog.documentId);
      }, 0);
    }
    setConfirmDialog(null);
  };

  const handleCancelAction = () => {
    setConfirmDialog(null);
  };

  const performDelete = async (documentId: string) => {
    try {
      setError(null);

      const response = await fetch(`/api/documents/${documentId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete document');
      }

      // Reload plans after deletion
      await loadPlans();
    } catch (err: any) {
      console.error('Error deleting plan:', err);
      setError(err.message || 'Failed to delete plan');
    }
  };

  const handleNameChange = async (documentId: string, newName: string) => {
    try {
      setError(null);

      const response = await fetch(`/api/documents/${documentId}/rename`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name: newName }),
      });

      if (!response.ok) {
        throw new Error('Failed to rename document');
      }

      // Update local state
      setPlans(prevPlans =>
        prevPlans.map(plan =>
          plan.id === documentId ? { ...plan, name: newName } : plan
        )
      );
    } catch (err: any) {
      console.error('Error renaming document:', err);
      setError(err.message || 'Failed to rename document');
    }
  };

  const handleNameBlur = () => {
    setEditingName(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-monaco-bronze"></div>
      </div>
    );
  }

  return (
    <div className="mt-8 bg-gray-800 rounded-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center">
            <FileCheck className="h-5 w-5 mr-2 text-monaco-bronze" />
            Plans
          </h2>
          <p className="text-gray-400 mt-1">Manage project plans and drawings</p>
        </div>
      </div>

      <div 
        {...getRootProps()} 
        className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors mb-6
          ${uploading ? 'opacity-50 cursor-not-allowed' : ''}
          ${isDragActive ? 'border-monaco-bronze bg-monaco-bronze/10' : 'border-gray-700 hover:border-gray-600'}
        `}
      >
        <input {...getInputProps()} />
        <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-400">
          {uploading ? 'Uploading...' :
           isDragActive ? 'Drop the files here...' : 
           'Drag and drop plan files here, or click to select'}
        </p>
        <p className="text-sm text-gray-500 mt-2">
          Supported formats: PDF, PNG, JPG (Max 10MB)
        </p>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-500/10 rounded-lg flex items-center text-red-500 border border-red-500/20">
          <AlertCircle className="h-5 w-5 mr-2 flex-shrink-0" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-700">
          <thead className="bg-gray-900">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Description</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Upload Date</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-gray-800 divide-y divide-gray-700">
            {plans.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-4 text-center text-gray-400">
                  No plans have been uploaded yet
                </td>
              </tr>
            ) : plans.map((plan, index) => (
              <tr key={plan.id} className="hover:bg-gray-700">
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                  {`P${String(index + 1).padStart(3, '0')}`}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-white">
                  {editingName === plan.id ? (
                    <input
                      type="text"
                      className="w-full bg-gray-700 border border-monaco-bronze rounded-lg px-3 py-1 focus:ring-2 focus:ring-monaco-bronze focus:border-monaco-bronze text-white"
                      value={plan.name}
                      onChange={(e) => {
                        const newName = e.target.value;
                        setPlans(prevPlans =>
                          prevPlans.map(p =>
                            p.id === plan.id ? { ...p, name: newName } : p
                          )
                        );
                      }}
                      onBlur={() => {
                        handleNameChange(plan.id, plan.name);
                        handleNameBlur();
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          handleNameChange(plan.id, plan.name);
                          handleNameBlur();
                        }
                        if (e.key === 'Escape') handleNameBlur();
                      }}
                      autoFocus
                    />
                  ) : (
                    <span
                      onClick={() => handleNameClick(plan.id, plan.name)}
                      className="cursor-pointer hover:text-monaco-bronze transition-colors"
                      title="Click to rename"
                    >
                      {plan.name}
                    </span>
                  )}
                </td>
                <td className="px-6 py-4 text-sm text-gray-300">
                  {plan.metadata?.description || '-'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                  <div className="flex items-center">
                    <Calendar className="h-4 w-4 mr-2 text-gray-400" />
                    {new Date(plan.uploaded_at).toLocaleDateString()}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  <div className="flex justify-end space-x-2">
                    <button
                      onClick={() => handlePreview(plan)}
                      className="text-monaco-bronze hover:text-monaco-bronze-light"
                      title="Preview"
                    >
                      <Eye className="h-5 w-5" />
                    </button>
                    <button
                      onClick={() => handleDownload(plan)}
                      className="text-monaco-bronze hover:text-monaco-bronze-light"
                      title="Download"
                    >
                      <Download className="h-5 w-5" />
                    </button>
                    <button
                      onClick={() => handleDelete(plan)}
                      className="text-red-500 hover:text-red-400"
                      title="Delete"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {preview && (
        <FileViewer 
          url={preview.url} 
          type={preview.type}
          onClose={() => setPreview(null)} 
        />
      )}

      {/* Custom Confirmation Dialog */}
      <ConfirmDialog
        isOpen={confirmDialog?.isOpen || false}
        title="Project Manager"
        message={
          confirmDialog?.type === 'delete' 
            ? `Are you sure you want to delete "${confirmDialog.documentName}"?`
            : confirmDialog?.type === 'rename'
            ? 'Are you sure you wish to rename this document?'
            : ''
        }
        onConfirm={handleConfirmAction}
        onCancel={handleCancelAction}
        confirmText={confirmDialog?.type === 'delete' ? 'Delete' : 'OK'}
        cancelText="Cancel"
      />
    </div>
  );
}

export default PlansRegistry;