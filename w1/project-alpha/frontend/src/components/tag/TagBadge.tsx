import { X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { Tag } from '@/types/ticket';
import { cn } from '@/lib/utils';

interface TagBadgeProps {
  tag: Tag;
  onRemove?: (tagId: number) => void;
  onClick?: (tagId: number) => void;
  removable?: boolean;
  className?: string;
}

export function TagBadge({
  tag,
  onRemove,
  onClick,
  removable = false,
  className,
}: TagBadgeProps) {
  const handleClick = () => {
    if (onClick) {
      onClick(tag.id);
    }
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onRemove) {
      onRemove(tag.id);
    }
  };

  // Determine if the text should be light or dark based on background color
  const getTextColor = (hexColor: string) => {
    // Remove # if present
    const hex = hexColor.replace('#', '');

    // Convert to RGB
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);

    // Calculate luminance
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

    // Return light or dark text based on luminance
    return luminance > 0.5 ? '#000000' : '#FFFFFF';
  };

  const textColor = getTextColor(tag.color);

  return (
    <Badge
      className={cn(
        'inline-flex items-center gap-1 border-transparent text-xs font-semibold transition-all',
        onClick && 'cursor-pointer hover:opacity-80',
        className
      )}
      style={{
        backgroundColor: tag.color,
        color: textColor,
      }}
      onClick={handleClick}
    >
      <span>{tag.name}</span>
      {removable && onRemove && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={handleRemove}
          className="h-3 w-3 p-0 hover:bg-transparent"
          style={{ color: textColor }}
        >
          <X className="h-3 w-3" />
        </Button>
      )}
    </Badge>
  );
}
