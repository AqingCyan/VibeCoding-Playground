import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { TagForm, type TagFormValues } from './TagForm';
import { createTag } from '@/api/tags';
import { useToast } from '@/hooks/use-toast';
import type { AxiosError } from 'axios';

interface CreateTagDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateTagDialog({ open, onOpenChange }: CreateTagDialogProps) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const createMutation = useMutation({
    mutationFn: createTag,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tags'] });
      onOpenChange(false);
      toast({
        title: 'Success',
        description: 'Tag created successfully',
      });
    },
    onError: (error: AxiosError<{ detail?: string }>) => {
      toast({
        title: 'Error',
        description: error.response?.data?.detail || 'Failed to create tag',
        variant: 'destructive',
      });
    },
  });

  const handleSubmit = (data: TagFormValues) => {
    createMutation.mutate(data);
  };

  const handleCancel = () => {
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Create New Tag</DialogTitle>
          <DialogDescription>
            Add a new tag to organize your tickets. Choose a name and color that represents the category.
          </DialogDescription>
        </DialogHeader>
        <TagForm
          mode="create"
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          isSubmitting={createMutation.isPending}
        />
      </DialogContent>
    </Dialog>
  );
}
