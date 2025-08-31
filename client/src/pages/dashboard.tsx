import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { TopNavigation } from "@/components/top-navigation";
import { UploadSection } from "@/components/upload-section";
import { DocumentCard } from "@/components/document-card";
import { UploadModal } from "@/components/upload-modal";
import { DocumentPreviewModal } from "@/components/document-preview-modal";
import { UpdateDocumentModal } from "@/components/update-document-modal";
import { StaffManagementModal } from "@/components/staff-management-modal";
import { ShareControlModal } from "@/components/share-control-modal";
import { ShareActivityModal } from "@/components/share-activity-modal";
import { AskAIModal } from "@/components/ask-ai-modal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  FileText, 
  Star,
  Clock,
  TrendingUp,
  Filter,
  Grid3X3,
  List
} from "lucide-react";
import { Briefcase, Banknote, FileSignature, Shield, FolderMinus } from "lucide-react";
import type { Document } from "@shared/schema";

export default function Dashboard() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isAskAIModalOpen, setIsAskAIModalOpen] = useState(false);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [isStaffManagementOpen, setIsStaffManagementOpen] = useState(false);
  const [isShareControlOpen, setIsShareControlOpen] = useState(false);
  const [isShareActivityOpen, setIsShareActivityOpen] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null);
  const [documentToUpdate, setDocumentToUpdate] = useState<Document | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [sortBy, setSortBy] = useState("date");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Fetch documents with search and category filters
  const { data: documents = [], isLoading: documentsLoading, refetch: refetchDocuments } = useQuery<Document[]>({
    queryKey: ['/api/documents', selectedCategory, searchQuery],
    queryFn: async () => {
      let url = '/api/documents';
      
      if (selectedCategory === 'favorites') {
        url = '/api/documents/favorites';
      } else {
        const params = new URLSearchParams();
        if (selectedCategory) params.append('category', selectedCategory);
        if (searchQuery) params.append('search', searchQuery);
        url = `/api/documents?${params}`;
      }
      
      const response = await fetch(url);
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

  const handleEditDocument = (document: Document) => {
    setDocumentToUpdate(document);
    setIsUpdateModalOpen(true);
  };
  
  const handleUpdateSuccess = () => {
    refetchDocuments();
  // refetchStats();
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
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900">
      {/* Top Navigation */}
      <TopNavigation
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onUploadClick={() => setIsUploadModalOpen(true)}
        onAskAIClick={() => setIsAskAIModalOpen(true)}
        onStaffManagementClick={() => setIsStaffManagementOpen(true)}
        onShareControlClick={() => setIsShareControlOpen(true)}
        onShareActivityClick={() => setIsShareActivityOpen(true)}
      />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filter and View Controls */}
        <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
          <div className="flex flex-wrap gap-2">
            {["", "legal", "hiring", "financial", "contracts", "policies", "uncategorise", "favorites"].map((category) => {
              let icon = null;
              switch (category) {
                case "legal": icon = <FileText className="mr-1 w-4 h-4" />; break;
                case "hiring": icon = <Briefcase className="mr-1 w-4 h-4" />; break;
                case "financial": icon = <Banknote className="mr-1 w-4 h-4" />; break;
                case "contracts": icon = <FileSignature className="mr-1 w-4 h-4" />; break;
                case "policies": icon = <Shield className="mr-1 w-4 h-4" />; break;
                case "uncategorise": icon = <FolderMinus className="mr-1 w-4 h-4" />; break;
                default: icon = null;
              }
              return (
                <Button
                  key={category}
                  variant={selectedCategory === category ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory(category)}
                  className={selectedCategory === category 
                    ? "bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900" 
                    : "text-neutral-600 hover:text-neutral-900 dark:text-neutral-400"
                  }
                >
                  {category === "" ? "All Documents" : 
                   category === "favorites" ? "Favorites" :
                   <span className="flex items-center">{icon}{category.charAt(0).toUpperCase() + category.slice(1)}</span>}
                </Button>
              );
            })}
          </div>
          
          <div className="flex items-center space-x-2">
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-40">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="date">Sort by Date</SelectItem>
                <SelectItem value="name">Sort by Name</SelectItem>
                <SelectItem value="size">Sort by Size</SelectItem>
                <SelectItem value="category">Sort by Category</SelectItem>
              </SelectContent>
            </Select>
            
            <div className="flex border rounded-md bg-white dark:bg-neutral-800">
              <Button
                variant={viewMode === "grid" ? "default" : "ghost"}
                size="sm"
                onClick={() => setViewMode("grid")}
                className={`rounded-r-none ${viewMode === "grid" 
                  ? "bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900" 
                  : ""}`}
              >
                <Grid3X3 className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === "list" ? "default" : "ghost"}
                size="sm"
                onClick={() => setViewMode("list")}
                className={`rounded-l-none ${viewMode === "list" 
                  ? "bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900" 
                  : ""}`}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
        {/* Upload Section */}
        {!selectedCategory && (
          <UploadSection onUploadClick={() => setIsUploadModalOpen(true)} />
        )}

        {/* Stats Overview */}
        {!selectedCategory && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Documents</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.totalDocuments || 0}</div>
                <p className="text-xs text-muted-foreground">
                  +{stats?.recentUploads || 0} from last week
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Favorites</CardTitle>
                <Star className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.favoriteCount || 0}</div>
                <p className="text-xs text-muted-foreground">
                  Starred documents
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Recent Activity</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.recentUploads || 0}</div>
                <p className="text-xs text-muted-foreground">
                  Uploads this week
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Storage Used</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatFileSize(stats?.totalSize || 0)}</div>
                <p className="text-xs text-muted-foreground">
                  {Math.round((stats?.totalSize || 0) / (5 * 1024 * 1024 * 1024) * 100)}% of 5 GB
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Documents Section */}
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-4 sm:space-y-0">
              <div>
                <CardTitle className="text-xl">
                  {selectedCategory === 'favorites' ? 'Favorite Documents' :
                   selectedCategory ? `${selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1)} Documents` : 
                   'Recent Documents'}
                </CardTitle>
                <p className="text-sm text-muted-foreground mt-1">
                  {selectedCategory === 'favorites' ? 'Your starred documents' :
                   selectedCategory ? `All documents in ${selectedCategory} category` :
                   'Recently uploaded documents'}
                </p>
              </div>
              
              <div className="flex items-center space-x-2">
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-40">
                    <Filter className="w-4 h-4 mr-2" />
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
          </CardHeader>
          <CardContent>
            {documentsLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="text-gray-500 mt-4">Loading documents...</p>
              </div>
            ) : documents.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h4 className="text-lg font-medium text-gray-900 mb-2">No documents found</h4>
                <p className="text-gray-600 mb-4">
                  {selectedCategory === 'favorites' ? "You haven't favorited any documents yet" :
                   searchQuery || selectedCategory ? "Try adjusting your search or filters" : 
                   "Upload your first document to get started"}
                </p>
                {!selectedCategory && (
                  <Button 
                    onClick={() => setIsUploadModalOpen(true)}
                    className="bg-neutral-900 hover:bg-neutral-800 dark:bg-neutral-100 dark:hover:bg-neutral-200 text-white dark:text-neutral-900"
                  >
                    Upload Document
                  </Button>
                )}
              </div>
            ) : (
              <div className={viewMode === "grid" 
                ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4" 
                : "space-y-3"
              }>
                {documents.map((document) => (
                  <DocumentCard
                    key={document.id}
                    document={document}
                    viewMode={viewMode}
                    onClick={() => handleDocumentClick(document)}
                    formatFileSize={formatFileSize}
                    formatDate={formatDate}
                    onEdit={handleEditDocument}
                  />
                ))}
              </div>
            )}
          </CardContent>
        </Card>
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

      <UpdateDocumentModal
        document={documentToUpdate}
        isOpen={isUpdateModalOpen}
        onClose={() => {
          setIsUpdateModalOpen(false);
          setDocumentToUpdate(null);
        }}
        onSuccess={handleUpdateSuccess}
      />

      <StaffManagementModal
        open={isStaffManagementOpen}
        onOpenChange={setIsStaffManagementOpen}
      />

      <ShareControlModal
        open={isShareControlOpen}
        onOpenChange={setIsShareControlOpen}
      />

      <ShareActivityModal
        open={isShareActivityOpen}
        onOpenChange={setIsShareActivityOpen}
      />

      <AskAIModal
        open={isAskAIModalOpen}
        onOpenChange={setIsAskAIModalOpen}
      />
    </div>
  );
}
