import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { MainLayout } from '@/components/layout';
import { TicketList } from '@/components/ticket';
import { CreateTicketDialog } from '@/components/ticket/CreateTicketDialog';
import { useTicketFilters } from '@/hooks/useTicketFilters';
import { fetchTags } from '@/api/tags';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export function HomePage() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const { filters, selectedTagIds, setStatus, setSearch, toggleTag } = useTicketFilters();

  // Fetch tags for the sidebar
  const { data: tags = [] } = useQuery({
    queryKey: ['tags'],
    queryFn: fetchTags,
  });

  return (
    <>
      <MainLayout
        searchQuery={filters.search || ''}
        onSearchChange={setSearch}
        onCreateTicket={() => setIsCreateDialogOpen(true)}
        selectedTagIds={selectedTagIds}
        onTagSelect={toggleTag}
        tags={tags}
      >
        {/* Status Filter */}
        <div className="mb-6">
          <div className="flex flex-wrap gap-2">
            <Button
              variant={filters.status === 'all' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setStatus('all')}
            >
              All Tickets
            </Button>
            <Button
              variant={filters.status === 'pending' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setStatus('pending')}
            >
              Pending
              {filters.status === 'pending' && (
                <Badge variant="secondary" className="ml-2">
                  Active
                </Badge>
              )}
            </Button>
            <Button
              variant={filters.status === 'completed' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setStatus('completed')}
            >
              Completed
              {filters.status === 'completed' && (
                <Badge variant="secondary" className="ml-2">
                  Active
                </Badge>
              )}
            </Button>
          </div>
        </div>

        {/* Ticket List */}
        <TicketList filters={filters} />
      </MainLayout>

      {/* Create Ticket Dialog */}
      <CreateTicketDialog
        open={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
      />
    </>
  );
}

export default HomePage;
