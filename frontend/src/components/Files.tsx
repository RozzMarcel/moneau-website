import React, { useState } from 'react';
import { Image, FileText, FileCheck, Receipt, FileSignature, FileSpreadsheet, Mail, FileBox } from 'lucide-react';
import { supabase } from '../lib/supabase';
import PermitsRegistry from './PermitsRegistry';
import FileViewer from './FileViewer';
import ContractsRegistry from './ContractsRegistry';
import PhotosRegistry from './PhotosRegistry';
import QuotesRegistry from './QuotesRegistry';
import PlansRegistry from './PlansRegistry';
import InvoicesRegistry from './InvoicesRegistry';
import CorrespondenceRegistry from './CorrespondenceRegistry';
import AdministrativeRegistry from './AdministrativeRegistry';

interface FilesProps {
  project: any;
  section: string;
  setActiveSection: (section: string) => void;
}

interface Document {
  id: string;
  project_id: string;
  section: string;
  name: string;
  type: string;
  size: number;
  storage_path: string;
  uploaded_by: string;
  uploaded_at: string;
  last_modified: string;
  metadata: any;
}

function Files({ project, section, setActiveSection }: FilesProps) {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<{ url: string; type: string } | null>(null);
  
  React.useEffect(() => {
    if (section) {
      loadDocuments();
    }
  }, [section, project.id]);

  const loadDocuments = async () => {
    try {
      setLoading(true);
      setError(null);

      const { data, error: queryError } = await supabase
        .from('document_registry')
        .select('*')
        .eq('project_id', project.id)
        .eq('section', section)
        .order('uploaded_at', { ascending: false });

      if (queryError) throw queryError;
      setDocuments(data || []);

    } catch (err) {
      console.error('Error loading documents:', err);
      setError('Failed to load documents');
    } finally {
      setLoading(false);
    }
  };

  const handleFilePreview = async (doc: Document) => {
    try {
      const { data, error } = await supabase.storage
        .from(section)
        .createSignedUrl(doc.storage_path, 3600); // 1 hour expiry

      if (error) throw error;
      if (!data) throw new Error('No data received');

      setPreview({ url: data.signedUrl, type: doc.type });
    } catch (err) {
      console.error('Error getting preview URL:', err);
      setError('Failed to load preview');
    }
  };

  const sections = [
    { 
      id: 'photos', 
      name: 'Photos', 
      icon: Image, 
      description: 'Project photos and visual documentation',
      color: 'bg-blue-500/10 text-blue-500 border-blue-500/20'
    },
    { 
      id: 'plans', 
      name: 'Plans', 
      icon: FileText, 
      description: 'Architectural drawings, Design drawings and technical plans',
      color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
    },
    { 
      id: 'permits', 
      name: 'Permits', 
      icon: FileCheck, 
      description: 'Building permits and applications',
      color: 'bg-purple-500/10 text-purple-500 border-purple-500/20'
    },
    { 
      id: 'quotes', 
      name: 'Quotes', 
      icon: Receipt, 
      description: 'Project quotes and estimates',
      color: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20'
    },
    { 
      id: 'contracts', 
      name: 'Contracts', 
      icon: FileSignature, 
      description: 'Signed contracts and agreements',
      color: 'bg-red-500/10 text-red-500 border-red-500/20'
    },
    { 
      id: 'invoices', 
      name: 'Invoices', 
      icon: FileSpreadsheet, 
      description: 'Project invoices and financial documents',
      color: 'bg-orange-500/10 text-orange-500 border-orange-500/20'
    },
    { 
      id: 'correspondence', 
      name: 'Correspondence', 
      icon: Mail, 
      description: 'Project correspondence and communications',
      color: 'bg-pink-500/10 text-pink-500 border-pink-500/20'
    },
    { 
      id: 'administrative', 
      name: 'Administrative', 
      icon: FileBox, 
      description: 'Administrative documents and records',
      color: 'bg-teal-500/10 text-teal-500 border-teal-500/20'
    }
  ];

  return (
    <div className="bg-gray-900 rounded-xl p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center">
            <FileBox className="h-5 w-5 mr-2 text-monaco-bronze" />
            Project Files
          </h2>
          <p className="text-gray-400 mt-1">Manage and organize project documentation</p>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-6">
        {sections.map(item => (
          <button
            key={item.id}
            onClick={() => setActiveSection(item.id)}
            className={`
              relative p-6 rounded-lg border transition-all duration-200 text-left group
              ${section === item.id
                ? 'border-monaco-bronze bg-monaco-bronze/10'
                : 'border-gray-700 hover:border-gray-600'
              }
            `}
          >
            <div className="flex flex-col space-y-4">
              <div className={`p-3 rounded-lg ${item.color} w-fit transition-colors group-hover:bg-opacity-20`}>
                <item.icon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-white text-lg font-medium">{item.name}</h3>
                <p className="text-sm text-gray-400 mt-2">{item.description}</p>
              </div>
            </div>
          </button>
        ))}
      </div>

      {section && (
        section === 'permits' ? (
          <PermitsRegistry project={project} />
        ) : section === 'photos' ? (
          <PhotosRegistry project={project} />
        ) : section === 'contracts' ? (
          <ContractsRegistry project={project} />
        ) : section === 'quotes' ? (
          <QuotesRegistry project={project} />
        ) : section === 'plans' ? (
          <PlansRegistry project={project} />
        ) : section === 'invoices' ? (
          <InvoicesRegistry project={project} />
        ) : section === 'correspondence' ? (
          <CorrespondenceRegistry project={project} />
        ) : section === 'administrative' ? (
          <AdministrativeRegistry project={project} />
        ) : (
        <div className="mt-8 bg-gray-800 rounded-lg p-6">
          {loading ? (
            <div className="flex items-center justify-center h-32">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-monaco-bronze"></div>
            </div>
          ) : error ? (
            <div className="text-red-500 text-center">{error}</div>
          ) : documents.length === 0 ? (
            <div className="text-gray-400 text-center">No documents found</div>
          ) : (
            <div className="space-y-4">
              <table className="min-w-full divide-y divide-gray-700">
                <thead className="bg-gray-900">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Type</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Size</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Uploaded By</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Upload Date</th>
                  </tr>
                </thead>
                <tbody className="bg-gray-800 divide-y divide-gray-700">
                  {documents.map(doc => (
                    <tr 
                      key={doc.id} 
                      className="hover:bg-gray-700 cursor-pointer"
                      onClick={() => handleFilePreview(doc)}
                    >
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-white">{doc.name}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{doc.type}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                        {Math.round(doc.size / 1024)} KB
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{doc.uploaded_by}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                        {new Date(doc.uploaded_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {preview && (
            <FileViewer 
              url={preview.url} 
              type={preview.type}
              onClose={() => setPreview(null)} 
            />
          )}
        </div>
        )
      )}
    </div>
  );
}

export default Files;