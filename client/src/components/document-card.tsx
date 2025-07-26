import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  FileText, 
  Download, 
  Share2,
  File
} from "lucide-react";
import type { Document } from "@shared/schema";

interface DocumentCardProps {
  document: Document;
  viewMode: "grid" | "list";
  onClick: () => void;
  formatFileSize: (bytes: number) => string;
  formatDate: (date: string | Date) => string;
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
  formatDate 
}: DocumentCardProps) {
  const handleDownload = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const response = await fetch(`/api/documents/${document.id}/download`);
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = document.fileName;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (error) {
      console.error('Download failed:', error);
    }
  };

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    // Future implementation for sharing functionality
    console.log('Share document:', document.id);
  };

  if (viewMode === "list") {
    return (
      <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={onClick}>
        <CardContent className="p-4">
          <div className="flex items-center space-x-4">
            {getFileIcon(document.fileType)}
            <div className="flex-1 min-w-0">
              <h4 className="font-medium text-neutral-900 truncate">{document.title}</h4>
              <p className="text-sm text-neutral-700">{document.description || "No description"}</p>
            </div>
            <Badge className={getCategoryColor(document.category)}>
              {document.category.charAt(0).toUpperCase() + document.category.slice(1)}
            </Badge>
            <div className="text-sm text-neutral-500 text-right">
              <p>{formatFileSize(document.fileSize)}</p>
              <p>{formatDate(document.uploadDate)}</p>
            </div>
            <div className="flex items-center space-x-2">
              <Button size="sm" variant="ghost" onClick={handleDownload}>
                <Download className="w-4 h-4" />
              </Button>
              <Button size="sm" variant="ghost" onClick={handleShare}>
                <Share2 className="w-4 h-4" />
              </Button>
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
          <div className="flex items-center space-x-2">
            <Button size="sm" variant="ghost" onClick={handleDownload}>
              <Download className="w-4 h-4" />
            </Button>
            <Button size="sm" variant="ghost" onClick={handleShare}>
              <Share2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
        <h4 className="font-medium text-neutral-900 mb-2 truncate">{document.title}</h4>
        <Badge className={`${getCategoryColor(document.category)} mb-3`}>
          {document.category.charAt(0).toUpperCase() + document.category.slice(1)}
        </Badge>
        <div className="flex items-center justify-between text-xs text-neutral-500">
          <span>{formatFileSize(document.fileSize)}</span>
          <span>{formatDate(document.uploadDate)}</span>
        </div>
      </CardContent>
    </Card>
  );
}
