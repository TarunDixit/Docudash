import { type Document, type InsertDocument } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getDocument(id: string): Promise<Document | undefined>;
  getDocuments(): Promise<Document[]>;
  getDocumentsByCategory(category: string): Promise<Document[]>;
  searchDocuments(query: string): Promise<Document[]>;
  createDocument(document: InsertDocument): Promise<Document>;
  deleteDocument(id: string): Promise<boolean>;
  toggleFavorite(id: string): Promise<boolean>;
  getFavoriteDocuments(): Promise<Document[]>;
  updateDocument(id: string, updates: Partial<InsertDocument>): Promise<Document | undefined>;
  getDocumentStats(): Promise<{
    totalDocuments: number;
    totalSize: number;
    categoryCounts: Record<string, number>;
    recentUploads: number;
    favoriteCount: number;
  }>;
}

export class MemStorage implements IStorage {
  private documents: Map<string, Document>;

  constructor() {
    this.documents = new Map();
  }

  async getDocument(id: string): Promise<Document | undefined> {
    return this.documents.get(id);
  }

  async getDocuments(): Promise<Document[]> {
    return Array.from(this.documents.values())
      .sort((a, b) => new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime());
  }

  async getDocumentsByCategory(category: string): Promise<Document[]> {
    return Array.from(this.documents.values())
      .filter(doc => doc.category === category)
      .sort((a, b) => new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime());
  }

  async searchDocuments(query: string): Promise<Document[]> {
    const lowercaseQuery = query.toLowerCase();
    return Array.from(this.documents.values())
      .filter(doc => 
        doc.title.toLowerCase().includes(lowercaseQuery) ||
        doc.description?.toLowerCase().includes(lowercaseQuery) ||
        doc.category.toLowerCase().includes(lowercaseQuery)
      )
      .sort((a, b) => new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime());
  }

  async createDocument(insertDocument: InsertDocument): Promise<Document> {
    const id = randomUUID();
    const document: Document = { 
      ...insertDocument, 
      id,
      uploadDate: new Date(),
      isFavorite: insertDocument.isFavorite || false
    };
    this.documents.set(id, document);
    return document;
  }

  async toggleFavorite(id: string): Promise<boolean> {
    const document = this.documents.get(id);
    if (!document) return false;
    
    const updatedDocument = { ...document, isFavorite: !document.isFavorite };
    this.documents.set(id, updatedDocument);
    return true;
  }

  async getFavoriteDocuments(): Promise<Document[]> {
    return Array.from(this.documents.values())
      .filter(doc => doc.isFavorite)
      .sort((a, b) => new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime());
  }

  async updateDocument(id: string, updates: Partial<InsertDocument>): Promise<Document | undefined> {
    const document = this.documents.get(id);
    if (!document) return undefined;
    
    const updatedDocument = { ...document, ...updates };
    this.documents.set(id, updatedDocument);
    return updatedDocument;
  }

  async deleteDocument(id: string): Promise<boolean> {
    return this.documents.delete(id);
  }

  async getDocumentStats(): Promise<{
    totalDocuments: number;
    totalSize: number;
    categoryCounts: Record<string, number>;
    recentUploads: number;
  }> {
    const documents = Array.from(this.documents.values());
    const totalDocuments = documents.length;
    const totalSize = documents.reduce((sum, doc) => sum + doc.fileSize, 0);
    
    const categoryCounts: Record<string, number> = {};
    documents.forEach(doc => {
      categoryCounts[doc.category] = (categoryCounts[doc.category] || 0) + 1;
    });

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const recentUploads = documents.filter(doc => 
      new Date(doc.uploadDate) > sevenDaysAgo
    ).length;

    const favoriteCount = documents.filter(doc => doc.isFavorite).length;

    return {
      totalDocuments,
      totalSize,
      categoryCounts,
      recentUploads,
      favoriteCount
    };
  }
}

export const storage = new MemStorage();
