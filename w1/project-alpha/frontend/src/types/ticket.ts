export interface Tag {
  id: number;
  name: string;
  color: string;
  ticket_count?: number;
  created_at: string;
}

export interface Ticket {
  id: number;
  title: string;
  description: string;
  status: 'pending' | 'completed';
  tags: Tag[];
  created_at: string;
  updated_at: string;
}

export interface TicketFormData {
  title: string;
  description: string;
  tag_ids: number[];
}

export interface TagFormData {
  name: string;
  color: string;
}

export interface TicketListResponse {
  tickets: Ticket[];
  total: number;
}

export interface TicketFilters {
  status?: 'pending' | 'completed' | 'all';
  tags?: string;
  tag_filter_mode?: 'or' | 'and';
  search?: string;
  sort_by?: 'created_at' | 'updated_at' | 'title';
  sort_order?: 'asc' | 'desc';
}
