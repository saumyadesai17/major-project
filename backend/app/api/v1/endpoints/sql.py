"""
SQL Execution Endpoints
"""

from fastapi import APIRouter, HTTPException

from app.models.sql import QueryExecuteRequest, ExecutionResult
from app.services.sql_service import get_sql_service

router = APIRouter()


@router.post("/execute", response_model=ExecutionResult)
async def execute_query(request: QueryExecuteRequest):
    """
    Execute a SQL query directly against the database
    
    Returns the query results with columns, rows, and execution time.
    """
    sql_service = get_sql_service()
    
    result = sql_service.execute_query(request.sql_query)
    
    if not result.success:
        raise HTTPException(status_code=400, detail=result.error)
    
    return result


@router.get("/test-connection")
async def test_connection():
    """
    Test the database connection
    
    Returns connection status and database info.
    """
    sql_service = get_sql_service()
    return sql_service.test_connection()
