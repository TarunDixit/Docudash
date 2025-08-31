import { documents, type Document, type InsertDocument } from "@shared/schema";
import { db } from "./db";
import { eq, desc, ilike, or, and } from "drizzle-orm";
import { nanoid } from "nanoid";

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

/**
 * A simple in‑memory storage implementation used when a database connection is
 * not available.  Documents are stored in a local array and only persist for
 * the lifetime of the running process.
 */
class MemoryStorage implements IStorage {
  private docs: Document[] = [];

  async getDocument(id: string): Promise<Document | undefined> {
    return this.docs.find((d) => d.id === id);
  }

  async getDocuments(): Promise<Document[]> {
    return [...this.docs].sort((a, b) => {
      const aDate = new Date(a.uploadDate).getTime();
      const bDate = new Date(b.uploadDate).getTime();
      return bDate - aDate;
    });
  }

  async getDocumentsByCategory(category: string): Promise<Document[]> {
    return this.docs
      .filter((d) => d.category === category)
      .sort((a, b) => {
        const aDate = new Date(a.uploadDate).getTime();
        const bDate = new Date(b.uploadDate).getTime();
        return bDate - aDate;
      });
  }

  async searchDocuments(query: string): Promise<Document[]> {
    const q = query.toLowerCase();
    return this.docs
      .filter((d) => {
        return (
          (d.title && d.title.toLowerCase().includes(q)) ||
          (d.description && d.description.toLowerCase().includes(q)) ||
          (d.category && d.category.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        const aDate = new Date(a.uploadDate).getTime();
        const bDate = new Date(b.uploadDate).getTime();
        return bDate - aDate;
      });
  }

  async createDocument(document: InsertDocument): Promise<Document> {
    const newDoc: Document = {
      id: nanoid(),
      isFavorite: false,
      uploadDate: new Date(),
      ...document,
    };
    this.docs.push(newDoc);
    return newDoc;
  }

  async deleteDocument(id: string): Promise<boolean> {
    const index = this.docs.findIndex((d) => d.id === id);
    if (index === -1) {
      return false;
    }
    this.docs.splice(index, 1);
    return true;
  }

  async toggleFavorite(id: string): Promise<boolean> {
    const doc = await this.getDocument(id);
    if (!doc) {
      return false;
    }
    doc.isFavorite = !doc.isFavorite;
    return true;
  }

  async getFavoriteDocuments(): Promise<Document[]> {
    return this.docs.filter((d) => d.isFavorite);
  }

  async updateDocument(
    id: string,
    updates: Partial<InsertDocument>,
  ): Promise<Document | undefined> {
    const doc = await this.getDocument(id);
    if (!doc) {
      return undefined;
    }
    if (updates.title !== undefined) doc.title = updates.title;
    if (updates.description !== undefined) doc.description = updates.description;
    if (updates.category !== undefined) doc.category = updates.category;
    // We don't allow changing file details in update.
    return doc;
  }

  async getDocumentStats(): Promise<{
    totalDocuments: number;
    totalSize: number;
    categoryCounts: Record<string, number>;
    recentUploads: number;
    favoriteCount: number;
  }> {
    const totalDocuments = this.docs.length;
    const totalSize = this.docs.reduce((sum, doc) => sum + (doc.fileSize || 0), 0);
    const categoryCounts: Record<string, number> = {};
    this.docs.forEach((doc) => {
      const cat = doc.category;
      categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
    });
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const recentUploads = this.docs.filter(
      (doc) => new Date(doc.uploadDate) > sevenDaysAgo,
    ).length;
    const favoriteCount = this.docs.filter((doc) => doc.isFavorite).length;
    return {
      totalDocuments,
      totalSize,
      categoryCounts,
      recentUploads,
      favoriteCount,
    };
  }
}

// Select the appropriate storage backend.  If a DATABASE_URL is not provided
// the in‑memory storage will be used automatically.  Set USE_MEMORY=true in
// your environment to force memory storage even when a database URL exists.
let storage: IStorage;
if (!process.env.DATABASE_URL || process.env.USE_MEMORY === 'true') {
  storage = new MemoryStorage();
} else {
  storage = new DatabaseStorage();
}
export { storage };
