import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2, Calendar } from 'lucide-react';
import type { Ticket } from '@/types/ticket';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { TagBadge } from '@/components/tag/TagBadge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

interface TicketCardProps {
  ticket: Ticket;
  onToggleStatus: (id: number) => void;
  onDelete: (id: number) => void;
}

export function TicketCard({ ticket, onToggleStatus, onDelete }: TicketCardProps) {
  const navigate = useNavigate();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;

    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
    });
  };

  const handleCardClick = () => {
    navigate(`/tickets/${ticket.id}`);
  };

  const handleCheckboxChange = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleStatus(ticket.id);
  };

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowDeleteDialog(true);
  };

  const handleConfirmDelete = () => {
    onDelete(ticket.id);
    setShowDeleteDialog(false);
  };

  const truncateDescription = (text: string, maxLength: number = 150) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength).trim() + '...';
  };

  return (
    <>
      <div
        className="group relative rounded-lg border bg-card p-4 shadow-sm transition-all hover:shadow-md hover:border-primary/50 cursor-pointer"
        onClick={handleCardClick}
      >
        <div className="flex items-start gap-3">
          <div onClick={handleCheckboxChange} className="pt-1">
            <Checkbox
              checked={ticket.status === 'completed'}
              className="h-5 w-5"
            />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-2">
              <h3
                className={cn(
                  'text-lg font-semibold',
                  ticket.status === 'completed' && 'line-through text-muted-foreground'
                )}
              >
                {ticket.title}
              </h3>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={handleDeleteClick}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>

            <p className="text-sm text-muted-foreground mb-3">
              {truncateDescription(ticket.description)}
            </p>

            {ticket.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-3">
                {ticket.tags.map((tag) => (
                  <TagBadge key={tag.id} tag={tag} />
                ))}
              </div>
            )}

            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <div className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                <span>Created {formatDate(ticket.created_at)}</span>
              </div>
              {ticket.updated_at !== ticket.created_at && (
                <div className="flex items-center gap-1">
                  <span>Updated {formatDate(ticket.updated_at)}</span>
                </div>
              )}
            </div>

            <div className="mt-2">
              <Badge variant={ticket.status === 'completed' ? 'default' : 'secondary'}>
                {ticket.status}
              </Badge>
            </div>
          </div>
        </div>
      </div>

      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent onClick={(e) => e.stopPropagation()}>
          <DialogHeader>
            <DialogTitle>Delete Ticket</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{ticket.title}"? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowDeleteDialog(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleConfirmDelete}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
