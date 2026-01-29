import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Plus, Edit, Trash2, Tag as TagIcon } from 'lucide-react';
import { fetchTags, deleteTag } from '@/api/tags';
import { Button } from '@/components/ui/button';
import { CreateTagDialog } from '@/components/tag/CreateTagDialog';
import { EditTagDialog } from '@/components/tag/EditTagDialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import type { Tag } from '@/types/ticket';
import type { AxiosError } from 'axios';

export function TagManagementPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingTag, setEditingTag] = useState<Tag | null>(null);
  const [deletingTag, setDeletingTag] = useState<Tag | null>(null);

  // Fetch tags
  const { data, isLoading, isError } = useQuery({
    queryKey: ['tags'],
    queryFn: fetchTags,
  });

  // Delete tag mutation
  const deleteMutation = useMutation({
    mutationFn: deleteTag,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tags'] });
      queryClient.invalidateQueries({ queryKey: ['tickets'] });
      setDeletingTag(null);
      toast({
        title: 'Success',
        description: 'Tag deleted successfully',
      });
    },
    onError: (error: AxiosError<{ detail?: string }>) => {
      toast({
        title: 'Error',
        description: error.response?.data?.detail || 'Failed to delete tag',
        variant: 'destructive',
      });
    },
  });

  const handleDelete = () => {
    if (deletingTag) {
      deleteMutation.mutate(deletingTag.id);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading tags...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <p className="text-red-600 text-lg font-semibold">Failed to load tags</p>
              <p className="mt-2 text-gray-600">Please try again later</p>
              <Button onClick={() => navigate('/')} className="mt-4">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Home
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const tags = data || [];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto p-8">
        {/* Header */}
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={() => navigate('/')}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Button>

          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Tag Management</h1>
              <p className="text-gray-600 mt-2">
                Create and manage tags to organize your tickets
              </p>
            </div>
            <Button onClick={() => setShowCreateDialog(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Create New Tag
            </Button>
          </div>
        </div>

        {/* Tags Grid */}
        {tags.length === 0 ? (
          <div className="bg-white rounded-lg border-2 border-dashed border-gray-300 p-12">
            <div className="text-center">
              <TagIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                No tags yet
              </h3>
              <p className="text-gray-600 mb-6">
                Get started by creating your first tag to organize tickets
              </p>
              <Button onClick={() => setShowCreateDialog(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Tag
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {tags.map((tag) => (
              <div
                key={tag.id}
                className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3 flex-1">
                    <div
                      className="w-10 h-10 rounded-lg border-2"
                      style={{ backgroundColor: tag.color }}
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 truncate">
                        {tag.name}
                      </h3>
                      <p className="text-sm text-gray-500 font-mono">{tag.color}</p>
                    </div>
                  </div>
                </div>

                <div className="mb-4 pb-4 border-b border-gray-200">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-bold text-gray-900">
                      {tag.ticket_count || 0}
                    </span>
                    <span className="text-sm text-gray-600">
                      {tag.ticket_count === 1 ? 'ticket' : 'tickets'}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setEditingTag(tag)}
                    className="flex-1"
                  >
                    <Edit className="w-4 h-4 mr-2" />
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setDeletingTag(tag)}
                    className="flex-1 text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Tag Dialog */}
      <CreateTagDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
      />

      {/* Edit Tag Dialog */}
      {editingTag && (
        <EditTagDialog
          open={!!editingTag}
          onOpenChange={(open) => !open && setEditingTag(null)}
          tag={editingTag}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={!!deletingTag}
        onOpenChange={(open) => !open && setDeletingTag(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Tag</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete the tag "{deletingTag?.name}"?
              {deletingTag && deletingTag.ticket_count && deletingTag.ticket_count > 0 && (
                <span className="block mt-2 text-amber-600 font-semibold">
                  Warning: This tag is currently used by {deletingTag.ticket_count}{' '}
                  {deletingTag.ticket_count === 1 ? 'ticket' : 'tickets'}. It will be removed from all tickets.
                </span>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeletingTag(null)}
              disabled={deleteMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? 'Deleting...' : 'Delete Tag'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
