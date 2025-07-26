import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Download, Share2, FileText } from "lucide-react";
import type { Document } from "@shared/schema";

interface DocumentPreviewModalProps {
  document: Document | null;
  isOpen: boolean;
  onClose: () => void;
}

export function DocumentPreviewModal({ document, isOpen, onClose }: DocumentPreviewModalProps) {
  if (!document) return null;

  const handleDownload = async () => {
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

  const handleShare = () => {
    // Future implementation for sharing functionality
    console.log('Share document:', document.id);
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

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-xl">{document.title}</DialogTitle>
              <div className="flex items-center space-x-4 mt-2">
                <Badge className={getCategoryColor(document.category)}>
                  {document.category.charAt(0).toUpperCase() + document.category.slice(1)}
                </Badge>
                <span className="text-sm text-neutral-500">
                  {formatFileSize(document.fileSize)}
                </span>
                <span className="text-sm text-neutral-500">
                  Uploaded {formatDate(document.uploadDate)}
                </span>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="outline" size="sm" onClick={handleDownload}>
                <Download className="w-4 h-4 mr-2" />
                Download
              </Button>
              <Button variant="outline" size="sm" onClick={handleShare}>
                <Share2 className="w-4 h-4 mr-2" />
                Share
              </Button>
            </div>
          </div>
        </DialogHeader>

        <div className="mt-6">
          {/* Document Details */}
          <div className="mb-6">
            <h3 className="text-lg font-medium text-neutral-900 mb-2">Document Details</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium text-neutral-700">File Name:</span>
                <p className="text-neutral-900">{document.fileName}</p>
              </div>
              <div>
                <span className="font-medium text-neutral-700">File Type:</span>
                <p className="text-neutral-900">{document.fileType.toUpperCase()}</p>
              </div>
              {document.description && (
                <div className="col-span-2">
                  <span className="font-medium text-neutral-700">Description:</span>
                  <p className="text-neutral-900 mt-1">{document.description}</p>
                </div>
              )}
            </div>
          </div>

          {/* Preview Area */}
          <div className="bg-neutral-100 rounded-lg p-8 text-center">
            <div className="w-16 h-16 bg-primary-blue/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <FileText className="text-primary-blue text-2xl" />
            </div>
            <h4 className="text-lg font-medium text-neutral-900 mb-2">Document Preview</h4>
            <p className="text-neutral-700 mb-4">
              Document preview will be implemented in a future update
            </p>
            <p className="text-sm text-neutral-500">
              For now, you can download the document to view its contents
            </p>
            <Button 
              onClick={handleDownload}
              className="mt-4 bg-primary-blue hover:bg-primary-blue-dark text-white"
            >
              <Download className="w-4 h-4 mr-2" />
              Download to View
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
