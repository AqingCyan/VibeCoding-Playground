import { apiClient } from './client';
import type { Ticket, TicketFormData, TicketListResponse, TicketFilters } from '@/types/ticket';

export async function fetchTickets(filters?: TicketFilters): Promise<TicketListResponse> {
  const params = new URLSearchParams();

  if (filters?.status && filters.status !== 'all') {
    params.append('status', filters.status);
  }

  if (filters?.tags) {
    params.append('tags', filters.tags);
  }

  if (filters?.tag_filter_mode) {
    params.append('tag_filter_mode', filters.tag_filter_mode);
  }

  if (filters?.search) {
    params.append('search', filters.search);
  }

  if (filters?.sort_by) {
    params.append('sort_by', filters.sort_by);
  }

  if (filters?.sort_order) {
    params.append('sort_order', filters.sort_order);
  }

  const { data } = await apiClient.get<TicketListResponse>(`/tickets?${params.toString()}`);
  return data;
}

export async function fetchTicketById(id: number): Promise<Ticket> {
  const { data } = await apiClient.get<Ticket>(`/tickets/${id}`);
  return data;
}

export async function createTicket(ticketData: TicketFormData): Promise<Ticket> {
  const { data } = await apiClient.post<Ticket>('/tickets', ticketData);
  return data;
}

export async function updateTicket(id: number, ticketData: Partial<TicketFormData> & { status?: 'pending' | 'completed' }): Promise<Ticket> {
  const { data } = await apiClient.put<Ticket>(`/tickets/${id}`, ticketData);
  return data;
}

export async function deleteTicket(id: number): Promise<void> {
  await apiClient.delete(`/tickets/${id}`);
}

export async function toggleTicketStatus(id: number): Promise<{ id: number; status: string }> {
  const { data } = await apiClient.patch<{ id: number; status: string }>(`/tickets/${id}/toggle-status`);
  return data;
}
