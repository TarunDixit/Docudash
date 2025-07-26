import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Folder, 
  Home, 
  Upload, 
  Search, 
  Gavel, 
  Users, 
  TrendingUp, 
  Handshake, 
  Shield,
  User,
  Settings
} from "lucide-react";

interface SidebarProps {
  selectedCategory: string;
  onCategorySelect: (category: string) => void;
  stats?: {
    categoryCounts: Record<string, number>;
  };
}

const categories = [
  { id: "legal", name: "Legal Documents", icon: Gavel, color: "text-amber-600" },
  { id: "hiring", name: "Hiring Documents", icon: Users, color: "text-green-600" },
  { id: "financial", name: "Financial Documents", icon: TrendingUp, color: "text-blue-600" },
  { id: "contracts", name: "Contracts", icon: Handshake, color: "text-purple-600" },
  { id: "policies", name: "Policies", icon: Shield, color: "text-red-600" },
];

export function Sidebar({ selectedCategory, onCategorySelect, stats }: SidebarProps) {
  const [location] = useLocation();

  return (
    <aside className="w-64 bg-white shadow-lg border-r border-neutral-200 flex flex-col">
      {/* Logo/Brand */}
      <div className="p-6 border-b border-neutral-200">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary-blue rounded-lg flex items-center justify-center">
            <Folder className="text-white text-lg" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-neutral-900">DocuFlow</h1>
            <p className="text-xs text-neutral-700">Document Manager</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-2">
        <Button
          variant={location === "/" && !selectedCategory ? "default" : "ghost"}
          className="w-full justify-start"
          onClick={() => onCategorySelect("")}
        >
          <Home className="w-5 h-5 mr-3" />
          Dashboard
        </Button>
        
        <Button variant="ghost" className="w-full justify-start">
          <Upload className="w-5 h-5 mr-3" />
          Upload Documents
        </Button>
        
        <Button variant="ghost" className="w-full justify-start">
          <Search className="w-5 h-5 mr-3" />
          Search & Filter
        </Button>

        {/* Categories */}
        <div className="pt-6">
          <h3 className="px-4 text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-3">
            Categories
          </h3>
          <div className="space-y-1">
            {categories.map((category) => {
              const Icon = category.icon;
              const count = stats?.categoryCounts?.[category.id] || 0;
              const isSelected = selectedCategory === category.id;
              
              return (
                <Button
                  key={category.id}
                  variant={isSelected ? "secondary" : "ghost"}
                  className="w-full justify-between"
                  onClick={() => onCategorySelect(category.id)}
                >
                  <span className="flex items-center">
                    <Icon className={`w-4 h-4 mr-3 ${category.color}`} />
                    {category.name}
                  </span>
                  <Badge variant="secondary" className="ml-2">
                    {count}
                  </Badge>
                </Button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* User Profile */}
      <div className="p-4 border-t border-neutral-200">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary-blue rounded-full flex items-center justify-center">
            <User className="text-white" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-neutral-900">Admin User</p>
            <p className="text-xs text-neutral-700">Administrator</p>
          </div>
          <Button size="sm" variant="ghost">
            <Settings className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </aside>
  );
}
