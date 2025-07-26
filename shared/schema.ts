import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

export const documents = pgTable("documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description"),
  category: text("category").notNull(),
  fileName: text("file_name").notNull(),
  filePath: text("file_path").notNull(),
  fileSize: integer("file_size").notNull(),
  fileType: text("file_type").notNull(),
  isFavorite: boolean("is_favorite").default(false).notNull(),
  uploadDate: timestamp("upload_date").defaultNow().notNull(),
});

export const insertDocumentSchema = createInsertSchema(documents).omit({
  id: true,
  uploadDate: true,
});

export type InsertDocument = z.infer<typeof insertDocumentSchema>;
export type Document = typeof documents.$inferSelect;

export const categories = [
  "legal",
  "hiring", 
  "financial",
  "contracts",
  "policies",
  "other"
] as const;

export type DocumentCategory = typeof categories[number];

// Staff management table
export const staff = pgTable("staff", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  role: text("role").notNull().default("viewer"), // viewer, editor, admin
  addedDate: timestamp("added_date").defaultNow().notNull(),
  isActive: boolean("is_active").default(true).notNull(),
});

// Document sharing table
export const documentShares = pgTable("document_shares", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  documentId: varchar("document_id").notNull().references(() => documents.id, { onDelete: "cascade" }),
  staffId: varchar("staff_id").notNull().references(() => staff.id, { onDelete: "cascade" }),
  permission: text("permission").notNull().default("view"), // view, edit
  sharedDate: timestamp("shared_date").defaultNow().notNull(),
});

// Share activity tracking
export const shareActivity = pgTable("share_activity", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  documentId: varchar("document_id").notNull().references(() => documents.id, { onDelete: "cascade" }),
  staffId: varchar("staff_id").notNull().references(() => staff.id, { onDelete: "cascade" }),
  action: text("action").notNull(), // viewed, downloaded, edited
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

// Relations
export const documentsRelations = relations(documents, ({ many }) => ({
  shares: many(documentShares),
  activities: many(shareActivity),
}));

export const staffRelations = relations(staff, ({ many }) => ({
  documentShares: many(documentShares),
  activities: many(shareActivity),
}));

export const documentSharesRelations = relations(documentShares, ({ one }) => ({
  document: one(documents, {
    fields: [documentShares.documentId],
    references: [documents.id],
  }),
  staff: one(staff, {
    fields: [documentShares.staffId],
    references: [staff.id],
  }),
}));

export const shareActivityRelations = relations(shareActivity, ({ one }) => ({
  document: one(documents, {
    fields: [shareActivity.documentId],
    references: [documents.id],
  }),
  staff: one(staff, {
    fields: [shareActivity.staffId],
    references: [staff.id],
  }),
}));

// Insert schemas for new tables
export const insertStaffSchema = createInsertSchema(staff).omit({
  id: true,
  addedDate: true,
});

export const insertDocumentShareSchema = createInsertSchema(documentShares).omit({
  id: true,
  sharedDate: true,
});

export const insertShareActivitySchema = createInsertSchema(shareActivity).omit({
  id: true,
  timestamp: true,
});

// Types for new tables
export type InsertStaff = z.infer<typeof insertStaffSchema>;
export type Staff = typeof staff.$inferSelect;
export type InsertDocumentShare = z.infer<typeof insertDocumentShareSchema>;
export type DocumentShare = typeof documentShares.$inferSelect;
export type InsertShareActivity = z.infer<typeof insertShareActivitySchema>;
export type ShareActivity = typeof shareActivity.$inferSelect;
