import type { Tag } from '@/types/ticket';
import { TagBadge } from './TagBadge';
import { cn } from '@/lib/utils';

interface TagListProps {
  tags: Tag[];
  selectedTagIds: number[];
  onTagClick: (tagId: number | null) => void;
  className?: string;
}

export function TagList({
  tags,
  selectedTagIds,
  onTagClick,
  className,
}: TagListProps) {
  const isAllSelected = selectedTagIds.length === 0;

  return (
    <div className={cn('space-y-2', className)}>
      {/* All Tickets option */}
      <button
        onClick={() => onTagClick(null)}
        className={cn(
          'w-full flex items-center justify-between px-3 py-2 rounded-md text-sm font-medium transition-colors',
          'hover:bg-accent hover:text-accent-foreground',
          isAllSelected && 'bg-accent text-accent-foreground'
        )}
      >
        <span>All Tickets</span>
        {isAllSelected && (
          <span className="text-xs text-muted-foreground">
            {tags.reduce((sum, tag) => sum + (tag.ticket_count || 0), 0)}
          </span>
        )}
      </button>

      {/* Tag list */}
      <div className="space-y-1">
        {tags.map((tag) => {
          const isSelected = selectedTagIds.includes(tag.id);

          return (
            <button
              key={tag.id}
              onClick={() => onTagClick(tag.id)}
              className={cn(
                'w-full flex items-center justify-between px-3 py-2 rounded-md transition-colors',
                'hover:bg-accent hover:text-accent-foreground',
                isSelected && 'bg-accent/50'
              )}
            >
              <div className="flex items-center gap-2">
                <TagBadge tag={tag} />
              </div>
              {tag.ticket_count !== undefined && (
                <span className="text-xs text-muted-foreground">
                  {tag.ticket_count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {tags.length === 0 && (
        <p className="text-sm text-muted-foreground text-center py-4">
          No tags available
        </p>
      )}
    </div>
  );
}
