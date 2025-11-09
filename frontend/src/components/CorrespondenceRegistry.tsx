import React, { useState, useEffect } from 'react';
import { FileCheck, Calendar, AlertCircle, Upload, Download, Eye } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useDropzone } from 'react-dropzone';
import FileViewer from './FileViewer';

interface CorrespondenceRegistryProps {
  project: any;
}

function CorrespondenceRegistry({ project }: CorrespondenceRegistryProps) {
  const [correspondence, setCorrespondence] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingDescription, setEditingDescription] = useState('');
  const [preview, setPreview] = useState<{ url: string; type: string } | null>(null);

  useEffect(() => {
    loadCorrespondence();
  }, [project.id]);

  const loadCorrespondence = async () => {
    try {
      setLoading(true);
      setError(null);

      const { data, error: queryError } = await supabase
        .from('document_registry')
        .select('id, name, metadata->description as description, uploaded_at, storage_path, type')
        .eq('project_id', project.id)
        .eq('section', 'correspondence')
        .order('uploaded_at', { ascending: false });

      if (queryError) throw queryError;
      setCorrespondence(data || []);

    } catch (err) {
      console.error('Error loading correspondence:', err);
      setError('Failed to load correspondence');
    } finally {
      setLoading(false);
    }
  };

  const onDrop = React.useCallback(async (acceptedFiles: File[]) => {
    setUploading(true);
    setError(null);

    for (const file of acceptedFiles) {
      // 1) must be signed in
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { 
        setError('Please sign in first');
        setUploading(false);
        return; 
      }

      // 2) choose a path that matches your policy
      const path = `slot-1/${Date.now()}_${file.name}`;

      // 3) upload (no overwrite → upsert: false, so we don't need UPDATE policy)
      const { data, error } = await supabase
        .storage
        .from('user-uploads') // bucket name
        .upload(path, file, {
          contentType: file.type || 'application/octet-stream',
          upsert: false
        });

      if (error) {
        console.error('Upload failed', { bucket: 'user-uploads', path, error });
        setError(error.message);
        setUploading(false);
        return;
      }

      // 4) get a temporary link to view/download
      const { data: signed, error: urlErr } = await supabase
        .storage
        .from('user-uploads')
        .createSignedUrl(data.path, 60 * 60); // 1 hour

      if (urlErr) {
        console.warn('File saved but URL failed', urlErr);
        setError('Uploaded (URL not created). Check Storage > user-uploads.');
        setUploading(false);
        return;
      }

      // 5) Save to document registry
      const { error: registryError } = await supabase
        .from('document_registry')
        .insert({
          project_id: project.id,
          section: 'correspondence',
          name: file.name,
          type: file.type,
          size: file.size,
          storage_path: data.path,
          uploaded_by: session.user?.email || 'unknown',
          metadata: {
            description: ''
          }
        });

      if (registryError) {
        console.error('Registry error:', registryError);
        setError(`Registry error: ${registryError.message}`);
        setUploading(false);
        return;
      }

      console.log('Saved at:', data.path, '\nSigned URL:', signed?.signedUrl);
    }

    setUploading(false);
    loadCorrespondence();
  }, [project.id]);

  const handleDescriptionEdit = async (item: any) => {
    try {
      setError(null);
      
      const { error: updateError } = await supabase
        .from('document_registry')
        .update({
          metadata: {
            description: editingDescription
          }
        })
        .eq('id', item.id);

      if (updateError) throw updateError;

      setEditingId(null);
      loadCorrespondence();
    } catch (err) {
      console.error('Error updating description:', err);
      setError('Failed to update description');
    }
  };

  const startEditing = (item: any) => {
    setEditingId(item.id);
    setEditingDescription(item.description || '');
  };

  const handleDownload = async (item: any) => {
    try {
      setError(null);
      
      const { data, error } = await supabase.storage
        .from('user-uploads')
        .createSignedUrl(item.storage_path, 3600);

      if (error) throw error;
      if (!data?.signedUrl) throw new Error('No signed URL received');

      // Download the file using the signed URL
      const response = await fetch(data.signedUrl);
      const blob = await response.blob();
      
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = item.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Error downloading correspondence:', err);
      setError('Failed to download correspondence');
    }
  };

  const handlePreview = async (item: any) => {
    try {
      setError(null);

      const { data: urlData, error: urlError } = await supabase.storage
        .from('user-uploads')
        .createSignedUrl(item.storage_path, 3600); // 1 hour expiry

      if (urlError) throw urlError;
      if (!urlData?.signedUrl) {
        throw new Error('Failed to generate preview URL');
      }

      setPreview({ url: urlData.signedUrl, type: item.type });
    } catch (err: any) {
      console.error('Error getting preview URL:', err);
      setError(err.message || 'Failed to load preview');
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'image/*': ['.png', '.jpg', '.jpeg']
    },
    maxSize: 10 * 1024 * 1024
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-monaco-bronze"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-gray-900 rounded-xl p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center">
              <FileCheck className="h-5 w-5 mr-2 text-monaco-bronze" />
              Correspondence
            </h2>
            <p className="text-gray-400 mt-1">Manage project correspondence and communications</p>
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
             'Drag and drop correspondence files here, or click to select'}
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
                  {correspondence.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-4 text-center text-gray-400">
                        No correspondence has been uploaded yet
                      </td>
                    </tr>
                  ) : correspondence.map((item, index) => (
                    <tr key={item.id} className="hover:bg-gray-700">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                        {`CR${String(index + 1).padStart(3, '0')}`}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-white">
                        {item.name}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-300" onClick={() => startEditing(item)}>
                        {editingId === item.id ? (
                          <div className="flex items-center space-x-2">
                            <input
                              type="text"
                              value={editingDescription}
                              onChange={(e) => setEditingDescription(e.target.value)}
                              onBlur={() => handleDescriptionEdit(item)}
                              onKeyDown={(e) => e.key === 'Enter' && handleDescriptionEdit(item)}
                              className="w-full bg-gray-700 border-gray-600 rounded text-white px-2 py-1"
                              autoFocus
                            />
                          </div>
                        ) : (
                          <span className="cursor-pointer hover:text-white">
                            {item.description || 'Click to add description'}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 mr-2 text-gray-400" />
                          {new Date(item.uploaded_at).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <div className="flex justify-end space-x-2">
                          <button
                            onClick={() => handlePreview(item)}
                            className="text-monaco-bronze hover:text-monaco-bronze-light"
                          >
                            <Eye className="h-5 w-5" />
                          </button>
                          <button
                            onClick={() => handleDownload(item)}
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
      </div>
    </div>
  );
}

export default CorrespondenceRegistry;