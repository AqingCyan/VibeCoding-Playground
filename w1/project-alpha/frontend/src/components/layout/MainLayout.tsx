import type { ReactNode } from "react";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";
import type { Tag } from "@/types/ticket";

interface MainLayoutProps {
  children: ReactNode;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  onCreateTicket?: () => void;
  selectedTagIds?: number[];
  onTagSelect?: (tagId: number | null) => void;
  tags?: Tag[];
}

export function MainLayout({
  children,
  searchQuery,
  onSearchChange,
  onCreateTicket,
  selectedTagIds,
  onTagSelect,
  tags,
}: MainLayoutProps) {
  return (
    <div className="relative min-h-screen bg-background">
      {/* Header */}
      <Header
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        onCreateTicket={onCreateTicket}
      />

      {/* Main Content Area with Sidebar */}
      <div className="flex">
        {/* Sidebar */}
        <Sidebar
          selectedTagIds={selectedTagIds}
          onTagSelect={onTagSelect}
          tags={tags}
        />

        {/* Main Content */}
        <main className="flex-1 p-4 md:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">
            {/* Content Grid - Responsive columns */}
            <div className="grid gap-4 sm:gap-6 lg:gap-8">
              {children}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
