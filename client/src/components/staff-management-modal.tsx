import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { insertStaffSchema, type Staff } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { UserPlus, UserMinus, Users } from "lucide-react";

interface StaffManagementModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function StaffManagementModal({ open, onOpenChange }: StaffManagementModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isAddingStaff, setIsAddingStaff] = useState(false);

  const form = useForm({
    resolver: zodResolver(insertStaffSchema),
    defaultValues: {
      name: "",
      email: "",
      role: "viewer",
    },
  });

  // Fetch staff list
  const { data: staff = [], isLoading } = useQuery<Staff[]>({
    queryKey: ["/api/staff"],
    enabled: open,
  });

  // Add staff mutation
  const addStaffMutation = useMutation({
    mutationFn: async (data: typeof insertStaffSchema._type) => {
  return apiRequest("POST", "/api/staff", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/staff"] });
      toast({
        title: "Success",
        description: "Staff member added successfully",
      });
      toast({
        title: "Invitation sent",
        description: "A mock invitation email has been sent to the staff member.",
        variant: "default",
      });
      form.reset();
      setIsAddingStaff(false);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to add staff member",
        variant: "destructive",
      });
    },
  });

  // Remove staff mutation
  const removeStaffMutation = useMutation({
    mutationFn: async (staffId: string) => {
  return apiRequest("DELETE", `/api/staff/${staffId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/staff"] });
      toast({
        title: "Success",
        description: "Staff member removed successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to remove staff member",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: typeof insertStaffSchema._type) => {
    addStaffMutation.mutate(data);
  };

  const handleRemoveStaff = (staffId: string) => {
    if (confirm("Are you sure you want to remove this staff member?")) {
      removeStaffMutation.mutate(staffId);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <Users className="mr-2 h-5 w-5" />
            Staff Management
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Add Staff Section */}
          <div className="border-b pb-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium">Team Members</h3>
              <Button
                onClick={() => setIsAddingStaff(!isAddingStaff)}
                className="bg-neutral-900 hover:bg-neutral-800 dark:bg-neutral-100 dark:hover:bg-neutral-200 text-white dark:text-neutral-900"
              >
                <UserPlus className="h-4 w-4 mr-2" />
                Add Staff
              </Button>
            </div>

            {isAddingStaff && (
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 p-4 bg-neutral-50 dark:bg-neutral-800 rounded-lg">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Name</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="Full name" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email</FormLabel>
                          <FormControl>
                            <Input {...field} type="email" placeholder="email@company.com" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="role"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Role</FormLabel>
                          <FormControl>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <SelectTrigger>
                                <SelectValue placeholder="Select role" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="viewer">Viewer</SelectItem>
                                <SelectItem value="editor">Editor</SelectItem>
                                <SelectItem value="admin">Admin</SelectItem>
                              </SelectContent>
                            </Select>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="flex justify-end space-x-2">
                    <Button type="button" variant="outline" onClick={() => setIsAddingStaff(false)}>
                      Cancel
                    </Button>
                    <Button 
                      type="submit" 
                      disabled={addStaffMutation.isPending}
                      className="bg-neutral-900 hover:bg-neutral-800 dark:bg-neutral-100 dark:hover:bg-neutral-200 text-white dark:text-neutral-900"
                    >
                      {addStaffMutation.isPending ? "Adding..." : "Add Staff"}
                    </Button>
                  </div>
                </form>
              </Form>
            )}
          </div>

          {/* Staff List */}
          <div>
            <h3 className="text-lg font-medium mb-4">Current Staff ({staff.length})</h3>
            
            {isLoading ? (
              <p className="text-neutral-500">Loading staff...</p>
            ) : staff.length === 0 ? (
              <p className="text-neutral-500">No staff members added yet.</p>
            ) : (
              <div className="space-y-2">
                {staff.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center justify-between p-3 bg-white dark:bg-neutral-800 border rounded-lg"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-neutral-200 dark:bg-neutral-700 rounded-full flex items-center justify-center">
                        <span className="text-sm font-medium text-neutral-600 dark:text-neutral-400">
                          {member.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium">{member.name}</p>
                        <p className="text-sm text-neutral-500">{member.email}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Badge 
                        variant={member.role === 'admin' ? 'default' : 'secondary'}
                        className={member.role === 'admin' ? 'bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900' : ''}
                      >
                        {member.role}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveStaff(member.id)}
                        disabled={removeStaffMutation.isPending}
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