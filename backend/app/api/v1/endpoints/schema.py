"""
Schema Exploration Endpoints
"""

from fastapi import APIRouter, HTTPException

from app.models.sql import SchemaResponse, TableInfo
from app.services.sql_service import get_sql_service

router = APIRouter()


@router.get("/tables", response_model=SchemaResponse)
async def get_tables(include_details: bool = False):
    """
    Get list of all tables in the database
    
    Optionally include detailed column and index information.
    """
    sql_service = get_sql_service()
    return sql_service.get_schema(include_details=include_details)


@router.get("/tables/{table_name}", response_model=TableInfo)
async def get_table_info(table_name: str):
    """
    Get detailed information about a specific table
    
    Returns columns, data types, and indexes for the table.
    """
    sql_service = get_sql_service()
    
    # Check if table exists
    schema = sql_service.get_schema()
    if table_name not in schema.tables:
        raise HTTPException(status_code=404, detail=f"Table '{table_name}' not found")
    
    return sql_service.get_table_info(table_name)


@router.get("/")
async def get_schema_overview():
    """
    Get a complete overview of the database schema
    
    Returns all tables with their columns and indexes.
    """
    print("api request hit")
    sql_service = get_sql_service()
    schema = sql_service.get_schema(include_details=True)
    
    return {
        "table_count": len(schema.tables),
        "tables": schema.tables,
        "details": {
            name: {
                "column_count": len(info.columns),
                "index_count": len(info.indexes),
                "columns": info.columns,
                "indexes": info.indexes
            }
            for name, info in (schema.details or {}).items()
        }
    }
