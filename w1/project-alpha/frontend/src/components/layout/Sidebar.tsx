import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X, Tags } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TagList } from "@/components/tag/TagList";
import type { Tag } from "@/types/ticket";

interface SidebarProps {
  selectedTagIds?: number[];
  onTagSelect?: (tagId: number | null) => void;
  tags?: Tag[];
}

export function Sidebar({ selectedTagIds = [], onTagSelect, tags = [] }: SidebarProps) {
  const [isOpen, setIsOpen] = useState(false);

  const toggleSidebar = () => setIsOpen(!isOpen);

  return (
    <>
      {/* Mobile Toggle Button */}
      <Button
        variant="ghost"
        size="icon"
        className="fixed left-4 top-20 z-40 md:hidden"
        onClick={toggleSidebar}
      >
        {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </Button>

      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-background/80 backdrop-blur-sm md:hidden"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed left-0 top-16 z-40 h-[calc(100vh-4rem)] w-64 border-r bg-background
          transition-transform duration-300 ease-in-out
          md:sticky md:translate-x-0
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        <div className="flex h-full flex-col gap-4 p-4">
          {/* Sidebar Header */}
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Filters</h2>
          </div>

          {/* Tag Management Link */}
          <div className="border-b pb-4">
            <Link to="/tags">
              <Button variant="outline" className="w-full justify-start gap-2">
                <Tags className="h-4 w-4" />
                Manage Tags
              </Button>
            </Link>
          </div>

          {/* Tag List Section */}
          <div className="flex-1 overflow-y-auto">
            <h3 className="mb-3 text-sm font-medium text-muted-foreground">
              Filter by Tags
            </h3>
            <TagList
              tags={tags}
              selectedTagIds={selectedTagIds}
              onTagClick={onTagSelect || (() => {})}
            />
          </div>
        </div>
      </aside>
    </>
  );
}
