import { apiClient } from './client';
import type { Tag, TagFormData } from '@/types/ticket';

export async function fetchTags(): Promise<Tag[]> {
  const { data } = await apiClient.get<Tag[]>('/tags');
  return data;
}

export async function createTag(tagData: TagFormData): Promise<Tag> {
  const { data } = await apiClient.post<Tag>('/tags', tagData);
  return data;
}

export async function updateTag(id: number, tagData: TagFormData): Promise<Tag> {
  const { data } = await apiClient.put<Tag>(`/tags/${id}`, tagData);
  return data;
}

export async function deleteTag(id: number): Promise<void> {
  await apiClient.delete(`/tags/${id}`);
}
