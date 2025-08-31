import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Search, 
  Settings, 
  User, 
  Upload,
  Brain,
  Users,
  Share2,
  Activity,
  Crown,
  ChevronDown
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";

interface TopNavigationProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onUploadClick: () => void;
  onAskAIClick: () => void;
  onStaffManagementClick: () => void;
  onShareControlClick: () => void;
  onShareActivityClick: () => void;
}

export function TopNavigation({
  searchQuery,
  onSearchChange,
  onUploadClick,
  onAskAIClick,
  onStaffManagementClick,
  onShareControlClick,
  onShareActivityClick,
}: TopNavigationProps) {
  const [isAIMode, setIsAIMode] = useState(false);

  const handleSearchModeToggle = () => {
    setIsAIMode(!isAIMode);
    if (!isAIMode) {
      onAskAIClick();
    }
  };

  return (
    <header className="bg-white dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800 sticky top-0 z-50 shadow-sm">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Left section - Logo */}
          <div className="flex items-center">
            <h1 className="text-xl font-bold text-neutral-900 dark:text-neutral-100">
              DocManager
            </h1>
          </div>

          {/* Center section - Merged Search with AI toggle */}
          <div className="flex-1 max-w-2xl mx-8">
            <div className="relative">
              <div className="relative flex items-center">
                <Search className="absolute left-3 h-4 w-4 text-neutral-500" />
                <Input
                  placeholder={isAIMode ? "Ask AI about your documents..." : "Search documents..."}
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  className="pl-10 pr-20 h-10 bg-neutral-50 dark:bg-neutral-800 border-neutral-200 dark:border-neutral-700"
                />
                <Button
                  onClick={handleSearchModeToggle}
                  variant="ghost"
                  size="sm"
                  className={`absolute right-1 h-8 px-3 ${
                    isAIMode 
                      ? "bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900" 
                      : "text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"
                  }`}
                >
                  <Brain className="h-4 w-4 mr-1" />
                  AI
                  {isAIMode && <Badge variant="secondary" className="ml-1 text-xs">ON</Badge>}
                </Button>
              </div>
            </div>
          </div>

          {/* Right section - Upload and Profile */}
          <div className="flex items-center space-x-4">
            {/* Upload Button */}
            <Button
              onClick={onUploadClick}
              className="bg-neutral-900 hover:bg-neutral-800 dark:bg-neutral-100 dark:hover:bg-neutral-200 text-white dark:text-neutral-900"
            >
              <Upload className="h-4 w-4 mr-2" />
              Upload
            </Button>

            {/* Profile Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-neutral-200 dark:bg-neutral-700 rounded-full flex items-center justify-center">
                    <User className="h-4 w-4 text-neutral-600 dark:text-neutral-400" />
                  </div>
                  <ChevronDown className="h-4 w-4 text-neutral-500" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                
                <DropdownMenuItem asChild>
                  <a href="/profile" className="flex items-center">
                    <Settings className="mr-2 h-4 w-4" />
                    <span>My Profile</span>
                  </a>
                </DropdownMenuItem>
                
                <DropdownMenuSeparator />
                <DropdownMenuLabel>Sharing & Collaboration</DropdownMenuLabel>
                
                <DropdownMenuItem onClick={onStaffManagementClick}>
                  <Users className="mr-2 h-4 w-4" />
                  <span>Staff Management</span>
                </DropdownMenuItem>
                
                <DropdownMenuItem onClick={onShareControlClick}>
                  <Share2 className="mr-2 h-4 w-4" />
                  <span>Share Control</span>
                </DropdownMenuItem>
                
                <DropdownMenuItem onClick={onShareActivityClick}>
                  <Activity className="mr-2 h-4 w-4" />
                  <span>Share Activity</span>
                  <Badge variant="secondary" className="ml-auto">3</Badge>
                </DropdownMenuItem>
                
                <DropdownMenuSeparator />
                
                <DropdownMenuItem className="text-amber-600 dark:text-amber-400">
                  <Crown className="mr-2 h-4 w-4" />
                  <span>Upgrade Account</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </header>
  );
}