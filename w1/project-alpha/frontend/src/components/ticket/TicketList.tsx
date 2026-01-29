import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchTickets, toggleTicketStatus, deleteTicket } from '@/api/tickets';
import type { TicketFilters } from '@/types/ticket';
import { TicketCard } from './TicketCard';
import { Loader2 } from 'lucide-react';

interface TicketListProps {
  filters: TicketFilters;
}

export function TicketList({ filters }: TicketListProps) {
  const queryClient = useQueryClient();

  const {
    data,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ['tickets', filters],
    queryFn: () => fetchTickets(filters),
  });

  const toggleStatusMutation = useMutation({
    mutationFn: toggleTicketStatus,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tickets'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteTicket,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tickets'] });
    },
  });

  const handleToggleStatus = (id: number) => {
    toggleStatusMutation.mutate(id);
  };

  const handleDelete = (id: number) => {
    deleteMutation.mutate(id);
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="rounded-lg border bg-card p-4 shadow-sm animate-pulse"
          >
            <div className="flex items-start gap-3">
              <div className="h-5 w-5 bg-muted rounded" />
              <div className="flex-1 space-y-3">
                <div className="h-6 bg-muted rounded w-3/4" />
                <div className="h-4 bg-muted rounded w-full" />
                <div className="h-4 bg-muted rounded w-5/6" />
                <div className="flex gap-2">
                  <div className="h-5 bg-muted rounded w-16" />
                  <div className="h-5 bg-muted rounded w-16" />
                </div>
                <div className="h-4 bg-muted rounded w-1/3" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="text-center py-12">
        <p className="text-destructive">
          Error loading tickets: {error instanceof Error ? error.message : 'Unknown error'}
        </p>
      </div>
    );
  }

  if (!data || data.tickets.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground text-lg">No tickets found</p>
        <p className="text-muted-foreground text-sm mt-2">
          Try adjusting your filters or create a new ticket
        </p>
      </div>
    );
  }

  return (
    <div className="relative">
      {(toggleStatusMutation.isPending || deleteMutation.isPending) && (
        <div className="absolute inset-0 bg-background/50 flex items-center justify-center z-10 rounded-lg">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {data.tickets.map((ticket) => (
          <TicketCard
            key={ticket.id}
            ticket={ticket}
            onToggleStatus={handleToggleStatus}
            onDelete={handleDelete}
          />
        ))}
      </div>
    </div>
  );
}
