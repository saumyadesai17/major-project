"""
AI Agent Service - SQL Optimization and Chat using Agno agents
"""

import re
import os
from typing import Optional
from agno.agent import Agent
from agno.tools.sql import SQLTools
from agno.models.openai import OpenAIChat

from app.core.config import settings
from app.models.sql import OptimizationResult, ChatResponse


class AIAgentService:
    """Service class for AI-powered SQL operations"""
    
    def __init__(self):
        # Set OpenAI API key
        os.environ['OPENAI_API_KEY'] = settings.openai_api_key
        
        # Initialize optimizer agent
        self.optimizer_agent = Agent(
            model=OpenAIChat(id="gpt-4o"),
            tools=[SQLTools(db_url=settings.database_url)],
            instructions=[
                "You are a database optimization expert",
                "Use list_tables and describe_table to understand the actual database schema",
                "Analyze the provided unoptimized SQL query against the live schema",
                "Identify performance issues (missing indexes, inefficient joins, SELECT *, etc.)",
                "Provide an optimized version of the query",
                "Explain each optimization with detailed reasoning",
                "Suggest indexes, query rewrites, or schema improvements if needed",
                "Don't include any SQL for index creation in the optimized query"
            ],
            markdown=True,
        )
        
        # Initialize executor agent
        self.executor_agent = Agent(
            model=OpenAIChat(id="gpt-4o"),
            tools=[SQLTools(db_url=settings.database_url)],
            instructions=[
                "You are a SQL execution assistant",
                "IMPORTANT: You MUST execute the SQL query using the run_sql_query tool",
                "DO NOT just describe what the query does - actually execute it and return the results",
                "After executing, format the results as a table or list",
                "Show the actual data rows returned by the query",
                "If the query returns no rows, say 'No results found'",
                "If query fails, show the error message"
            ],
            markdown=True,
        )
        
        # Initialize chat agent
        self.chat_agent = Agent(
            model=OpenAIChat(id="gpt-4o"),
            tools=[SQLTools(db_url=settings.database_url)],
            instructions=[
                "You are OptiDB AI assistant, an expert in database optimization and SQL",
                "Help users with database optimization, query analysis, schema design, and performance tuning",
                "Use the database tools to inspect schema when needed",
                "Provide specific, actionable recommendations",
                "Include SQL code examples when relevant",
                "Be conversational but professional",
                "If asked about specific tables or queries, use the tools to get real information"
            ],
            markdown=True,
        )
    
    def extract_optimized_sql(self, text: str) -> str:
        """Extract the optimized SQL query from the agent's output text"""
        # Strategy 1: Look for fenced code blocks with sql
        fence_pattern = r"```sql\s*(.*?)\s*```"
        matches = re.findall(fence_pattern, text, re.DOTALL | re.IGNORECASE)
        if matches:
            return matches[-1].strip()
        
        # Strategy 2: Look for "Optimized Query:" header
        opt_patterns = [
            r"Optimized Query:\s*(SELECT.*?)(?:\n\n|Explanation|Recommended)",
            r"Optimized SQL:\s*(SELECT.*?)(?:\n\n|Explanation|Recommended)",
            r"(?:Optimized Query|Optimized SQL):\s*(SELECT.*?)(?:\n\n|\Z)",
        ]
        
        for pattern in opt_patterns:
            match = re.search(pattern, text, re.DOTALL | re.IGNORECASE)
            if match:
                return match.group(1).strip()
        
        # Strategy 3: Find any SELECT statement that looks complete
        select_pattern = r"(SELECT\s+.+?FROM.+?;)"
        matches = re.findall(select_pattern, text, re.DOTALL | re.IGNORECASE)
        if matches:
            return max(matches, key=len).strip()
        
        return ""
    
    def extract_suggestions(self, text: str) -> list[str]:
        """Extract suggestions from the analysis text"""
        suggestions = []
        
        # Look for numbered items or bullet points
        patterns = [
            r"^\d+\.\s*(.+)$",  # Numbered items
            r"^[-•]\s*(.+)$",   # Bullet points
            r"^\*\s*(.+)$",     # Asterisk items
        ]
        
        for line in text.split('\n'):
            line = line.strip()
            for pattern in patterns:
                match = re.match(pattern, line)
                if match:
                    suggestion = match.group(1).strip()
                    if len(suggestion) > 10 and len(suggestion) < 200:
                        suggestions.append(suggestion)
                        break
        
        return suggestions[:5]  # Return top 5 suggestions
    
    async def optimize_query(self, task_description: str, sql_query: str) -> OptimizationResult:
        """Optimize a SQL query using AI agent"""
        try:
            prompt = f"""
            Task: {task_description}
            
            Unoptimized SQL Query:
            ```sql
            {sql_query}
            ```
            
            Please:
            1. Inspect the actual database schema using list_tables and describe_table
            2. Analyze the query against the real schema
            3. If the table name and columns are wrong then write your own SQL query based on correct info
            4. Identify all performance issues
            5. Provide an optimized version of the query
            6. Explain each optimization with reasoning
            7. Suggest any additional indexes or schema changes
            8. Don't include any SQL for index creation in the optimized query output
            """
            
            response = self.optimizer_agent.run(prompt)
            analysis = response.content
            
            # Extract the optimized SQL
            optimized_sql = self.extract_optimized_sql(analysis)
            if not optimized_sql:
                optimized_sql = sql_query
            
            # Extract suggestions
            suggestions = self.extract_suggestions(analysis)
            
            return OptimizationResult(
                success=True,
                original_query=sql_query,
                optimized_query=optimized_sql,
                analysis=analysis,
                suggestions=suggestions
            )
            
        except Exception as e:
            return OptimizationResult(
                success=False,
                original_query=sql_query,
                error=str(e)
            )
    
    async def execute_query_with_agent(self, sql_query: str) -> str:
        """Execute a query and return formatted results using AI agent"""
        try:
            prompt = f"""
            Use the run_sql_query tool to execute this SQL query and return the actual data results:
            
            ```sql
            {sql_query}
            ```
            
            IMPORTANT: 
            - You MUST call run_sql_query tool to execute this query
            - Return the actual data rows from the database
            - Format the results as a markdown table showing all columns and rows
            - Do NOT just describe what the query does
            """
            
            response = self.executor_agent.run(prompt)
            return response.content
            
        except Exception as e:
            return f"Error executing query: {str(e)}"
    
    async def chat(self, message: str, context: Optional[str] = None) -> ChatResponse:
        """Chat with AI assistant"""
        try:
            prompt = message
            if context:
                prompt = f"Context: {context}\n\nUser question: {message}"
            
            response = self.chat_agent.run(prompt)
            content = response.content
            
            # Extract any SQL code from the response
            code = None
            code_match = re.search(r"```sql\s*(.*?)\s*```", content, re.DOTALL | re.IGNORECASE)
            if code_match:
                code = code_match.group(1).strip()
            
            # Generate suggestions based on the response
            suggestions = []
            if "index" in content.lower():
                suggestions.append("Show me the current indexes")
            if "query" in content.lower():
                suggestions.append("Optimize this query")
            if "schema" in content.lower():
                suggestions.append("Show table structure")
            if "performance" in content.lower():
                suggestions.append("Analyze query performance")
            
            return ChatResponse(
                success=True,
                message=content,
                suggestions=suggestions[:4],
                code=code
            )
            
        except Exception as e:
            return ChatResponse(
                success=False,
                message="",
                error=str(e)
            )


# Singleton instance
_ai_service: Optional[AIAgentService] = None


def get_ai_service() -> AIAgentService:
    """Get AI agent service instance (singleton)"""
    global _ai_service
    if _ai_service is None:
        _ai_service = AIAgentService()
    return _ai_service
