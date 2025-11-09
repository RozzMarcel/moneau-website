import React, { useState, useEffect } from 'react';
import { FileCheck, Calendar, AlertCircle, Upload, Download, Eye } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useDropzone } from 'react-dropzone';
import { uploadFileToCategory } from '../lib/fileUpload';
import FileViewer from './FileViewer';

interface PlansRegistryProps {
  project: any;
}

function PlansRegistry({ project }: PlansRegistryProps) {
  const [plans, setPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<{ url: string; type: string } | null>(null);

  useEffect(() => {
    loadPlans();
  }, [project.id]);

  const loadPlans = async () => {
    try {
      setLoading(true);
      setError(null);

      const { data, error: queryError } = await supabase
        .from('document_registry')
        .select('id, name, metadata, uploaded_at, storage_path, type')
        .eq('project_id', project.id)
        .eq('section', 'plans')
        .order('uploaded_at', { ascending: false });

      if (queryError) throw queryError;
      setPlans(data || []);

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
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) {
          setError('Please sign in first');
          return;
        }

        const result = await uploadFileToCategory(file, 'plans', project.id);

        // Save to document registry
        const { error: registryError } = await supabase
          .from('document_registry')
          .insert({
            project_id: project.id,
            section: 'plans',
            name: file.name,
            type: file.type,
            size: file.size,
            storage_path: result.path,
            uploaded_by: session.user?.email || 'unknown',
            metadata: {
              description: ''
            }
          });

        if (registryError) {
          console.error('Registry error:', registryError);
          setError(`Registry error: ${registryError.message}`);
          return;
        }
      }

      await loadPlans();
    } catch (err: any) {
      console.error('Upload error:', err);
      setError(err.message || 'Upload failed');
    } finally {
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
      
      const { data, error } = await supabase.storage
        .from('user-uploads')
        .createSignedUrl(plan.storage_path, 3600);

      if (error) throw error;
      if (!data?.signedUrl) throw new Error('No signed URL received');

      const response = await fetch(data.signedUrl);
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

      const { data: urlData, error: urlError } = await supabase.storage
        .from('user-uploads')
        .createSignedUrl(plan.storage_path, 3600);

      if (urlError) throw urlError;
      if (!urlData?.signedUrl) {
        throw new Error('Failed to generate preview URL');
      }

      setPreview({ url: urlData.signedUrl, type: plan.type });
    } catch (err: any) {
      console.error('Error getting preview URL:', err);
      setError(err.message || 'Failed to load preview');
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
                  {plan.name}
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
                    >
                      <Eye className="h-5 w-5" />
                    </button>
                    <button
                      onClick={() => handleDownload(plan)}
                      className="text-monaco-bronze hover:text-monaco-bronze-light"
                    >
                      <Download className="h-5 w-5" />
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
  );
}

export default PlansRegistry;