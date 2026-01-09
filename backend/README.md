# OptiDB Backend

AI-powered SQL Query Optimizer and Database Assistant API built with FastAPI.

## Project Structure

```
backend/
├── main.py                 # FastAPI application entry point
├── requirements.txt        # Python dependencies
├── .env.example           # Environment variables template
├── .gitignore
└── app/
    ├── __init__.py
    ├── core/              # Core configuration and utilities
    │   ├── __init__.py
    │   ├── config.py      # Application settings
    │   └── database.py    # Database connection manager
    ├── models/            # Pydantic models
    │   ├── __init__.py
    │   └── sql.py         # Request/Response models
    ├── services/          # Business logic
    │   ├── __init__.py
    │   ├── ai_agent.py    # AI agent service (optimization, chat)
    │   └── sql_service.py # Direct SQL operations
    └── api/
        ├── __init__.py
        └── v1/
            ├── __init__.py
            ├── router.py  # API router combining all endpoints
            └── endpoints/
                ├── __init__.py
                ├── sql.py       # SQL execution endpoints
                ├── optimizer.py # Query optimization endpoints
                ├── schema.py    # Schema exploration endpoints
                └── chat.py      # AI chat endpoints
```

## Setup

1. Create a virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Copy `.env.example` to `.env` and configure:
```bash
cp .env.example .env
# Edit .env with your settings
```

4. Run the server:
```bash
uvicorn main:app --reload
```

## API Endpoints

### SQL Execution
- `POST /api/v1/sql/execute` - Execute a SQL query
- `GET /api/v1/sql/test-connection` - Test database connection

### Query Optimization
- `POST /api/v1/optimizer/optimize` - Optimize a SQL query
- `POST /api/v1/optimizer/execute-optimized` - Optimize and execute

### Schema
- `GET /api/v1/schema/tables` - List all tables
- `GET /api/v1/schema/tables/{table_name}` - Get table details
- `GET /api/v1/schema/` - Get full schema overview

### Chat
- `POST /api/v1/chat/message` - Send message to AI assistant
- `GET /api/v1/chat/suggestions` - Get suggested questions

## API Documentation

- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc
