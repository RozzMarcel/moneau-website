// Helper functions for document uploads and management

export async function uploadDocument(projectId: string, file: File, category: string) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('category', category);

  const response = await fetch(`/api/projects/${projectId}/documents/upload`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw new Error('Upload failed');
  }

  return response.json();
}

export async function loadDocuments(projectId: string, category: string) {
  const response = await fetch(`/api/projects/${projectId}/documents`);
  if (!response.ok) throw new Error('Failed to load documents');
  
  const documents = await response.json();
  return documents.filter((doc: any) => doc.category === category);
}

export async function deleteDocument(documentId: string) {
  const response = await fetch(`/api/documents/${documentId}`, {
    method: 'DELETE',
  });
  
  if (!response.ok) {
    throw new Error('Delete failed');
  }
  
  return response.json();
}
