import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CloudUpload, FileText, Upload } from "lucide-react";

interface UploadSectionProps {
  onUploadClick: () => void;
}

export function UploadSection({ onUploadClick }: UploadSectionProps) {
  return (
    <Card className="mb-8">
      <CardContent className="p-8">
        <div className="text-center">
          <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <CloudUpload className="text-blue-600 h-8 w-8" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            Upload Your Documents
          </h3>
          <p className="text-gray-600 mb-6 max-w-md mx-auto">
            Drag and drop files here or click to browse. Supports PDF, DOC, DOCX, and TXT files up to 10MB.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button 
              onClick={onUploadClick}
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3"
            >
              <Upload className="w-5 h-5 mr-2" />
              Choose Files
            </Button>
            
            <div className="text-sm text-gray-500">
              or drag and drop files anywhere on this page
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-gray-200">
            <div className="flex flex-wrap justify-center gap-4 text-sm text-gray-500">
              <div className="flex items-center">
                <FileText className="w-4 h-4 mr-1" />
                PDF
              </div>
              <div className="flex items-center">
                <FileText className="w-4 h-4 mr-1" />
                DOC/DOCX
              </div>
              <div className="flex items-center">
                <FileText className="w-4 h-4 mr-1" />
                TXT
              </div>
              <div className="text-gray-400">•</div>
              <div>Max 10MB per file</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}