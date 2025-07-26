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
  List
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
  viewMode,
  onViewModeChange,
  selectedCategory,
  onCategorySelect,
  onMobileMenuToggle,
  stats
}: TopNavigationProps) {
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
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
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <FileText className="text-white h-5 w-5" />
              </div>
              <div className="hidden sm:block">
                <h1 className="text-xl font-semibold text-gray-900">DocuFlow</h1>
                <p className="text-xs text-gray-500">Document Management</p>
              </div>
            </div>
          </div>

          {/* Center section - Search */}
          <div className="flex-1 max-w-2xl mx-4">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <Input
                type="text"
                placeholder="Search documents..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setIsSearchFocused(false)}
                className={`w-full pl-10 pr-4 transition-all duration-200 ${
                  isSearchFocused ? 'ring-2 ring-blue-500' : ''
                }`}
              />
            </div>
          </div>

          {/* Right section - Actions and user */}
          <div className="flex items-center space-x-4">
            <Button
              onClick={onUploadClick}
              className="bg-blue-600 hover:bg-blue-700 text-white hidden sm:flex"
            >
              <Upload className="w-4 h-4 mr-2" />
              Upload
            </Button>

            <Button
              onClick={onUploadClick}
              size="sm"
              className="bg-blue-600 hover:bg-blue-700 text-white sm:hidden"
            >
              <Upload className="w-4 h-4" />
            </Button>

            {/* View mode toggle - hidden on mobile */}
            <div className="hidden md:flex items-center bg-gray-100 rounded-lg p-1">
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
                  <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                    <User className="text-white h-4 w-4" />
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
      <div className="border-t border-gray-200 bg-gray-50">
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