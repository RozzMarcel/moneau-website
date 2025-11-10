import React, { useState, useEffect } from 'react';
import { FileCheck, Calendar, AlertCircle, Upload, Download, Eye, Trash2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useDropzone } from 'react-dropzone';
import FileViewer from './FileViewer';

interface PermitDocument {
  id: string;
  name: string;
  description: string;
  uploaded_at: string;
  storage_path: string;
  type: string;
}

interface PermitsRegistryProps {
  project: any;
}

function PermitsRegistry({ project }: PermitsRegistryProps) {
  const [permits, setPermits] = useState<PermitDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<{ url: string; type: string } | null>(null);
  const [editingName, setEditingName] = useState<string | null>(null);

  useEffect(() => {
    loadPermits();
  }, [project.id]);

  const loadPermits = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`/api/projects/${project.id}/documents`);
      if (!response.ok) throw new Error('Failed to load documents');
      
      const documents = await response.json();
      const permitDocs = documents.filter((doc: any) => doc.category === 'permits');
      
      // Map the data to match PermitDocument type
      const mappedData: PermitDocument[] = permitDocs.map((item: any) => ({
        id: item.id,
        name: item.name,
        description: '',
        uploaded_at: item.uploaded_at,
        storage_path: item.file_path,
        type: 'application/pdf'
      }));

      setPermits(mappedData);

    } catch (err) {
      console.error('Error loading permits:', err);
      setError('Failed to load permits');
    } finally {
      setLoading(false);
    }
  };

  const handlePreview = async (permit: any) => {
    try {
      setError(null);

      // Use the local API download endpoint
      const downloadUrl = `/api/documents/${permit.id}/download`;
      
      setPreview({ url: downloadUrl, type: permit.type || 'application/pdf' });
    } catch (err: any) {
      console.error('Error getting preview URL:', err);
      setError(err.message || 'Failed to load preview');
    }
  };

  const handleDelete = async (permit: any) => {
    if (!confirm(`Are you sure you want to delete "${permit.name}"?`)) {
      return;
    }

    try {
      setError(null);

      const response = await fetch(`/api/documents/${permit.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete document');
      }

      // Reload permits after deletion
      await loadPermits();
    } catch (err: any) {
      console.error('Error deleting permit:', err);
      setError(err.message || 'Failed to delete permit');
    }
  };

  const handleNameClick = (documentId: string) => {
    const confirmed = window.confirm('Are you sure you wish to rename this document?');
    if (confirmed) {
      setTimeout(() => {
        setEditingName(documentId);
      }, 0);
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
      setPermits(prevPermits =>
        prevPermits.map(permit =>
          permit.id === documentId ? { ...permit, name: newName } : permit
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

  const onDrop = React.useCallback(async (acceptedFiles: File[]) => {
    setUploading(true);
    setError(null);

    try {
      for (const file of acceptedFiles) {
        // Upload to our local API
        const formData = new FormData();
        formData.append('file', file);
        formData.append('category', 'permits');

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
      loadPermits();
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
    maxSize: 10 * 1024 * 1024 // 10MB
  });

  const handleDownload = async (permit: PermitDocument) => {
    try {
      setError(null);
      
      // Download from local API
      const response = await fetch(`/api/documents/${permit.id}/download`);
      if (!response.ok) throw new Error('Download failed');
      
      const blob = await response.blob();
      
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = permit.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Error downloading permit:', err);
      setError('Failed to download permit');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-monaco-bronze"></div>
      </div>
    );
  }

  return (
    <div className="bg-gray-900 rounded-xl p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center">
            <FileCheck className="h-5 w-5 mr-2 text-monaco-bronze" />
            Building Permits
          </h2>
          <p className="text-gray-400 mt-1">Manage project permits and applications</p>
        </div>
      </div>

      {/* Upload Area */}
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
           'Drag and drop permit files here, or click to select'}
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

      <div className="bg-gray-800 rounded-lg p-6">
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
                {permits.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-4 text-center text-gray-400">
                      No permits have been uploaded yet
                    </td>
                  </tr>
                ) : permits.map((permit, index) => (
                  <tr key={permit.id} className="hover:bg-gray-700">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                      {`P${String(index + 1).padStart(3, '0')}`}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-white">
                      {editingName === permit.id ? (
                        <input
                          type="text"
                          className="w-full bg-gray-700 border border-monaco-bronze rounded-lg px-3 py-1 focus:ring-2 focus:ring-monaco-bronze focus:border-monaco-bronze text-white"
                          value={permit.name}
                          onChange={(e) => {
                            const newName = e.target.value;
                            setPermits(prevPermits =>
                              prevPermits.map(p =>
                                p.id === permit.id ? { ...p, name: newName } : p
                              )
                            );
                          }}
                          onBlur={() => {
                            handleNameChange(permit.id, permit.name);
                            handleNameBlur();
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              handleNameChange(permit.id, permit.name);
                              handleNameBlur();
                            }
                            if (e.key === 'Escape') handleNameBlur();
                          }}
                          autoFocus
                        />
                      ) : (
                        <span
                          onClick={() => handleNameClick(permit.id)}
                          className="cursor-pointer hover:text-monaco-bronze transition-colors"
                          title="Click to rename"
                        >
                          {permit.name}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-300">
                      {permit.description || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-2 text-gray-400" />
                        {new Date(permit.uploaded_at).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className="flex justify-end space-x-2">
                        <button
                          onClick={() => handlePreview(permit)}
                          className="text-monaco-bronze hover:text-monaco-bronze-light"
                          title="Preview"
                        >
                          <Eye className="h-5 w-5" />
                        </button>
                        <button
                          onClick={() => handleDownload(permit)}
                          className="text-monaco-bronze hover:text-monaco-bronze-light"
                          title="Download"
                        >
                          <Download className="h-5 w-5" />
                        </button>
                        <button
                          onClick={() => handleDelete(permit)}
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
      </div>
    </div>
  );
}

export default PermitsRegistry;