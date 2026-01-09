"""
SQL Service - Direct database operations
"""

import time
from typing import Any

from app.core.database import get_db_manager, DatabaseManager
from app.models.sql import ExecutionResult, SchemaResponse, TableInfo


class SQLService:
    """Service class for direct SQL operations"""
    
    def __init__(self, db_manager: DatabaseManager = None):
        self.db_manager = db_manager or get_db_manager()
    
    def execute_query(self, sql_query: str) -> ExecutionResult:
        """Execute a SQL query and return structured results"""
        start_time = time.time()
        
        result = self.db_manager.execute_query(sql_query)
        
        execution_time = (time.time() - start_time) * 1000  # Convert to ms
        
        if result["success"]:
            return ExecutionResult(
                success=True,
                columns=result.get("columns", []),
                rows=result.get("rows", []),
                row_count=result.get("row_count", 0),
                execution_time_ms=round(execution_time, 2)
            )
        else:
            return ExecutionResult(
                success=False,
                error=result.get("error", "Unknown error occurred")
            )
    
    def get_schema(self, include_details: bool = False) -> SchemaResponse:
        """Get database schema information"""
        tables = self.db_manager.get_tables()
        
        details = None
        if include_details:
            details = {}
            for table in tables:
                table_info = self.db_manager.describe_table(table)
                details[table] = TableInfo(
                    table_name=table_info["table_name"],
                    columns=table_info["columns"],
                    indexes=table_info["indexes"]
                )
        
        return SchemaResponse(tables=tables, details=details)
    
    def get_table_info(self, table_name: str) -> TableInfo:
        """Get detailed information about a specific table"""
        info = self.db_manager.describe_table(table_name)
        return TableInfo(
            table_name=info["table_name"],
            columns=info["columns"],
            indexes=info["indexes"]
        )
    
    def test_connection(self) -> dict[str, Any]:
        """Test database connection"""
        is_connected = self.db_manager.test_connection()
        return {
            "connected": is_connected,
            "database_url": self.db_manager.db_url.split("@")[-1] if is_connected else None
        }


# Singleton instance
_sql_service = None


def get_sql_service() -> SQLService:
    """Get SQL service instance (singleton)"""
    global _sql_service
    if _sql_service is None:
        _sql_service = SQLService()
    return _sql_service
