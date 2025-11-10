import React, { useState, useEffect } from 'react';
import { X, AlertCircle } from 'lucide-react';

interface FileViewerProps {
  url: string;
  type: string;
  onClose: () => void;
}

function FileViewer({ url, type, onClose }: FileViewerProps) {
  const [error, setError] = useState<string | null>(null);
  const [content, setContent] = useState<string | null>(null);
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Ensure URL is valid - accept both relative and absolute URLs
  const isValidUrl = (url: string) => {
    if (!url) return false;
    // Accept relative URLs starting with /
    if (url.startsWith('/')) return true;
    // Try parsing as absolute URL
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  useEffect(() => {
    if (!isValidUrl(url)) {
      setError('Invalid URL provided');
      setLoading(false);
      return;
    }

    if (type?.includes('application/pdf') || type?.includes('image/')) {
      fetchAsBlob();
    } else if (type?.includes('text/')) {
      fetchTextContent();
    } else {
      setLoading(false);
    }
  }, [url, type]);

  // Cleanup blob URL on unmount
  useEffect(() => {
    return () => {
      if (blobUrl) {
        URL.revokeObjectURL(blobUrl);
      }
    };
  }, [blobUrl]);

  const fetchAsBlob = async () => {
    try {
      setLoading(true);
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to load file: ${response.statusText}`);
      }
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      setBlobUrl(objectUrl);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching file:', err);
      setError('Failed to load file');
      setLoading(false);
    }
  };

  const fetchTextContent = async () => {
    try {
      setLoading(true);
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to load content: ${response.statusText}`);
      }
      const text = await response.text();
      setContent(text);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching text content:', err);
      setError('Failed to load file content');
      setLoading(false);
    }
  };

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center h-full">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-monaco-bronze"></div>
        </div>
      );
    }

    if (error) {
      return (
        <div className="flex items-center justify-center h-full">
          <div className="bg-red-500/10 text-red-500 p-4 rounded-lg border border-red-500/20 flex items-center">
            <AlertCircle className="h-5 w-5 mr-2" />
            {error}
          </div>
        </div>
      );
    }

    if (type.includes('image/') && blobUrl) {
      return (
        <div className="h-full flex items-center justify-center bg-gray-800 rounded-lg">
          <img 
            src={blobUrl} 
            alt="Preview" 
            className="max-h-full max-w-full object-contain"
            onError={() => setError('Failed to load image')}
          />
        </div>
      );
    }

    if (type.includes('application/pdf') && blobUrl) {
      return (
        <div className="h-full flex flex-col">
          <div className="flex-1 bg-gray-800 rounded-lg overflow-hidden">
            <embed
              src={blobUrl}
              type="application/pdf"
              className="w-full h-full"
            />
          </div>
          <div className="mt-4 text-center">
            <a 
              href={blobUrl} 
              target="_blank" 
              rel="noopener noreferrer"
              className="px-4 py-2 bg-monaco-bronze text-white rounded hover:bg-monaco-bronze-light transition-colors inline-block"
            >
              Open in New Tab
            </a>
          </div>
        </div>
      );
    }

    if (type.includes('text/')) {
      return (
        <div className="h-full bg-gray-800 rounded-lg p-4 overflow-auto">
          <pre className="text-white font-mono text-sm whitespace-pre-wrap">
            {content}
          </pre>
        </div>
      );
    }

    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-gray-400">
          Preview not available for this file type. Please download to view.
        </p>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-gray-900 rounded-xl w-full max-w-5xl h-[80vh] p-6 relative" onClick={(e) => e.stopPropagation()}>
        {/* Close button - X icon */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 bg-gray-800 hover:bg-gray-700 rounded-full text-white transition-colors"
          title="Close"
        >
          <X className="h-6 w-6" />
        </button>

        {/* Close button - Text */}
        <button
          onClick={onClose}
          className="absolute top-4 left-4 z-10 px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-white transition-colors"
        >
          Close
        </button>

        <div className="h-full mt-12">
          {renderContent()}
        </div>
      </div>
    </div>
  );
}

export default FileViewer