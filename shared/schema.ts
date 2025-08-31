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
  "images",
  "other",
  "uncategorise"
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

// Organization and User tables for SaaS
export const organizations = pgTable("organizations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  plan: text("plan").notNull().default("starter"), // starter, pro, enterprise
  maxUsers: integer("max_users").notNull().default(5),
  maxStorage: integer("max_storage").notNull().default(1073741824), // 1GB in bytes
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique().notNull(),
  passwordHash: text("password_hash").notNull(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  role: text("role").notNull().default("member"), // owner, admin, member
  organizationId: varchar("organization_id").references(() => organizations.id, { onDelete: "cascade" }),
  lastLoginAt: timestamp("last_login_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Update documents table to include organization
export const documentsUpdated = pgTable("documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description"),
  category: text("category").notNull(),
  fileName: text("file_name").notNull(),
  filePath: text("file_path").notNull(),
  fileSize: integer("file_size").notNull(),
  fileType: text("file_type").notNull(),
  isFavorite: boolean("is_favorite").default(false).notNull(),
  organizationId: varchar("organization_id").references(() => organizations.id, { onDelete: "cascade" }),
  uploadedBy: varchar("uploaded_by").references(() => users.id),
  uploadDate: timestamp("upload_date").defaultNow().notNull(),
});

// Relations for SaaS
export const organizationsRelations = relations(organizations, ({ many }) => ({
  users: many(users),
  documents: many(documentsUpdated),
}));

export const usersRelations = relations(users, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [users.organizationId],
    references: [organizations.id],
  }),
  uploadedDocuments: many(documentsUpdated),
}));

// Insert schemas for SaaS tables
export const insertOrganizationSchema = createInsertSchema(organizations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  lastLoginAt: true,
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  organizationName: z.string().min(1),
});

// Types for new tables
export type InsertStaff = z.infer<typeof insertStaffSchema>;
export type Staff = typeof staff.$inferSelect;
export type InsertDocumentShare = z.infer<typeof insertDocumentShareSchema>;
export type DocumentShare = typeof documentShares.$inferSelect;
export type InsertShareActivity = z.infer<typeof insertShareActivitySchema>;
export type ShareActivity = typeof shareActivity.$inferSelect;
export type InsertOrganization = z.infer<typeof insertOrganizationSchema>;
export type Organization = typeof organizations.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type LoginRequest = z.infer<typeof loginSchema>;
export type RegisterRequest = z.infer<typeof registerSchema>;
