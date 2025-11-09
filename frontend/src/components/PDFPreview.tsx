import React, { useState } from 'react';
import { X } from 'lucide-react';

interface PDFPreviewProps {
  url: string;
  onClose: () => void;
}

function PDFPreview({ url, onClose }: PDFPreviewProps) {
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
          <iframe
            src={`${url}#toolbar=0`}
            className="w-full h-full rounded-lg"
            title="PDF Preview"
          />
        </div>
      </div>
    </div>
  );
}

export default PDFPreview;