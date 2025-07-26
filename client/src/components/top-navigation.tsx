import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Search, 
  Bell, 
  Settings, 
  User, 
  Menu,
  Upload,
  Star,
  FileText,
  Grid3X3,
  List,
  Brain
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";

interface TopNavigationProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onUploadClick: () => void;
  onAskAIClick: () => void;
  viewMode: "grid" | "list";
  onViewModeChange: (mode: "grid" | "list") => void;
  selectedCategory: string;
  onCategorySelect: (category: string) => void;
  onMobileMenuToggle: () => void;
  stats?: {
    favoriteCount: number;
    recentUploads: number;
  };
}

const categories = [
  { id: "", name: "All Documents" },
  { id: "legal", name: "Legal" },
  { id: "hiring", name: "Hiring" },
  { id: "financial", name: "Financial" },
  { id: "contracts", name: "Contracts" },
  { id: "policies", name: "Policies" },
  { id: "favorites", name: "Favorites" },
];

export function TopNavigation({
  searchQuery,
  onSearchChange,
  onUploadClick,
  onAskAIClick,
  viewMode,
  onViewModeChange,
  selectedCategory,
  onCategorySelect,
  onMobileMenuToggle,
  stats
}: TopNavigationProps) {
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  return (
    <header className="bg-white dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800 sticky top-0 z-50 shadow-sm">
      {/* Top bar */}
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Left section - Logo and mobile menu */}
          <div className="flex items-center">
            <Button
              variant="ghost"
              size="sm"
              className="lg:hidden mr-2"
              onClick={onMobileMenuToggle}
            >
              <Menu className="h-5 w-5" />
            </Button>
            
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-neutral-900 dark:bg-neutral-100 rounded-lg flex items-center justify-center">
                <FileText className="text-white dark:text-neutral-900 h-5 w-5" />
              </div>
              <div className="hidden sm:block">
                <h1 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100">DocuFlow</h1>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">Document Management</p>
              </div>
            </div>
          </div>

          {/* Center section - Search */}
          <div className="flex-1 max-w-2xl mx-4">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-neutral-400" />
              </div>
              <Input
                type="text"
                placeholder="Search documents..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setIsSearchFocused(false)}
                className={`w-full pl-10 pr-4 transition-all duration-200 ${
                  isSearchFocused ? 'ring-2 ring-neutral-900 dark:ring-neutral-100' : ''
                }`}
              />
            </div>
          </div>

          {/* Right section - Actions and user */}
          <div className="flex items-center space-x-2">
            {/* Ask AI Button */}
            <Button
              onClick={onAskAIClick}
              variant="outline"
              className="hidden sm:flex items-center border-neutral-300 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800"
            >
              <Brain className="w-4 h-4 mr-2" />
              Ask AI
              <Badge variant="secondary" className="ml-2 text-xs">Soon</Badge>
            </Button>

            <Button
              onClick={onAskAIClick}
              size="sm"
              variant="outline"
              className="sm:hidden border-neutral-300 dark:border-neutral-700"
            >
              <Brain className="w-4 h-4" />
            </Button>

            <Button
              onClick={onUploadClick}
              className="bg-neutral-900 hover:bg-neutral-800 dark:bg-neutral-100 dark:hover:bg-neutral-200 text-white dark:text-neutral-900 hidden sm:flex"
            >
              <Upload className="w-4 h-4 mr-2" />
              Upload
            </Button>

            <Button
              onClick={onUploadClick}
              size="sm"
              className="bg-neutral-900 hover:bg-neutral-800 dark:bg-neutral-100 dark:hover:bg-neutral-200 text-white dark:text-neutral-900 sm:hidden"
            >
              <Upload className="w-4 h-4" />
            </Button>

            {/* View mode toggle - hidden on mobile */}
            <div className="hidden md:flex items-center bg-neutral-100 dark:bg-neutral-800 rounded-lg p-1">
              <Button
                size="sm"
                variant={viewMode === "grid" ? "default" : "ghost"}
                onClick={() => onViewModeChange("grid")}
                className="px-3"
              >
                <Grid3X3 className="w-4 h-4" />
              </Button>
              <Button
                size="sm"
                variant={viewMode === "list" ? "default" : "ghost"}
                onClick={() => onViewModeChange("list")}
                className="px-3"
              >
                <List className="w-4 h-4" />
              </Button>
            </div>

            {/* Notifications */}
            <Button variant="ghost" size="sm" className="relative">
              <Bell className="h-5 w-5" />
              {stats && stats.recentUploads > 0 && (
                <Badge 
                  variant="destructive" 
                  className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs"
                >
                  {stats.recentUploads}
                </Badge>
              )}
            </Button>

            {/* User menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="relative">
                  <div className="w-8 h-8 bg-neutral-900 dark:bg-neutral-100 rounded-full flex items-center justify-center">
                    <User className="text-white dark:text-neutral-900 h-4 w-4" />
                  </div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>
                  <User className="mr-2 h-4 w-4" />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Settings className="mr-2 h-4 w-4" />
                  Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      {/* Category navigation */}
      <div className="border-t border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex items-center space-x-1 py-3 overflow-x-auto">
            {categories.map((category) => (
              <Button
                key={category.id}
                variant={selectedCategory === category.id ? "default" : "ghost"}
                size="sm"
                onClick={() => onCategorySelect(category.id)}
                className="whitespace-nowrap flex items-center"
              >
                {category.id === "favorites" && <Star className="w-4 h-4 mr-1" />}
                {category.name}
                {category.id === "favorites" && stats && (
                  <Badge variant="secondary" className="ml-2">
                    {stats.favoriteCount}
                  </Badge>
                )}
              </Button>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}