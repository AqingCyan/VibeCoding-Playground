import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Edit, Trash2, Check, X } from 'lucide-react';
import { fetchTicketById, updateTicket, deleteTicket, toggleTicketStatus } from '@/api/tickets';
import { TicketForm } from '@/components/ticket/TicketForm';
import { TagBadge } from '@/components/tag/TagBadge';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import type { TicketFormValues } from '@/components/ticket/TicketForm';

export function TicketDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [isEditMode, setIsEditMode] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  // Fetch ticket details
  const {
    data: ticket,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ['ticket', id],
    queryFn: () => fetchTicketById(Number(id)),
    enabled: !!id,
  });

  // Update ticket mutation
  const updateMutation = useMutation({
    mutationFn: (data: TicketFormValues) => updateTicket(Number(id), data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ticket', id] });
      queryClient.invalidateQueries({ queryKey: ['tickets'] });
      setIsEditMode(false);
      toast({
        title: 'Success',
        description: 'Ticket updated successfully',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to update ticket',
        variant: 'destructive',
      });
    },
  });

  // Delete ticket mutation
  const deleteMutation = useMutation({
    mutationFn: () => deleteTicket(Number(id)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tickets'] });
      toast({
        title: 'Success',
        description: 'Ticket deleted successfully',
      });
      navigate('/');
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to delete ticket',
        variant: 'destructive',
      });
    },
  });

  // Toggle status mutation
  const toggleStatusMutation = useMutation({
    mutationFn: () => toggleTicketStatus(Number(id)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ticket', id] });
      queryClient.invalidateQueries({ queryKey: ['tickets'] });
      toast({
        title: 'Success',
        description: 'Ticket status updated successfully',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to update ticket status',
        variant: 'destructive',
      });
    },
  });

  const handleSubmit = (data: TicketFormValues) => {
    updateMutation.mutate(data);
  };

  const handleDelete = () => {
    deleteMutation.mutate();
  };

  const handleToggleStatus = () => {
    toggleStatusMutation.mutate();
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="animate-pulse space-y-6">
          <div className="h-8 w-24 bg-gray-200 rounded" />
          <div className="bg-white rounded-lg shadow-sm border p-8 space-y-6">
            <div className="h-10 bg-gray-200 rounded w-3/4" />
            <div className="h-4 bg-gray-200 rounded w-1/4" />
            <div className="space-y-2">
              <div className="h-4 bg-gray-200 rounded" />
              <div className="h-4 bg-gray-200 rounded" />
              <div className="h-4 bg-gray-200 rounded w-5/6" />
            </div>
            <div className="flex gap-2">
              <div className="h-6 w-16 bg-gray-200 rounded-full" />
              <div className="h-6 w-16 bg-gray-200 rounded-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Error state (404 or other errors)
  if (isError || !ticket) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Button
          variant="ghost"
          onClick={() => navigate('/')}
          className="mb-6"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Tickets
        </Button>
        <div className="bg-white rounded-lg shadow-sm border p-12 text-center">
          <div className="max-w-md mx-auto space-y-4">
            <div className="text-6xl font-bold text-gray-300">404</div>
            <h1 className="text-2xl font-bold text-gray-900">Ticket Not Found</h1>
            <p className="text-gray-600">
              {error instanceof Error ? error.message : 'The ticket you are looking for does not exist or has been deleted.'}
            </p>
            <Button onClick={() => navigate('/')} className="mt-4">
              Go to Home
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Edit mode
  if (isEditMode) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Edit Ticket</h1>
          <Button
            variant="ghost"
            onClick={() => setIsEditMode(false)}
            disabled={updateMutation.isPending}
          >
            <X className="h-4 w-4 mr-2" />
            Cancel
          </Button>
        </div>
        <div className="bg-white rounded-lg shadow-sm border p-8">
          <TicketForm
            mode="edit"
            initialData={ticket}
            onSubmit={handleSubmit}
            onCancel={() => setIsEditMode(false)}
            isSubmitting={updateMutation.isPending}
          />
        </div>
      </div>
    );
  }

  // View mode
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Back button */}
      <Button
        variant="ghost"
        onClick={() => navigate('/')}
        className="mb-6"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Tickets
      </Button>

      {/* Ticket details card */}
      <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
        {/* Header with actions */}
        <div className="p-6 sm:p-8 border-b bg-gray-50">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div className="flex-1 min-w-0">
              <h1 className="text-3xl font-bold text-gray-900 mb-3 break-words">
                {ticket.title}
              </h1>
              <div className="flex flex-wrap items-center gap-3">
                <Badge
                  variant={ticket.status === 'completed' ? 'default' : 'secondary'}
                  className={
                    ticket.status === 'completed'
                      ? 'bg-green-100 text-green-800 hover:bg-green-100'
                      : 'bg-yellow-100 text-yellow-800 hover:bg-yellow-100'
                  }
                >
                  {ticket.status === 'completed' ? (
                    <>
                      <Check className="h-3 w-3 mr-1" />
                      Completed
                    </>
                  ) : (
                    'Pending'
                  )}
                </Badge>
                {ticket.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {ticket.tags.map((tag) => (
                      <TagBadge key={tag.id} tag={tag} />
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div className="flex flex-wrap gap-2 sm:flex-nowrap">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsEditMode(true)}
              >
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowDeleteDialog(true)}
                className="text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </Button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 sm:p-8 space-y-6">
          {/* Description */}
          {ticket.description && (
            <div>
              <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wider mb-3">
                Description
              </h2>
              <p className="text-gray-900 whitespace-pre-wrap leading-relaxed">
                {ticket.description}
              </p>
            </div>
          )}

          {/* Metadata */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t">
            <div>
              <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wider mb-2">
                Created At
              </h3>
              <p className="text-gray-900">{formatDate(ticket.created_at)}</p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wider mb-2">
                Updated At
              </h3>
              <p className="text-gray-900">{formatDate(ticket.updated_at)}</p>
            </div>
          </div>

          {/* Toggle status button */}
          <div className="pt-6 border-t">
            <Button
              onClick={handleToggleStatus}
              disabled={toggleStatusMutation.isPending}
              className="w-full sm:w-auto"
              variant={ticket.status === 'completed' ? 'outline' : 'default'}
            >
              {toggleStatusMutation.isPending ? (
                'Updating...'
              ) : ticket.status === 'completed' ? (
                <>
                  <X className="h-4 w-4 mr-2" />
                  Mark as Pending
                </>
              ) : (
                <>
                  <Check className="h-4 w-4 mr-2" />
                  Mark as Completed
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Delete confirmation dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Ticket</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this ticket? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowDeleteDialog(false)}
              disabled={deleteMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
