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
  
  // Convert relative URLs to absolute for iframe compatibility
  const getAbsoluteUrl = (relativeUrl: string) => {
    if (relativeUrl.startsWith('http://') || relativeUrl.startsWith('https://')) {
      return relativeUrl;
    }
    // Use window.location to create absolute URL
    return `${window.location.origin}${relativeUrl}`;
  };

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
      return;
    }

    if (type?.includes('text/')) {
      fetchTextContent();
    }
  }, [url, type]);

  const fetchTextContent = async () => {
    try {
      const response = await fetch(url);
      const text = await response.text();
      if (!response.ok) {
        throw new Error(`Failed to load content: ${response.statusText}`);
      }
      setContent(text);
    } catch (err) {
      console.error('Error fetching text content:', err);
      setError('Failed to load file content');
    }
  };

  const renderContent = () => {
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

    if (type.includes('image/')) {
      return (
        <div className="h-full flex items-center justify-center bg-gray-800 rounded-lg">
          {isValidUrl(url) ? (
            <img 
              src={getAbsoluteUrl(url)} 
              alt="Preview" 
              className="max-h-full max-w-full object-contain"
              onError={() => setError('Failed to load image')}
            />
          ) : (
            <div className="text-gray-400">Invalid image URL</div>
          )}
        </div>
      );
    }

    if (type.includes('application/pdf')) {
      return (
        <iframe
          src={isValidUrl(url) ? `${getAbsoluteUrl(url)}#toolbar=0` : 'about:blank'}
          className="w-full h-full rounded-lg"
          title="PDF Preview"
          onError={() => setError('Failed to load PDF')}
        />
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
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-gray-900 rounded-xl w-full max-w-5xl h-[80vh] p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="h-full">
          {renderContent()}
        </div>
      </div>
    </div>
  );
}

export default FileViewer