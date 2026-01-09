"""
API v1 Router - Combines all endpoint routers
"""

from fastapi import APIRouter

from app.api.v1.endpoints import sql, optimizer, schema, chat

api_router = APIRouter()

# Include all endpoint routers
api_router.include_router(sql.router, prefix="/sql", tags=["SQL"])
api_router.include_router(optimizer.router, prefix="/optimizer", tags=["Optimizer"])
api_router.include_router(schema.router, prefix="/schema", tags=["Schema"])
api_router.include_router(chat.router, prefix="/chat", tags=["Chat"])
