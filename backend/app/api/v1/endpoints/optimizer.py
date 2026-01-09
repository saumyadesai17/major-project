"""
Query Optimization Endpoints
"""

from fastapi import APIRouter, HTTPException

from app.models.sql import QueryOptimizeRequest, OptimizationResult
from app.services.ai_agent import get_ai_service

router = APIRouter()


@router.post("/optimize", response_model=OptimizationResult)
async def optimize_query(request: QueryOptimizeRequest):
    """
    Optimize a SQL query using AI
    
    Analyzes the query against the live database schema and provides:
    - Optimized query version
    - Performance analysis
    - Suggestions for improvement
    """
    ai_service = get_ai_service()
    
    result = await ai_service.optimize_query(
        task_description=request.task_description,
        sql_query=request.sql_query
    )
    
    if not result.success:
        raise HTTPException(status_code=500, detail=result.error)
    
    return result


@router.post("/execute-optimized")
async def execute_optimized_query(request: QueryOptimizeRequest):
    """
    Optimize and execute a SQL query
    
    First optimizes the query, then executes it and returns both
    the optimization analysis and the query results.
    """
    ai_service = get_ai_service()
    
    # Optimize the query
    optimization = await ai_service.optimize_query(
        task_description=request.task_description,
        sql_query=request.sql_query
    )
    
    if not optimization.success:
        raise HTTPException(status_code=500, detail=optimization.error)
    
    # Execute the optimized query using the AI agent
    execution_result = await ai_service.execute_query_with_agent(
        optimization.optimized_query or request.sql_query
    )
    
    return {
        "optimization": optimization,
        "execution_result": execution_result
    }
