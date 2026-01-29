import { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { TicketFilters } from '@/types/ticket';

export function useTicketFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  // Parse filters from URL
  const filters: TicketFilters = {
    status: (searchParams.get('status') as 'pending' | 'completed' | 'all') || 'all',
    tags: searchParams.get('tags') || undefined,
    tag_filter_mode: (searchParams.get('tag_filter_mode') as 'or' | 'and') || 'or',
    search: searchParams.get('search') || undefined,
    sort_by: (searchParams.get('sort_by') as 'created_at' | 'updated_at' | 'title') || 'created_at',
    sort_order: (searchParams.get('sort_order') as 'asc' | 'desc') || 'desc',
  };

  // Update filters and sync with URL
  const updateFilters = useCallback(
    (newFilters: Partial<TicketFilters>) => {
      const params = new URLSearchParams(searchParams);

      Object.entries(newFilters).forEach(([key, value]) => {
        if (value === undefined || value === '' || value === 'all') {
          params.delete(key);
        } else {
          params.set(key, String(value));
        }
      });

      setSearchParams(params);
    },
    [searchParams, setSearchParams]
  );

  // Update status filter
  const setStatus = useCallback(
    (status: 'pending' | 'completed' | 'all') => {
      updateFilters({ status });
    },
    [updateFilters]
  );

  // Update search query
  const setSearch = useCallback(
    (search: string) => {
      updateFilters({ search: search || undefined });
    },
    [updateFilters]
  );

  // Update tag filter
  const setTagIds = useCallback(
    (tagIds: number[]) => {
      updateFilters({ tags: tagIds.length > 0 ? tagIds.join(',') : undefined });
    },
    [updateFilters]
  );

  // Toggle tag selection
  const toggleTag = useCallback(
    (tagId: number | null) => {
      if (tagId === null) {
        // "All Tickets" clicked - clear tag filter
        setTagIds([]);
        return;
      }

      const currentTags = filters.tags ? filters.tags.split(',').map(Number) : [];
      const index = currentTags.indexOf(tagId);

      if (index > -1) {
        // Tag already selected, remove it
        const newTags = currentTags.filter((id) => id !== tagId);
        setTagIds(newTags);
      } else {
        // Tag not selected, add it
        setTagIds([...currentTags, tagId]);
      }
    },
    [filters.tags, setTagIds]
  );

  // Get selected tag IDs
  const selectedTagIds = filters.tags ? filters.tags.split(',').map(Number) : [];

  // Update sort
  const setSort = useCallback(
    (sort_by: 'created_at' | 'updated_at' | 'title', sort_order: 'asc' | 'desc') => {
      updateFilters({ sort_by, sort_order });
    },
    [updateFilters]
  );

  // Clear all filters
  const clearFilters = useCallback(() => {
    setSearchParams(new URLSearchParams());
  }, [setSearchParams]);

  return {
    filters,
    selectedTagIds,
    setStatus,
    setSearch,
    setTagIds,
    toggleTag,
    setSort,
    updateFilters,
    clearFilters,
  };
}
