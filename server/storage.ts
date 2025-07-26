import { documents, type Document, type InsertDocument } from "@shared/schema";
import { db } from "./db";
import { eq, desc, ilike, or, and } from "drizzle-orm";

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

export class DatabaseStorage implements IStorage {
  async getDocument(id: string): Promise<Document | undefined> {
    const [document] = await db.select().from(documents).where(eq(documents.id, id));
    return document || undefined;
  }

  async getDocuments(): Promise<Document[]> {
    return await db.select().from(documents).orderBy(desc(documents.uploadDate));
  }

  async getDocumentsByCategory(category: string): Promise<Document[]> {
    return await db.select().from(documents)
      .where(eq(documents.category, category))
      .orderBy(desc(documents.uploadDate));
  }

  async searchDocuments(query: string): Promise<Document[]> {
    return await db.select().from(documents)
      .where(
        or(
          ilike(documents.title, `%${query}%`),
          ilike(documents.description, `%${query}%`),
          ilike(documents.category, `%${query}%`)
        )
      )
      .orderBy(desc(documents.uploadDate));
  }

  async createDocument(insertDocument: InsertDocument): Promise<Document> {
    const [document] = await db
      .insert(documents)
      .values(insertDocument)
      .returning();
    return document;
  }

  async toggleFavorite(id: string): Promise<boolean> {
    const document = await this.getDocument(id);
    if (!document) return false;
    
    await db
      .update(documents)
      .set({ isFavorite: !document.isFavorite })
      .where(eq(documents.id, id));
    
    return true;
  }

  async getFavoriteDocuments(): Promise<Document[]> {
    return await db.select().from(documents)
      .where(eq(documents.isFavorite, true))
      .orderBy(desc(documents.uploadDate));
  }

  async updateDocument(id: string, updates: Partial<InsertDocument>): Promise<Document | undefined> {
    const [updatedDocument] = await db
      .update(documents)
      .set(updates)
      .where(eq(documents.id, id))
      .returning();
    
    return updatedDocument || undefined;
  }

  async deleteDocument(id: string): Promise<boolean> {
    const result = await db.delete(documents).where(eq(documents.id, id));
    return result.rowCount !== undefined && result.rowCount > 0;
  }

  async getDocumentStats(): Promise<{
    totalDocuments: number;
    totalSize: number;
    categoryCounts: Record<string, number>;
    recentUploads: number;
    favoriteCount: number;
  }> {
    // Get all documents for calculations
    const allDocuments = await db.select().from(documents);
    
    const totalDocuments = allDocuments.length;
    const totalSize = allDocuments.reduce((sum, doc) => sum + doc.fileSize, 0);
    
    const categoryCounts: Record<string, number> = {};
    allDocuments.forEach(doc => {
      categoryCounts[doc.category] = (categoryCounts[doc.category] || 0) + 1;
    });

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const recentUploads = allDocuments.filter(doc => 
      new Date(doc.uploadDate) > sevenDaysAgo
    ).length;

    const favoriteCount = allDocuments.filter(doc => doc.isFavorite).length;

    return {
      totalDocuments,
      totalSize,
      categoryCounts,
      recentUploads,
      favoriteCount
    };
  }
}

export const storage = new DatabaseStorage();
