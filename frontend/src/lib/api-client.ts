/**
 * API Client
 * Centralized API client for making requests to the FastAPI backend
 */

import { buildApiUrl } from './api-config';

// Types
export interface OptimizeRequest {
  task_description: string;
  sql_query: string;
}

export interface OptimizationResult {
  success: boolean;
  original_query: string;
  optimized_query: string | null;
  analysis: string | null;
  suggestions: string[];
  error: string | null;
}

export interface ExecuteRequest {
  sql_query: string;
}

export interface ExecutionResult {
  success: boolean;
  columns: string[];
  rows: Record<string, unknown>[];
  row_count: number;
  execution_time_ms: number | null;
  error: string | null;
}

export interface TableInfo {
  table_name: string;
  columns: Array<{
    column_name: string;
    data_type: string;
    is_nullable: string;
    column_default: string | null;
  }>;
  indexes: Array<{
    indexname: string;
    indexdef: string;
  }>;
}

export interface SchemaResponse {
  tables: string[];
  details: Record<string, TableInfo> | null;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp?: string;
}

export interface ChatRequest {
  message: string;
  context?: string;
  history?: ChatMessage[];
}

export interface ChatResponse {
  success: boolean;
  message: string;
  suggestions: string[];
  code: string | null;
  error: string | null;
}

// API Error class
export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

// Generic fetch wrapper with error handling
async function apiFetch<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = buildApiUrl(endpoint);
  
  const defaultHeaders: HeadersInit = {
    'Content-Type': 'application/json',
  };

  const response = await fetch(url, {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new ApiError(
      response.status,
      errorData.detail || `API Error: ${response.statusText}`
    );
  }

  return response.json();
}

// API Client object with all methods
export const apiClient = {
  // SQL Operations
  sql: {
    execute: (query: string): Promise<ExecutionResult> =>
      apiFetch<ExecutionResult>('/sql/execute', {
        method: 'POST',
        body: JSON.stringify({ sql_query: query }),
      }),

    testConnection: (): Promise<{ connected: boolean; database_url: string | null }> =>
      apiFetch('/sql/test-connection'),
  },

  // Optimizer Operations
  optimizer: {
    optimize: (request: OptimizeRequest): Promise<OptimizationResult> =>
      apiFetch<OptimizationResult>('/optimizer/optimize', {
        method: 'POST',
        body: JSON.stringify(request),
      }),

    executeOptimized: (request: OptimizeRequest): Promise<{
      optimization: OptimizationResult;
      execution_result: string;
    }> =>
      apiFetch('/optimizer/execute-optimized', {
        method: 'POST',
        body: JSON.stringify(request),
      }),
  },

  // Schema Operations
  schema: {
    getTables: (includeDetails = false): Promise<SchemaResponse> =>
      apiFetch<SchemaResponse>(`/schema/tables?include_details=${includeDetails}`),

    getTableInfo: (tableName: string): Promise<TableInfo> =>
      apiFetch<TableInfo>(`/schema/tables/${tableName}`),

    getOverview: (): Promise<{
      table_count: number;
      tables: string[];
      details: Record<string, {
        column_count: number;
        index_count: number;
        columns: TableInfo['columns'];
        indexes: TableInfo['indexes'];
      }>;
    }> => apiFetch('/schema/'),
  },

  // Chat Operations
  chat: {
    sendMessage: (request: ChatRequest): Promise<ChatResponse> =>
      apiFetch<ChatResponse>('/chat/message', {
        method: 'POST',
        body: JSON.stringify(request),
      }),

    getSuggestions: (): Promise<{ suggestions: string[] }> =>
      apiFetch('/chat/suggestions'),
  },

  // Health Check
  health: {
    check: (): Promise<{ status: string; database: string; ai_service: string }> =>
      apiFetch('/health'.replace('/api/v1', '')),
  },
};

export default apiClient;
