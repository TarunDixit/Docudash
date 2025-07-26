import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { 
  FileText, 
  Download, 
  Share2,
  File,
  Star,
  Edit,
  MoreVertical
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Document } from "@shared/schema";

interface DocumentCardProps {
  document: Document;
  viewMode: "grid" | "list";
  onClick: () => void;
  formatFileSize: (bytes: number) => string;
  formatDate: (date: string | Date) => string;
  onEdit?: (document: Document) => void;
}

const getFileIcon = (fileType: string) => {
  switch (fileType.toLowerCase()) {
    case '.pdf':
      return <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
        <FileText className="text-red-600" />
      </div>;
    case '.doc':
    case '.docx':
      return <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
        <FileText className="text-blue-600" />
      </div>;
    case '.txt':
      return <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
        <FileText className="text-green-600" />
      </div>;
    default:
      return <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
        <File className="text-gray-600" />
      </div>;
  }
};

const getCategoryColor = (category: string) => {
  switch (category) {
    case 'legal': return 'bg-amber-100 text-amber-800';
    case 'hiring': return 'bg-green-100 text-green-800';
    case 'financial': return 'bg-blue-100 text-blue-800';
    case 'contracts': return 'bg-purple-100 text-purple-800';
    case 'policies': return 'bg-red-100 text-red-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

export function DocumentCard({ 
  document, 
  viewMode, 
  onClick, 
  formatFileSize, 
  formatDate,
  onEdit
}: DocumentCardProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const toggleFavoriteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/documents/${id}/favorite`, {
        method: 'PATCH',
      });
      if (!response.ok) throw new Error('Failed to toggle favorite');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/documents'] });
      queryClient.invalidateQueries({ queryKey: ['/api/documents/stats'] });
      toast({
        title: document.isFavorite ? "Removed from favorites" : "Added to favorites",
        description: document.isFavorite ? 
          "Document removed from your favorites" : 
          "Document added to your favorites",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update favorite status",
        variant: "destructive",
      });
    },
  });
  const handleDownload = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const response = await fetch(`/api/documents/${document.id}/download`);
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = window.document.createElement('a');
        a.href = url;
        a.download = document.fileName;
        window.document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        window.document.body.removeChild(a);
      }
    } catch (error) {
      console.error('Download failed:', error);
    }
  };

  const handleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleFavoriteMutation.mutate(document.id);
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onEdit) {
      onEdit(document);
    }
  };

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    // Future implementation for sharing functionality
    navigator.clipboard.writeText(`${window.location.origin}/documents/${document.id}`);
    toast({
      title: "Link copied",
      description: "Document link copied to clipboard",
    });
  };

  if (viewMode === "list") {
    return (
      <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={onClick}>
        <CardContent className="p-4">
          <div className="flex items-center space-x-4">
            {getFileIcon(document.fileType)}
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-2">
                <h4 className="font-medium text-gray-900 truncate">{document.title}</h4>
                {document.isFavorite && (
                  <Star className="w-4 h-4 text-yellow-500 fill-current" />
                )}
              </div>
              <p className="text-sm text-gray-600">{document.description || "No description"}</p>
            </div>
            <Badge className={getCategoryColor(document.category)}>
              {document.category.charAt(0).toUpperCase() + document.category.slice(1)}
            </Badge>
            <div className="text-sm text-gray-500 text-right hidden sm:block">
              <p>{formatFileSize(document.fileSize)}</p>
              <p>{formatDate(document.uploadDate)}</p>
            </div>
            <div className="flex items-center space-x-1">
              <Button 
                size="sm" 
                variant="ghost" 
                onClick={handleFavorite}
                className={document.isFavorite ? "text-yellow-500" : ""}
              >
                <Star className={`w-4 h-4 ${document.isFavorite ? 'fill-current' : ''}`} />
              </Button>
              <Button size="sm" variant="ghost" onClick={handleDownload}>
                <Download className="w-4 h-4" />
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button size="sm" variant="ghost">
                    <MoreVertical className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onClick={handleEdit}>
                    <Edit className="mr-2 h-4 w-4" />
                    Edit Details
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleShare}>
                    <Share2 className="mr-2 h-4 w-4" />
                    Share Link
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={onClick}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-3">
          {getFileIcon(document.fileType)}
          <div className="flex items-center space-x-1">
            <Button 
              size="sm" 
              variant="ghost" 
              onClick={handleFavorite}
              className={document.isFavorite ? "text-yellow-500" : ""}
            >
              <Star className={`w-4 h-4 ${document.isFavorite ? 'fill-current' : ''}`} />
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="sm" variant="ghost">
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={handleDownload}>
                  <Download className="mr-2 h-4 w-4" />
                  Download
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleEdit}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit Details
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleShare}>
                  <Share2 className="mr-2 h-4 w-4" />
                  Share Link
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        <div className="flex items-center space-x-2 mb-2">
          <h4 className="font-medium text-gray-900 truncate flex-1">{document.title}</h4>
          {document.isFavorite && (
            <Star className="w-3 h-3 text-yellow-500 fill-current flex-shrink-0" />
          )}
        </div>
        <Badge className={`${getCategoryColor(document.category)} mb-3`}>
          {document.category.charAt(0).toUpperCase() + document.category.slice(1)}
        </Badge>
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>{formatFileSize(document.fileSize)}</span>
          <span>{formatDate(document.uploadDate)}</span>
        </div>
      </CardContent>
    </Card>
  );
}
