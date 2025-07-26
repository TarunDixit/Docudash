import { useQuery } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Activity, FileText, Download, Edit, Eye } from "lucide-react";
import type { ShareActivity } from "@shared/schema";

interface ShareActivityModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ShareActivityModal({ open, onOpenChange }: ShareActivityModalProps) {
  // Fetch share activity
  const { data: activities = [], isLoading } = useQuery<(ShareActivity & { 
    documentTitle: string; 
    staffName: string; 
  })[]>({
    queryKey: ["/api/share-activity"],
    enabled: open,
  });

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'viewed':
        return <Eye className="h-4 w-4" />;
      case 'downloaded':
        return <Download className="h-4 w-4" />;
      case 'edited':
        return <Edit className="h-4 w-4" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case 'viewed':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'downloaded':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'edited':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const formatTimeAgo = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <Activity className="mr-2 h-5 w-5" />
            Share Activity
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {isLoading ? (
            <p className="text-neutral-500">Loading activity...</p>
          ) : activities.length === 0 ? (
            <div className="text-center py-8">
              <Activity className="mx-auto h-12 w-12 text-neutral-400 mb-4" />
              <p className="text-neutral-500">No share activity yet.</p>
              <p className="text-sm text-neutral-400 mt-1">
                Activity will appear here when staff members interact with shared documents.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {activities.map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-center space-x-3 p-3 bg-white dark:bg-neutral-800 border rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-700 transition-colors"
                >
                  <div className={`p-2 rounded-full ${getActionColor(activity.action)}`}>
                    {getActionIcon(activity.action)}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                      <span className="font-semibold">{activity.staffName}</span>
                      {' '}
                      <span className="text-neutral-600 dark:text-neutral-400">
                        {activity.action} document
                      </span>
                      {' '}
                      <span className="font-medium">{activity.documentTitle}</span>
                    </p>
                    <p className="text-xs text-neutral-500">
                      {formatTimeAgo(activity.timestamp)}
                    </p>
                  </div>
                  
                  <Badge 
                    variant="secondary"
                    className={`${getActionColor(activity.action)} border-0`}
                  >
                    {activity.action}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}