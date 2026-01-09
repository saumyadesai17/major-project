"""
SQL-related Pydantic models
"""

from pydantic import BaseModel, Field
from typing import Optional, Any
from datetime import datetime


class QueryOptimizeRequest(BaseModel):
    """Request model for query optimization"""
    task_description: str = Field(..., description="Description of what the query should achieve")
    sql_query: str = Field(..., description="The SQL query to optimize")
    
    class Config:
        json_schema_extra = {
            "example": {
                "task_description": "Get the most sold product by quantity",
                "sql_query": "SELECT * FROM products p JOIN order_items oi ON p.id = oi.product_id"
            }
        }


class QueryExecuteRequest(BaseModel):
    """Request model for query execution"""
    sql_query: str = Field(..., description="The SQL query to execute")
    
    class Config:
        json_schema_extra = {
            "example": {
                "sql_query": "SELECT * FROM users LIMIT 10"
            }
        }


class OptimizationResult(BaseModel):
    """Response model for optimization results"""
    success: bool
    original_query: str
    optimized_query: Optional[str] = None
    analysis: Optional[str] = None
    suggestions: list[str] = []
    error: Optional[str] = None


class ExecutionResult(BaseModel):
    """Response model for query execution results"""
    success: bool
    columns: list[str] = []
    rows: list[dict[str, Any]] = []
    row_count: int = 0
    execution_time_ms: Optional[float] = None
    error: Optional[str] = None


class TableInfo(BaseModel):
    """Table information model"""
    table_name: str
    columns: list[dict[str, Any]]
    indexes: list[dict[str, Any]]


class SchemaResponse(BaseModel):
    """Response model for database schema"""
    tables: list[str]
    details: Optional[dict[str, TableInfo]] = None


class ChatMessage(BaseModel):
    """Chat message model for AI assistant"""
    role: str = Field(..., description="Message role: 'user' or 'assistant'")
    content: str = Field(..., description="Message content")
    timestamp: Optional[datetime] = None


class ChatRequest(BaseModel):
    """Request model for chat with AI assistant"""
    message: str = Field(..., description="User message to the AI assistant")
    context: Optional[str] = Field(None, description="Additional context like current query or table")
    history: list[ChatMessage] = Field(default=[], description="Previous conversation history")


class ChatResponse(BaseModel):
    """Response model for AI chat"""
    success: bool
    message: str
    suggestions: list[str] = []
    code: Optional[str] = None
    error: Optional[str] = None
