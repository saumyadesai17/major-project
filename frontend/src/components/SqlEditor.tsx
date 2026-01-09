"use client";

import { useState, useCallback } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Textarea } from "./ui/textarea";
import { Input } from "./ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { 
  Play, 
  History, 
  Lightbulb, 
  Zap, 
  Clock,
  AlertTriangle,
  CheckCircle,
  FileText,
  Loader2,
  Sparkles,
  Copy,
  Check
} from "lucide-react";

// Types
interface OptimizationResult {
  success: boolean;
  original_query: string;
  optimized_query: string | null;
  analysis: string | null;
  suggestions: string[];
  error: string | null;
}

interface ExecutionResultType {
  success: boolean;
  columns: string[];
  rows: Record<string, unknown>[];
  row_count: number;
  execution_time_ms: number | null;
  error: string | null;
}

interface QueryHistoryItem {
  id: number;
  title: string;
  query: string;
  timestamp: string;
  duration: string;
  status: "success" | "error";
}

interface AISuggestion {
  type: "optimization" | "syntax" | "warning";
  title: string;
  message: string;
  impact: string;
}

export function SqlEditor() {
  // Query state
  const [taskDescription, setTaskDescription] = useState("");
  const [currentQuery, setCurrentQuery] = useState(`-- Welcome to OptiDB SQL Editor
-- Start typing your query and get AI-powered suggestions

SELECT 
  u.email,
  COUNT(o.id) as order_count,
  SUM(o.total_amount) as total_spent
FROM users u
JOIN orders o ON u.id = o.user_id
WHERE o.created_at >= NOW() - INTERVAL '30 days'
GROUP BY u.id, u.email
HAVING COUNT(o.id) > 5
ORDER BY total_spent DESC
LIMIT 20;`);

  // Loading states
  const [isExecuting, setIsExecuting] = useState(false);
  const [isOptimizing, setIsOptimizing] = useState(false);
  
  // Results state
  const [executionResult, setExecutionResult] = useState<ExecutionResultType | null>(null);
  const [optimizationResult, setOptimizationResult] = useState<OptimizationResult | null>(null);
  
  // History state
  const [queryHistory, setQueryHistory] = useState<QueryHistoryItem[]>([]);
  
  // AI suggestions
  const [aiSuggestions, setAiSuggestions] = useState<AISuggestion[]>([]);
  
  // UI state
  const [copiedQuery, setCopiedQuery] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<"connected" | "disconnected" | "checking">("connected");

  // Extract title from query
  const extractQueryTitle = (query: string): string => {
    const firstLine = query.trim().split('\n')[0];
    if (firstLine.startsWith('--')) {
      return firstLine.replace('--', '').trim().slice(0, 30);
    }
    const match = query.match(/FROM\s+(\w+)/i);
    return match ? `Query on ${match[1]}` : "SQL Query";
  };

  // Add query to history
  const addToHistory = useCallback((query: string, duration: string, status: "success" | "error") => {
    const newEntry: QueryHistoryItem = {
      id: Date.now(),
      title: extractQueryTitle(query),
      query,
      timestamp: new Date().toLocaleString(),
      duration,
      status,
    };
    setQueryHistory(prev => [newEntry, ...prev.slice(0, 9)]);
  }, []);

  // Execute query
  const executeQuery = useCallback(async (queryToExecute?: string) => {
    const query = queryToExecute || currentQuery;
    if (!query.trim()) return;

    setIsExecuting(true);
    setExecutionResult(null);

    const startTime = Date.now();

    try {
      const response = await fetch("/api/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sql_query: query }),
      });

      const data = await response.json();
      const duration = Date.now() - startTime;

      if (response.ok && data.success) {
        setExecutionResult({
          success: true,
          columns: data.columns || [],
          rows: data.rows || [],
          row_count: data.row_count || 0,
          execution_time_ms: data.execution_time_ms || duration,
          error: null,
        });
        addToHistory(query, `${duration}ms`, "success");
      } else {
        setExecutionResult({
          success: false,
          columns: [],
          rows: [],
          row_count: 0,
          execution_time_ms: duration,
          error: data.error || data.detail || "Query execution failed",
        });
        addToHistory(query, `${duration}ms`, "error");
      }
    } catch (error) {
      setExecutionResult({
        success: false,
        columns: [],
        rows: [],
        row_count: 0,
        execution_time_ms: null,
        error: error instanceof Error ? error.message : "Failed to execute query",
      });
    } finally {
      setIsExecuting(false);
    }
  }, [currentQuery, addToHistory]);

  // Optimize query
  const optimizeQuery = useCallback(async () => {
    if (!currentQuery.trim()) return;

    setIsOptimizing(true);
    setOptimizationResult(null);

    try {
      const response = await fetch("/api/optimize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          task_description: taskDescription || "Optimize this SQL query for better performance",
          sql_query: currentQuery,
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setOptimizationResult(data);
        
        if (data.suggestions && data.suggestions.length > 0) {
          setAiSuggestions(data.suggestions.map((suggestion: string, index: number) => ({
            type: index === 0 ? "optimization" : index === 1 ? "syntax" : "warning",
            title: `Suggestion ${index + 1}`,
            message: suggestion,
            impact: "Improved performance",
          })));
        }
      } else {
        setOptimizationResult({
          success: false,
          original_query: currentQuery,
          optimized_query: null,
          analysis: null,
          suggestions: [],
          error: data.error || data.detail || "Optimization failed",
        });
      }
    } catch (error) {
      setOptimizationResult({
        success: false,
        original_query: currentQuery,
        optimized_query: null,
        analysis: null,
        suggestions: [],
        error: error instanceof Error ? error.message : "Failed to optimize query",
      });
    } finally {
      setIsOptimizing(false);
    }
  }, [currentQuery, taskDescription]);

  // Apply optimized query
  const applyOptimizedQuery = () => {
    if (optimizationResult?.optimized_query) {
      setCurrentQuery(optimizationResult.optimized_query);
    }
  };

  // Copy query to clipboard
  const copyQuery = async (query: string) => {
    await navigator.clipboard.writeText(query);
    setCopiedQuery(true);
    setTimeout(() => setCopiedQuery(false), 2000);
  };

  // Format query
  const formatQuery = () => {
    const keywords = ['SELECT', 'FROM', 'WHERE', 'JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'INNER JOIN', 
                      'GROUP BY', 'ORDER BY', 'HAVING', 'LIMIT', 'OFFSET', 'AND', 'OR', 'ON'];
    let formatted = currentQuery;
    keywords.forEach(keyword => {
      formatted = formatted.replace(new RegExp(`\\b${keyword}\\b`, 'gi'), `\n${keyword}`);
    });
    setCurrentQuery(formatted.trim());
  };

  return (
    <div className="flex h-full w-full flex-col lg:flex-row">
      {/* Main Editor Area */}
      <div className="flex-1 flex flex-col p-4 space-y-4 min-h-0">
        {/* Editor Toolbar */}
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Button 
              onClick={() => executeQuery()} 
              disabled={isExecuting || !currentQuery.trim()}
            >
              {isExecuting ? (
                <Loader2 className="size-4 mr-2 animate-spin" />
              ) : (
                <Play className="size-4 mr-2" />
              )}
              {isExecuting ? "Executing..." : "Execute"}
            </Button>
            <Button 
              variant="outline" 
              onClick={optimizeQuery}
              disabled={isOptimizing || !currentQuery.trim()}
            >
              {isOptimizing ? (
                <Loader2 className="size-4 mr-2 animate-spin" />
              ) : (
                <Sparkles className="size-4 mr-2" />
              )}
              {isOptimizing ? "Optimizing..." : "Optimize"}
            </Button>
            <Button variant="outline" onClick={formatQuery}>
              <FileText className="size-4 mr-2" />
              Format
            </Button>
            <Button variant="outline" onClick={() => copyQuery(currentQuery)}>
              {copiedQuery ? (
                <Check className="size-4 mr-2" />
              ) : (
                <Copy className="size-4 mr-2" />
              )}
              {copiedQuery ? "Copied!" : "Copy"}
            </Button>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline">PostgreSQL</Badge>
            <Badge variant={connectionStatus === "connected" ? "default" : "destructive"}>
              {connectionStatus === "checking" ? "Checking..." : 
               connectionStatus === "connected" ? "Connected" : "Disconnected"}
            </Badge>
          </div>
        </div>

        {/* Task Description Input */}
        <Card>
          <CardHeader className="py-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Lightbulb className="size-4 text-yellow-500" />
              Query Description (for AI optimization)
            </CardTitle>
          </CardHeader>
          <CardContent className="py-2">
            <Input
              value={taskDescription}
              onChange={(e) => setTaskDescription(e.target.value)}
              placeholder="e.g., Get the most sold product by quantity, Find users who spent more than $500..."
              className="text-sm"
            />
          </CardContent>
        </Card>

        {/* SQL Editor */}
        <Card className="flex-1">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>SQL Query Editor</span>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Lightbulb className="size-4" />
                AI hints enabled
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Textarea
              value={currentQuery}
              onChange={(e) => setCurrentQuery(e.target.value)}
              className="min-h-[250px] resize-none border-0 focus:ring-0 font-mono text-sm"
              placeholder="Enter your SQL query here..."
            />
          </CardContent>
        </Card>

        {/* Optimization Result */}
        {optimizationResult && (
          <Card className={optimizationResult.success ? "border-blue-200 bg-blue-50/50 dark:border-blue-800 dark:bg-blue-950/20" : "border-red-200 bg-red-50/50"}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  {optimizationResult.success ? (
                    <Sparkles className="size-5 text-blue-500" />
                  ) : (
                    <AlertTriangle className="size-5 text-red-500" />
                  )}
                  Optimization {optimizationResult.success ? "Result" : "Failed"}
                </CardTitle>
                {optimizationResult.success && optimizationResult.optimized_query && (
                  <Button size="sm" onClick={applyOptimizedQuery}>
                    Apply Optimized Query
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {optimizationResult.success ? (
                <div className="space-y-4">
                  {optimizationResult.analysis && (
                    <div className="prose prose-sm dark:prose-invert max-w-none">
                      <div 
                        className="text-sm whitespace-pre-wrap"
                        dangerouslySetInnerHTML={{ 
                          __html: optimizationResult.analysis
                            .replace(/```sql\n([\s\S]*?)```/g, '<pre class="bg-slate-800 text-white p-3 rounded-md overflow-x-auto"><code>$1</code></pre>')
                            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                            .replace(/\n/g, '<br/>') 
                        }}
                      />
                    </div>
                  )}
                  {optimizationResult.optimized_query && (
                    <div className="mt-4">
                      <h4 className="text-sm font-medium mb-2">Optimized Query:</h4>
                      <pre className="bg-slate-800 text-white p-3 rounded-md overflow-x-auto text-sm">
                        <code>{optimizationResult.optimized_query}</code>
                      </pre>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-red-600 dark:text-red-400">{optimizationResult.error}</p>
              )}
            </CardContent>
          </Card>
        )}

        {/* Execution Results */}
        {executionResult && (
          <Card className={executionResult.success ? "" : "border-red-200"}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  {executionResult.success ? (
                    <CheckCircle className="size-5 text-green-500" />
                  ) : (
                    <AlertTriangle className="size-5 text-red-500" />
                  )}
                  Query Results
                </CardTitle>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  {executionResult.execution_time_ms && (
                    <span className="flex items-center gap-1">
                      <Clock className="size-4" />
                      {executionResult.execution_time_ms}ms
                    </span>
                  )}
                  <span>{executionResult.row_count} rows</span>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {executionResult.success ? (
                <div className="overflow-x-auto">
                  {executionResult.rows.length > 0 ? (
                    <table className="w-full border-collapse">
                      <thead>
                        <tr className="border-b">
                          {executionResult.columns.map((col, i) => (
                            <th key={i} className="text-left py-2 px-4 font-medium">
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {executionResult.rows.map((row, rowIndex) => (
                          <tr key={rowIndex} className="border-b hover:bg-muted/50">
                            {executionResult.columns.map((col, colIndex) => (
                              <td key={colIndex} className="py-2 px-4 font-mono text-sm">
                                {String(row[col] ?? 'NULL')}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <p className="text-muted-foreground">No results found</p>
                  )}
                </div>
              ) : (
                <div className="text-red-600 dark:text-red-400">
                  <p className="font-medium">Error:</p>
                  <p className="font-mono text-sm mt-1">{executionResult.error}</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Sidebar */}
      <div className="w-full lg:w-80 border-l border-t lg:border-t-0 p-4 space-y-4 overflow-y-auto bg-background">
        <Tabs defaultValue="suggestions" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="suggestions">AI Hints</TabsTrigger>
            <TabsTrigger value="history">History</TabsTrigger>
          </TabsList>

          <TabsContent value="suggestions" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="size-4 text-blue-500" />
                  Smart Suggestions
                </CardTitle>
                <CardDescription>
                  AI-powered optimization hints for your query
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {aiSuggestions.length > 0 ? (
                  aiSuggestions.map((suggestion, index) => (
                    <div
                      key={index}
                      className={`p-3 rounded-lg border ${
                        suggestion.type === "warning"
                          ? "border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-950/20"
                          : suggestion.type === "optimization"
                          ? "border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950/20"
                          : "border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950/20"
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        {suggestion.type === "warning" ? (
                          <AlertTriangle className="size-4 text-yellow-600 mt-0.5" />
                        ) : suggestion.type === "optimization" ? (
                          <Zap className="size-4 text-blue-600 mt-0.5" />
                        ) : (
                          <Lightbulb className="size-4 text-green-600 mt-0.5" />
                        )}
                        <div className="flex-1 space-y-1">
                          <h4 className="text-sm font-medium">{suggestion.title}</h4>
                          <p className="text-sm text-muted-foreground">
                            {suggestion.message}
                          </p>
                          <Badge variant="secondary" className="text-xs">
                            {suggestion.impact}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    Click &quot;Optimize&quot; to get AI-powered suggestions
                  </p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Query Templates</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {[
                  { name: "Join with aggregation", query: "SELECT t1.col, COUNT(t2.id)\nFROM table1 t1\nJOIN table2 t2 ON t1.id = t2.t1_id\nGROUP BY t1.col;" },
                  { name: "Window functions", query: "SELECT col, value,\n  ROW_NUMBER() OVER (PARTITION BY col ORDER BY value DESC) as rn\nFROM table_name;" },
                  { name: "Subquery optimization", query: "SELECT * FROM table1\nWHERE id IN (SELECT t1_id FROM table2 WHERE condition);" },
                  { name: "Index usage analysis", query: "EXPLAIN ANALYZE\nSELECT * FROM table_name WHERE indexed_col = 'value';" }
                ].map((template, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    size="sm"
                    className="w-full justify-start text-left"
                    onClick={() => setCurrentQuery(template.query)}
                  >
                    {template.name}
                  </Button>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="history" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <History className="size-4" />
                  Query History
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {queryHistory.length > 0 ? (
                  queryHistory.map((query) => (
                    <div
                      key={query.id}
                      className="p-3 border rounded-lg cursor-pointer hover:bg-muted/50"
                      onClick={() => setCurrentQuery(query.query)}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="text-sm font-medium">{query.title}</h4>
                        <Badge
                          variant={query.status === "success" ? "default" : "destructive"}
                          className="text-xs"
                        >
                          {query.duration}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mb-2">
                        {query.timestamp}
                      </p>
                      <code className="text-xs bg-muted p-2 rounded block overflow-hidden text-ellipsis whitespace-nowrap">
                        {query.query.split('\n')[0]}...
                      </code>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No query history yet. Execute a query to see it here.
                  </p>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
