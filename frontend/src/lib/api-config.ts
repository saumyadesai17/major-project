/**
 * API Configuration
 * Central configuration for backend API endpoints
 */

export const API_CONFIG = {
  // FastAPI backend base URL
  BACKEND_URL: process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000',
  
  // API version prefix
  API_PREFIX: '/api/v1',
  
  // Endpoints
  endpoints: {
    // SQL
    executeQuery: '/sql/execute',
    testConnection: '/sql/test-connection',
    
    // Optimizer
    optimize: '/optimizer/optimize',
    executeOptimized: '/optimizer/execute-optimized',
    
    // Schema
    getTables: '/schema/tables',
    getTableInfo: (tableName: string) => `/schema/tables/${tableName}`,
    getSchemaOverview: '/schema/',
    
    // Chat
    sendMessage: '/chat/message',
    getSuggestions: '/chat/suggestions',
  }
};

/**
 * Build full API URL
 */
export function buildApiUrl(endpoint: string): string {
  return `${API_CONFIG.BACKEND_URL}${API_CONFIG.API_PREFIX}${endpoint}`;
}
