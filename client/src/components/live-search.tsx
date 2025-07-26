import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, Brain, FileText, Clock } from "lucide-react";
import type { Document } from "@shared/schema";

interface LiveSearchProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onDocumentSelect: (document: Document) => void;
  onAskAIClick: () => void;
}

export function LiveSearch({
  searchQuery,
  onSearchChange,
  onDocumentSelect,
  onAskAIClick,
}: LiveSearchProps) {
  const [isAIMode, setIsAIMode] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch search suggestions
  const { data: suggestions = [], isLoading } = useQuery<Document[]>({
    queryKey: ["/api/documents/search", debouncedQuery],
    queryFn: async () => {
      if (!debouncedQuery.trim()) return [];
      const response = await fetch(`/api/documents/search?q=${encodeURIComponent(debouncedQuery)}`);
      return response.json();
    },
    enabled: !!debouncedQuery.trim() && isOpen,
  });

  // Handle click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        !inputRef.current?.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearchModeToggle = () => {
    setIsAIMode(!isAIMode);
    if (!isAIMode) {
      onAskAIClick();
    }
  };

  const handleInputChange = (value: string) => {
    onSearchChange(value);
    setIsOpen(!!value.trim());
  };

  const handleDocumentClick = (document: Document) => {
    onDocumentSelect(document);
    setIsOpen(false);
    onSearchChange("");
  };

  const handleInputFocus = () => {
    if (searchQuery.trim()) {
      setIsOpen(true);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const getFileTypeColor = (fileType: string) => {
    switch (fileType) {
      case ".pdf":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
      case ".doc":
      case ".docx":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
      case ".txt":
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
      default:
        return "bg-neutral-100 text-neutral-800 dark:bg-neutral-900 dark:text-neutral-200";
    }
  };

  return (
    <div className="relative flex-1 max-w-2xl mx-8">
      <div className="relative">
        <div className="relative flex items-center">
          <Search className="absolute left-3 h-4 w-4 text-neutral-500" />
          <Input
            ref={inputRef}
            placeholder={isAIMode ? "Ask AI about your documents..." : "Search documents..."}
            value={searchQuery}
            onChange={(e) => handleInputChange(e.target.value)}
            onFocus={handleInputFocus}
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

        {/* Search Suggestions Dropdown */}
        {isOpen && (
          <div
            ref={dropdownRef}
            className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-lg shadow-lg z-50 max-h-96 overflow-y-auto"
          >
            {isLoading ? (
              <div className="p-4 text-center text-neutral-500">
                <Search className="h-6 w-6 mx-auto mb-2 animate-spin" />
                <p>Searching documents...</p>
              </div>
            ) : suggestions.length === 0 ? (
              <div className="p-4 text-center text-neutral-500">
                <FileText className="h-6 w-6 mx-auto mb-2" />
                <p>No documents found</p>
                <p className="text-sm">Try adjusting your search terms</p>
              </div>
            ) : (
              <div className="p-2">
                <div className="text-xs font-medium text-neutral-500 uppercase tracking-wider mb-2 px-2">
                  Found {suggestions.length} document{suggestions.length !== 1 ? 's' : ''}
                </div>
                {suggestions.map((document) => (
                  <button
                    key={document.id}
                    onClick={() => handleDocumentClick(document)}
                    className="w-full text-left p-3 hover:bg-neutral-50 dark:hover:bg-neutral-700 rounded-lg transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2 mb-1">
                          <FileText className="h-4 w-4 text-neutral-400 flex-shrink-0" />
                          <p className="font-medium text-neutral-900 dark:text-neutral-100 truncate">
                            {document.title}
                          </p>
                        </div>
                        {document.description && (
                          <p className="text-sm text-neutral-500 mb-2 line-clamp-2">
                            {document.description}
                          </p>
                        )}
                        <div className="flex items-center space-x-3 text-xs text-neutral-400">
                          <span className="flex items-center">
                            <Clock className="h-3 w-3 mr-1" />
                            {new Date(document.uploadDate).toLocaleDateString()}
                          </span>
                          <span>{formatFileSize(document.fileSize)}</span>
                          <Badge size="sm" className={getFileTypeColor(document.fileType)}>
                            {document.fileType.replace(".", "").toUpperCase()}
                          </Badge>
                        </div>
                      </div>
                      <Badge variant="outline" className="ml-2 flex-shrink-0">
                        {document.category}
                      </Badge>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}