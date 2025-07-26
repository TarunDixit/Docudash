# Document Management System

## Overview

This is a full-stack document management application built with React frontend, Express backend, and PostgreSQL database. The system allows users to upload, organize, search, and manage documents with categorization and file type validation.

## User Preferences

Preferred communication style: Simple, everyday language.
Design preference: Sleek monochrome/grayscale color scheme instead of colorful UI.
AI Integration: "Ask AI" feature for future document intelligence capabilities.
Navigation: Merged search and AI search into single search box with toggle.
Profile-based navigation: Settings, sharing controls, and staff management in profile dropdown.
Document management: Update/edit functionality for document metadata.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite for fast development and optimized builds
- **UI Framework**: shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens
- **State Management**: TanStack Query (React Query) for server state
- **Routing**: Wouter for lightweight client-side routing
- **Forms**: React Hook Form with Zod validation

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Style**: RESTful API with JSON responses
- **File Handling**: Multer for multipart form uploads
- **Storage**: In-memory storage (MemStorage class) with interface for future database integration

### Data Storage Solutions
- **Database**: PostgreSQL (configured but using in-memory storage currently)
- **ORM**: Drizzle ORM with Zod schema validation
- **File Storage**: Local filesystem with configurable upload directory
- **Migration System**: Drizzle Kit for database schema management

## Key Components

### Database Schema
- **Documents Table**: Stores document metadata including title, description, category, file information, and upload timestamps
- **Staff Table**: Manages team members with roles (viewer, editor, admin) and contact information
- **Document Shares Table**: Tracks which documents are shared with which staff members and their permissions
- **Share Activity Table**: Logs staff interactions with shared documents (viewed, downloaded, edited)
- **Categories**: Predefined document categories (legal, hiring, financial, contracts, policies, other)
- **File Metadata**: Tracks file name, path, size, type, and upload date

### API Endpoints
- `GET /api/documents` - List documents with optional category and search filters
- `POST /api/documents` - Upload new document with metadata
- `GET /api/documents/:id` - Get specific document details
- `PATCH /api/documents/:id` - Update document metadata (title, description, category)
- `GET /api/documents/:id/download` - Download document file
- `DELETE /api/documents/:id` - Remove document
- `GET /api/documents/stats` - Get document statistics and analytics
- `GET /api/staff` - List all staff members
- `POST /api/staff` - Add new staff member
- `DELETE /api/staff/:id` - Remove staff member
- `GET /api/document-shares` - List document sharing permissions
- `POST /api/document-shares` - Share document with staff member
- `DELETE /api/document-shares/:id` - Remove document sharing access
- `GET /api/share-activity` - Get sharing activity logs

### Frontend Components
- **Dashboard**: Main interface with document grid/list view, search, and filtering
- **Top Navigation**: Horizontal navigation with merged search/AI search and profile dropdown
- **Upload Modal**: Document upload form with drag-and-drop support
- **Update Document Modal**: Edit document metadata (title, description, category)
- **Document Cards**: Display document information with edit/view actions
- **Preview Modal**: Document details and download functionality
- **Staff Management Modal**: Add/remove team members with role assignments
- **Share Control Modal**: Manage document sharing permissions with staff
- **Share Activity Modal**: View staff interactions with shared documents
- **Ask AI Modal**: Coming soon modal showcasing future AI capabilities

### File Upload System
- **Supported Types**: PDF, DOC, DOCX, TXT files
- **Size Limit**: 10MB maximum file size
- **Validation**: Server-side file type and size validation
- **Storage**: Files stored in `/uploads` directory with unique filenames

## Data Flow

1. **Document Upload**: Client uploads file via form → Server validates and stores file → Database stores metadata → Client receives confirmation
2. **Document Retrieval**: Client requests documents → Server queries storage → Returns filtered/searched results
3. **File Download**: Client requests download → Server streams file from storage → Client receives file
4. **Search/Filter**: Client sends query parameters → Server filters documents → Returns matching results

## External Dependencies

### Core Dependencies
- **Database**: Neon Database serverless PostgreSQL
- **UI Components**: Radix UI primitives for accessible components
- **File Processing**: Multer for handling multipart uploads
- **Date Handling**: date-fns for date formatting and manipulation
- **Form Validation**: Zod for runtime type checking and validation

### Development Tools
- **Type Checking**: TypeScript for static type analysis
- **Build System**: Vite with React plugin and development optimizations
- **Code Quality**: ESBuild for fast bundling
- **Development Server**: Express with Vite middleware integration

## Deployment Strategy

### Build Process
1. **Frontend Build**: Vite builds React app to `dist/public`
2. **Backend Build**: ESBuild bundles server code to `dist/index.js`
3. **Database**: Drizzle migrations applied via `db:push` command

### Environment Configuration
- **Development**: Uses Vite dev server with Express API proxy
- **Production**: Serves static files from Express with API routes
- **Database**: Requires `DATABASE_URL` environment variable for PostgreSQL connection

### File System Requirements
- **Upload Directory**: `/uploads` directory for file storage
- **Permissions**: Write access required for file uploads
- **Static Assets**: Frontend build artifacts served from `/dist/public`

### Scalability Considerations
- **Storage Interface**: Pluggable storage system allows switching from memory to database
- **File Storage**: Can be extended to cloud storage (S3, etc.)
- **Database**: PostgreSQL provides ACID compliance and scalability
- **Caching**: React Query provides client-side caching for improved performance