import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Brain, Search, FileText, Filter, Clock, Sparkles } from "lucide-react";

interface AskAIModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AskAIModal({ open, onOpenChange }: AskAIModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <Brain className="h-6 w-6" />
            Ask AI - Coming Soon
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          <div className="text-center">
            <div className="bg-gradient-to-br from-neutral-900 to-neutral-700 rounded-full p-4 w-20 h-20 mx-auto mb-4 flex items-center justify-center">
              <Sparkles className="h-10 w-10 text-white" />
            </div>
            <h3 className="text-xl font-semibold mb-2">AI-Powered Document Intelligence</h3>
            <p className="text-neutral-600 dark:text-neutral-400">
              Get ready for the next generation of document management with AI assistance
            </p>
          </div>

          <div className="grid gap-4">
            <div className="border border-neutral-200 dark:border-neutral-800 rounded-lg p-4">
              <div className="flex items-center gap-3 mb-2">
                <Search className="h-5 w-5 text-neutral-600" />
                <h4 className="font-medium">Smart Document Search</h4>
              </div>
              <p className="text-sm text-neutral-600 dark:text-neutral-400">
                Ask questions in natural language and find relevant documents instantly. 
                "Find all contracts from last quarter" or "Show me hiring documents for managers"
              </p>
            </div>

            <div className="border border-neutral-200 dark:border-neutral-800 rounded-lg p-4">
              <div className="flex items-center gap-3 mb-2">
                <FileText className="h-5 w-5 text-neutral-600" />
                <h4 className="font-medium">Document Content Analysis</h4>
              </div>
              <p className="text-sm text-neutral-600 dark:text-neutral-400">
                Read and analyze document contents to answer specific questions. 
                Get summaries, extract key information, and understand document relationships.
              </p>
            </div>

            <div className="border border-neutral-200 dark:border-neutral-800 rounded-lg p-4">
              <div className="flex items-center gap-3 mb-2">
                <Filter className="h-5 w-5 text-neutral-600" />
                <h4 className="font-medium">Version Management</h4>
              </div>
              <p className="text-sm text-neutral-600 dark:text-neutral-400">
                Automatically detect multiple versions of the same document and help you 
                organize them chronologically with change summaries.
              </p>
            </div>

            <div className="border border-neutral-200 dark:border-neutral-800 rounded-lg p-4">
              <div className="flex items-center gap-3 mb-2">
                <Clock className="h-5 w-5 text-neutral-600" />
                <h4 className="font-medium">Document Insights & Reminders</h4>
              </div>
              <p className="text-sm text-neutral-600 dark:text-neutral-400">
                Get alerts for contract renewals, compliance deadlines, and missing documents. 
                AI will track important dates and suggest actions.
              </p>
            </div>
          </div>

          <div className="bg-neutral-50 dark:bg-neutral-900 rounded-lg p-4 text-center">
            <h4 className="font-medium mb-2">Coming Soon Features:</h4>
            <div className="flex flex-wrap justify-center gap-2 text-sm text-neutral-600 dark:text-neutral-400">
              <span className="bg-white dark:bg-neutral-800 px-3 py-1 rounded-full border">Document Q&A</span>
              <span className="bg-white dark:bg-neutral-800 px-3 py-1 rounded-full border">Smart Categorization</span>
              <span className="bg-white dark:bg-neutral-800 px-3 py-1 rounded-full border">Content Extraction</span>
              <span className="bg-white dark:bg-neutral-800 px-3 py-1 rounded-full border">Compliance Monitoring</span>
            </div>
          </div>

          <div className="flex justify-center">
            <Button onClick={() => onOpenChange(false)} className="bg-neutral-900 hover:bg-neutral-800 text-white">
              Got it, can't wait!
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}