import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { TagForm, type TagFormValues } from './TagForm';
import { updateTag } from '@/api/tags';
import { useToast } from '@/hooks/use-toast';
import type { Tag } from '@/types/ticket';
import type { AxiosError } from 'axios';

interface EditTagDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tag: Tag;
}

export function EditTagDialog({ open, onOpenChange, tag }: EditTagDialogProps) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const updateMutation = useMutation({
    mutationFn: (data: TagFormValues) => updateTag(tag.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tags'] });
      onOpenChange(false);
      toast({
        title: 'Success',
        description: 'Tag updated successfully',
      });
    },
    onError: (error: AxiosError<{ detail?: string }>) => {
      toast({
        title: 'Error',
        description: error.response?.data?.detail || 'Failed to update tag',
        variant: 'destructive',
      });
    },
  });

  const handleSubmit = (data: TagFormValues) => {
    updateMutation.mutate(data);
  };

  const handleCancel = () => {
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Edit Tag</DialogTitle>
          <DialogDescription>
            Update the tag name or color. This will affect all tickets using this tag.
          </DialogDescription>
        </DialogHeader>
        <TagForm
          mode="edit"
          initialData={tag}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          isSubmitting={updateMutation.isPending}
        />
      </DialogContent>
    </Dialog>
  );
}
