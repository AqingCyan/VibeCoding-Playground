import { Search, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface HeaderProps {
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  onCreateTicket?: () => void;
}

export function Header({ searchQuery = "", onSearchChange, onCreateTicket }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center gap-4 px-4 md:px-6">
        {/* Logo/Title */}
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-bold tracking-tight md:text-2xl">
            Project Alpha
          </h1>
        </div>

        {/* Search Bar */}
        <div className="flex flex-1 items-center gap-2 md:ml-8">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search tickets..."
              className="pl-10"
              value={searchQuery}
              onChange={(e) => onSearchChange?.(e.target.value)}
            />
          </div>
        </div>

        {/* Create Ticket Button */}
        <div className="flex items-center gap-2">
          <Button onClick={onCreateTicket} className="gap-2">
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Create Ticket</span>
            <span className="sm:hidden">New</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
