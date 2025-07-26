import { apiRequest } from "./queryClient";
import type { Document, InsertDocument } from "@shared/schema";

export const documentApi = {
  // Get all documents with optional filters
  getDocuments: async (filters?: { category?: string; search?: string }): Promise<Document[]> => {
    const params = new URLSearchParams();
    if (filters?.category) params.append('category', filters.category);
    if (filters?.search) params.append('search', filters.search);
    
    const response = await apiRequest('GET', `/api/documents?${params}`);
    return response.json();
  },

  // Get document by ID
  getDocument: async (id: string): Promise<Document> => {
    const response = await apiRequest('GET', `/api/documents/${id}`);
    return response.json();
  },

  // Upload document
  uploadDocument: async (file: File, metadata: Omit<InsertDocument, 'fileName' | 'filePath' | 'fileSize' | 'fileType'>): Promise<Document> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', metadata.title);
    formData.append('category', metadata.category);
    if (metadata.description) {
      formData.append('description', metadata.description);
    }

    const response = await fetch('/api/documents', {
      method: 'POST',
      body: formData,
      credentials: 'include',
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Upload failed: ${errorText}`);
    }

    return response.json();
  },

  // Download document
  downloadDocument: async (id: string): Promise<Blob> => {
    const response = await apiRequest('GET', `/api/documents/${id}/download`);
    return response.blob();
  },

  // Delete document
  deleteDocument: async (id: string): Promise<void> => {
    await apiRequest('DELETE', `/api/documents/${id}`);
  },

  // Get document statistics
  getStats: async () => {
    const response = await apiRequest('GET', '/api/documents/stats');
    return response.json();
  },
};
