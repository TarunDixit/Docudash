import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { insertDocumentShareSchema, type DocumentShare, type Staff, type Document } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { Share2, UserPlus, UserMinus } from "lucide-react";
import { z } from "zod";

const shareFormSchema = z.object({
  documentId: z.string(),
  staffId: z.string(),
  permission: z.enum(["view", "edit"]),
});

interface ShareControlModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ShareControlModal({ open, onOpenChange }: ShareControlModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isAddingShare, setIsAddingShare] = useState(false);

  const form = useForm({
    resolver: zodResolver(shareFormSchema),
    defaultValues: {
      documentId: "",
      staffId: "",
      permission: "view" as const,
    },
  });

  // Fetch shared documents
  const { data: shares = [], isLoading: sharesLoading } = useQuery<(DocumentShare & {
    documentTitle: string;
    staffName: string;
  })[]>({
    queryKey: ["/api/document-shares"],
    enabled: open,
  });

  // Fetch documents for sharing
  const { data: documents = [] } = useQuery<Document[]>({
    queryKey: ["/api/documents"],
    enabled: open && isAddingShare,
  });

  // Fetch staff for sharing
  const { data: staff = [] } = useQuery<Staff[]>({
    queryKey: ["/api/staff"],
    enabled: open && isAddingShare,
  });

  // Add share mutation
  const addShareMutation = useMutation({
    mutationFn: async (data: z.infer<typeof shareFormSchema>) => {
      return apiRequest("/api/document-shares", {
        method: "POST",
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/document-shares"] });
      toast({
        title: "Success",
        description: "Document shared successfully",
      });
      form.reset();
      setIsAddingShare(false);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to share document",
        variant: "destructive",
      });
    },
  });

  // Remove share mutation
  const removeShareMutation = useMutation({
    mutationFn: async (shareId: string) => {
      return apiRequest(`/api/document-shares/${shareId}`, {
        method: "DELETE",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/document-shares"] });
      toast({
        title: "Success",
        description: "Share access removed successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to remove share access",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: z.infer<typeof shareFormSchema>) => {
    addShareMutation.mutate(data);
  };

  const handleRemoveShare = (shareId: string) => {
    if (confirm("Are you sure you want to remove this share access?")) {
      removeShareMutation.mutate(shareId);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <Share2 className="mr-2 h-5 w-5" />
            Share Control
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Add Share Section */}
          <div className="border-b pb-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium">Document Sharing</h3>
              <Button
                onClick={() => setIsAddingShare(!isAddingShare)}
                className="bg-neutral-900 hover:bg-neutral-800 dark:bg-neutral-100 dark:hover:bg-neutral-200 text-white dark:text-neutral-900"
              >
                <UserPlus className="h-4 w-4 mr-2" />
                Share Document
              </Button>
            </div>

            {isAddingShare && (
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 p-4 bg-neutral-50 dark:bg-neutral-800 rounded-lg">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormField
                      control={form.control}
                      name="documentId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Document</FormLabel>
                          <FormControl>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <SelectTrigger>
                                <SelectValue placeholder="Select document" />
                              </SelectTrigger>
                              <SelectContent>
                                {documents.map((doc) => (
                                  <SelectItem key={doc.id} value={doc.id}>
                                    {doc.title}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="staffId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Staff Member</FormLabel>
                          <FormControl>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <SelectTrigger>
                                <SelectValue placeholder="Select staff" />
                              </SelectTrigger>
                              <SelectContent>
                                {staff.map((member) => (
                                  <SelectItem key={member.id} value={member.id}>
                                    {member.name} ({member.email})
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="permission"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Permission</FormLabel>
                          <FormControl>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <SelectTrigger>
                                <SelectValue placeholder="Select permission" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="view">View Only</SelectItem>
                                <SelectItem value="edit">View & Edit</SelectItem>
                              </SelectContent>
                            </Select>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="flex justify-end space-x-2">
                    <Button type="button" variant="outline" onClick={() => setIsAddingShare(false)}>
                      Cancel
                    </Button>
                    <Button 
                      type="submit" 
                      disabled={addShareMutation.isPending}
                      className="bg-neutral-900 hover:bg-neutral-800 dark:bg-neutral-100 dark:hover:bg-neutral-200 text-white dark:text-neutral-900"
                    >
                      {addShareMutation.isPending ? "Sharing..." : "Share Document"}
                    </Button>
                  </div>
                </form>
              </Form>
            )}
          </div>

          {/* Shares List */}
          <div>
            <h3 className="text-lg font-medium mb-4">Active Shares ({shares.length})</h3>
            
            {sharesLoading ? (
              <p className="text-neutral-500">Loading shares...</p>
            ) : shares.length === 0 ? (
              <div className="text-center py-8">
                <Share2 className="mx-auto h-12 w-12 text-neutral-400 mb-4" />
                <p className="text-neutral-500">No documents shared yet.</p>
                <p className="text-sm text-neutral-400 mt-1">
                  Start sharing documents with your team members.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {shares.map((share) => (
                  <div
                    key={share.id}
                    className="flex items-center justify-between p-3 bg-white dark:bg-neutral-800 border rounded-lg"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-neutral-900 dark:text-neutral-100">
                        {share.documentTitle}
                      </p>
                      <p className="text-sm text-neutral-500">
                        Shared with <span className="font-medium">{share.staffName}</span>
                      </p>
                      <p className="text-xs text-neutral-400">
                        Shared on {new Date(share.sharedDate).toLocaleDateString()}
                      </p>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Badge 
                        variant="secondary"
                        className={share.permission === 'edit' ? 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200' : ''}
                      >
                        {share.permission === 'edit' ? 'Can Edit' : 'View Only'}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveShare(share.id)}
                        disabled={removeShareMutation.isPending}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                      >
                        <UserMinus className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}