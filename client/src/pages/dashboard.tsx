import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Sidebar } from "@/components/sidebar";
import { DocumentCard } from "@/components/document-card";
import { UploadModal } from "@/components/upload-modal";
import { DocumentPreviewModal } from "@/components/document-preview-modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Search, 
  Upload, 
  FileText, 
  HardDrive, 
  TrendingUp, 
  Bot,
  Grid3X3,
  List,
  CloudUpload
} from "lucide-react";
import type { Document } from "@shared/schema";

export default function Dashboard() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [sortBy, setSortBy] = useState("date");

  // Fetch documents with search and category filters
  const { data: documents = [], isLoading: documentsLoading, refetch: refetchDocuments } = useQuery<Document[]>({
    queryKey: ['/api/documents', selectedCategory, searchQuery],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (selectedCategory) params.append('category', selectedCategory);
      if (searchQuery) params.append('search', searchQuery);
      
      const response = await fetch(`/api/documents?${params}`);
      if (!response.ok) throw new Error('Failed to fetch documents');
      return response.json();
    }
  });

  // Fetch document statistics
  const { data: stats } = useQuery({
    queryKey: ['/api/documents/stats'],
    queryFn: async () => {
      const response = await fetch('/api/documents/stats');
      if (!response.ok) throw new Error('Failed to fetch stats');
      return response.json();
    }
  });

  const handleDocumentClick = (document: Document) => {
    setSelectedDocument(document);
  };

  const handleUploadSuccess = () => {
    setIsUploadModalOpen(false);
    refetchDocuments();
  };

  // Format file size
  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Format upload date
  const formatDate = (date: string | Date) => {
    const now = new Date();
    const uploadDate = new Date(date);
    const diffInDays = Math.floor((now.getTime() - uploadDate.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffInDays === 0) return 'Today';
    if (diffInDays === 1) return '1 day ago';
    if (diffInDays < 7) return `${diffInDays} days ago`;
    if (diffInDays < 14) return '1 week ago';
    return uploadDate.toLocaleDateString();
  };

  return (
    <div className="min-h-screen flex bg-neutral-50">
      <Sidebar 
        selectedCategory={selectedCategory}
        onCategorySelect={setSelectedCategory}
        stats={stats}
      />

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        {/* Header */}
        <header className="bg-white shadow-sm border-b border-neutral-200 px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-neutral-900">Document Dashboard</h2>
              <p className="text-neutral-700 mt-1">Manage and organize your company documents</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Input
                  type="text"
                  placeholder="Search documents..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-80 pl-10"
                />
                <Search className="absolute left-3 top-3 h-4 w-4 text-neutral-400" />
              </div>
              <Button 
                onClick={() => setIsUploadModalOpen(true)}
                className="bg-primary-blue hover:bg-primary-blue-dark text-white"
              >
                <Upload className="w-4 h-4 mr-2" />
                Upload Document
              </Button>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="p-8">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-neutral-700 text-sm font-medium">Total Documents</p>
                    <p className="text-3xl font-bold text-neutral-900 mt-2">
                      {stats?.totalDocuments || 0}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-primary-blue/10 rounded-lg flex items-center justify-center">
                    <FileText className="text-primary-blue text-xl" />
                  </div>
                </div>
                <div className="mt-4 flex items-center text-sm">
                  <span className="text-green-600">+{stats?.recentUploads || 0}</span>
                  <span className="text-neutral-700 ml-2">recent uploads</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-neutral-700 text-sm font-medium">Storage Used</p>
                    <p className="text-3xl font-bold text-neutral-900 mt-2">
                      {formatFileSize(stats?.totalSize || 0)}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <HardDrive className="text-blue-600 text-xl" />
                  </div>
                </div>
                <div className="mt-4">
                  <div className="bg-neutral-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 rounded-full h-2" 
                      style={{ width: `${Math.min((stats?.totalSize || 0) / (5 * 1024 * 1024 * 1024) * 100, 100)}%` }}
                    />
                  </div>
                  <p className="text-xs text-neutral-700 mt-2">
                    {Math.round((stats?.totalSize || 0) / (5 * 1024 * 1024 * 1024) * 100)}% of 5 GB used
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-neutral-700 text-sm font-medium">Recent Uploads</p>
                    <p className="text-3xl font-bold text-neutral-900 mt-2">
                      {stats?.recentUploads || 0}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <TrendingUp className="text-green-600 text-xl" />
                  </div>
                </div>
                <div className="mt-4 flex items-center text-sm">
                  <span className="text-neutral-700">Last 7 days</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-neutral-700 text-sm font-medium">AI Queries</p>
                    <p className="text-3xl font-bold text-neutral-900 mt-2">--</p>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                    <Bot className="text-purple-600 text-xl" />
                  </div>
                </div>
                <div className="mt-4 flex items-center text-sm">
                  <span className="text-neutral-400">Coming Soon</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Upload & Actions */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
            <div className="lg:col-span-2">
              <Card>
                <CardContent className="p-8">
                  <h3 className="text-lg font-semibold text-neutral-900 mb-6">Quick Upload</h3>
                  <div 
                    className="border-2 border-dashed border-neutral-300 rounded-xl p-12 text-center hover:border-primary-blue transition-colors cursor-pointer"
                    onClick={() => setIsUploadModalOpen(true)}
                  >
                    <div className="w-16 h-16 bg-primary-blue/10 rounded-full flex items-center justify-center mx-auto mb-4">
                      <CloudUpload className="text-primary-blue text-2xl" />
                    </div>
                    <h4 className="text-lg font-medium text-neutral-900 mb-2">Drop files here or click to browse</h4>
                    <p className="text-neutral-700 mb-4">Supports PDF, DOC, DOCX, TXT files up to 10MB</p>
                    <Button className="bg-primary-blue hover:bg-primary-blue-dark text-white">
                      Choose Files
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card>
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold text-neutral-900 mb-4">Quick Actions</h3>
                  <div className="space-y-3">
                    <Button variant="outline" className="w-full justify-start" onClick={() => setSelectedCategory("")}>
                      <List className="w-4 h-4 mr-3" />
                      View All Documents
                    </Button>
                    <Button variant="outline" className="w-full justify-start">
                      <Search className="w-4 h-4 mr-3" />
                      Advanced Search
                    </Button>
                    <Button variant="outline" className="w-full justify-start">
                      <FileText className="w-4 h-4 mr-3" />
                      Bulk Operations
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl p-6 text-white">
                <div className="flex items-center mb-3">
                  <Bot className="w-5 h-5 mr-2" />
                  <h4 className="font-semibold">AI Assistant</h4>
                </div>
                <p className="text-purple-100 text-sm mb-4">Ask questions about your documents using AI-powered search.</p>
                <Button className="bg-white text-purple-600 hover:bg-purple-50" disabled>
                  Coming Soon
                </Button>
              </div>
            </div>
          </div>

          {/* Document List */}
          <Card>
            <div className="px-8 py-6 border-b border-neutral-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-neutral-900">
                  {selectedCategory ? `${selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1)} Documents` : 'Recent Documents'}
                </h3>
                <div className="flex items-center space-x-4">
                  <div className="flex items-center bg-neutral-100 rounded-lg p-1">
                    <Button
                      size="sm"
                      variant={viewMode === "grid" ? "default" : "ghost"}
                      onClick={() => setViewMode("grid")}
                      className="px-3"
                    >
                      <Grid3X3 className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant={viewMode === "list" ? "default" : "ghost"}
                      onClick={() => setViewMode("list")}
                      className="px-3"
                    >
                      <List className="w-4 h-4" />
                    </Button>
                  </div>
                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="date">Sort by Date</SelectItem>
                      <SelectItem value="name">Sort by Name</SelectItem>
                      <SelectItem value="size">Sort by Size</SelectItem>
                      <SelectItem value="category">Sort by Category</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <div className="p-8">
              {documentsLoading ? (
                <div className="text-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-blue mx-auto"></div>
                  <p className="text-neutral-700 mt-4">Loading documents...</p>
                </div>
              ) : documents.length === 0 ? (
                <div className="text-center py-12">
                  <FileText className="w-16 h-16 text-neutral-400 mx-auto mb-4" />
                  <h4 className="text-lg font-medium text-neutral-900 mb-2">No documents found</h4>
                  <p className="text-neutral-700 mb-4">
                    {searchQuery || selectedCategory 
                      ? "Try adjusting your search or filters" 
                      : "Upload your first document to get started"
                    }
                  </p>
                  <Button 
                    onClick={() => setIsUploadModalOpen(true)}
                    className="bg-primary-blue hover:bg-primary-blue-dark text-white"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Upload Document
                  </Button>
                </div>
              ) : (
                <div className={viewMode === "grid" 
                  ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" 
                  : "space-y-4"
                }>
                  {documents.map((document) => (
                    <DocumentCard
                      key={document.id}
                      document={document}
                      viewMode={viewMode}
                      onClick={() => handleDocumentClick(document)}
                      formatFileSize={formatFileSize}
                      formatDate={formatDate}
                    />
                  ))}
                </div>
              )}
            </div>
          </Card>
        </div>
      </main>

      {/* Modals */}
      <UploadModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onSuccess={handleUploadSuccess}
      />

      <DocumentPreviewModal
        document={selectedDocument}
        isOpen={!!selectedDocument}
        onClose={() => setSelectedDocument(null)}
      />
    </div>
  );
}
