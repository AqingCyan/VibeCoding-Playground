import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createTicket } from '@/api/tickets';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { TicketForm, type TicketFormValues } from './TicketForm';

interface CreateTicketDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateTicketDialog({ open, onOpenChange }: CreateTicketDialogProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createTicketMutation = useMutation({
    mutationFn: createTicket,
    onSuccess: () => {
      toast({
        title: 'Success',
        description: 'Ticket created successfully',
      });
      queryClient.invalidateQueries({ queryKey: ['tickets'] });
      onOpenChange(false);
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to create ticket',
        variant: 'destructive',
      });
    },
  });

  const handleSubmit = (data: TicketFormValues) => {
    createTicketMutation.mutate({
      title: data.title,
      description: data.description || '',
      tag_ids: data.tag_ids || [],
    });
  };

  const handleCancel = () => {
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Create New Ticket</DialogTitle>
          <DialogDescription>
            Fill in the details below to create a new ticket.
          </DialogDescription>
        </DialogHeader>
        <TicketForm
          mode="create"
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          isSubmitting={createTicketMutation.isPending}
        />
      </DialogContent>
    </Dialog>
  );
}
