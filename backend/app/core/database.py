"""
Database connection and management
"""

from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker
from contextlib import contextmanager
from typing import Generator, Any

from app.core.config import settings


class DatabaseManager:
    """Database connection manager"""
    
    def __init__(self, db_url: str = None):
        self.db_url = db_url or settings.database_url
        self.engine = create_engine(self.db_url, pool_pre_ping=True)
        self.SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=self.engine)
    
    @contextmanager
    def get_session(self) -> Generator:
        """Get database session with context manager"""
        session = self.SessionLocal()
        try:
            yield session
            session.commit()
        except Exception:
            session.rollback()
            raise
        finally:
            session.close()
    
    def execute_query(self, query: str) -> dict[str, Any]:
        """Execute a SQL query and return results"""
        with self.get_session() as session:
            try:
                result = session.execute(text(query))
                
                # For SELECT queries, fetch results
                if query.strip().upper().startswith("SELECT"):
                    columns = list(result.keys())
                    rows = [dict(zip(columns, row)) for row in result.fetchall()]
                    return {
                        "success": True,
                        "columns": columns,
                        "rows": rows,
                        "row_count": len(rows)
                    }
                else:
                    # For non-SELECT queries
                    return {
                        "success": True,
                        "message": "Query executed successfully",
                        "rows_affected": result.rowcount
                    }
            except Exception as e:
                return {
                    "success": False,
                    "error": str(e)
                }
    
    def get_tables(self) -> list[str]:
        """Get list of all tables in the database"""
        query = """
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public'
            ORDER BY table_name;
        """
        result = self.execute_query(query)
        if result["success"]:
            return [row["table_name"] for row in result["rows"]]
        return []
    
    def describe_table(self, table_name: str) -> dict[str, Any]:
        """Get table schema information"""
        query = f"""
            SELECT 
                column_name,
                data_type,
                is_nullable,
                column_default
            FROM information_schema.columns
            WHERE table_name = '{table_name}'
            ORDER BY ordinal_position;
        """
        result = self.execute_query(query)
        
        # Get indexes
        index_query = f"""
            SELECT indexname, indexdef
            FROM pg_indexes
            WHERE tablename = '{table_name}';
        """
        index_result = self.execute_query(index_query)
        
        return {
            "table_name": table_name,
            "columns": result["rows"] if result["success"] else [],
            "indexes": index_result["rows"] if index_result["success"] else []
        }
    
    def test_connection(self) -> bool:
        """Test database connection"""
        try:
            result = self.execute_query("SELECT 1")
            return result["success"]
        except Exception:
            return False


# Global database manager instance
db_manager = DatabaseManager()


def get_db_manager() -> DatabaseManager:
    """Get database manager instance"""
    return db_manager
