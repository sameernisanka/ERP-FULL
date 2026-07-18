export type PaginationParams = {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
};

export type PaginatedResult<T> = {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type ApiResponse<T = unknown> = {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
};

export type SelectOption = {
  label: string;
  value: string;
};

export type DashboardStats = {
  totalContacts: number;
  totalLeads: number;
  totalDeals: number;
  totalDealsValue: number;
  wonDealsValue: number;
  leadsByStatus: Record<string, number>;
  dealsByStage: Record<string, number>;
  recentActivities: ActivitySummary[];
};

export type ActivitySummary = {
  id: string;
  type: string;
  subject: string;
  dueDate: string | null;
  completed: boolean;
  contactName?: string;
  dealTitle?: string;
};
