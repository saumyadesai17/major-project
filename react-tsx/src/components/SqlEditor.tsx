import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Textarea } from "./ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { 
  Play, 
  Save, 
  History, 
  Lightbulb, 
  Zap, 
  Clock,
  AlertTriangle,
  CheckCircle,
  FileText
} from "lucide-react";

const sampleQueries = [
  {
    id: 1,
    title: "Recent Orders Analysis",
    query: `SELECT 
  u.email,
  COUNT(o.id) as order_count,
  SUM(o.total_amount) as total_spent
FROM users u
JOIN orders o ON u.id = o.user_id
WHERE o.created_at >= '2024-08-01'
GROUP BY u.id, u.email
ORDER BY total_spent DESC
LIMIT 10;`,
    timestamp: "2024-09-13 10:30:15",
    duration: "245ms",
    status: "success"
  },
  {
    id: 2,
    title: "Product Category Performance",
    query: `SELECT 
  c.name as category,
  COUNT(p.id) as product_count,
  AVG(p.price) as avg_price
FROM categories c
LEFT JOIN products p ON c.id = p.category_id
WHERE c.active = true
GROUP BY c.id, c.name
ORDER BY product_count DESC;`,
    timestamp: "2024-09-13 09:45:22",
    duration: "156ms",
    status: "success"
  }
];

const aiSuggestions = [
  {
    type: "optimization",
    title: "Index Recommendation",
    message: "Consider adding an index on orders(created_at, user_id) for better performance",
    impact: "~60% faster execution"
  },
  {
    type: "syntax",
    title: "Query Simplification",
    message: "This JOIN can be optimized using EXISTS clause",
    impact: "Reduced memory usage"
  },
  {
    type: "warning",
    title: "Performance Warning",
    message: "This query scans the entire table. Consider adding WHERE clause",
    impact: "May timeout on large datasets"
  }
];

export function SqlEditor() {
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

  const [isExecuting, setIsExecuting] = useState(false);
  const [executionResult, setExecutionResult] = useState<any>(null);

  const executeQuery = () => {
    setIsExecuting(true);
    // Simulate query execution
    setTimeout(() => {
      setExecutionResult({
        status: "success",
        duration: "187ms",
        rows: 15,
        data: [
          { email: "john.doe@example.com", order_count: 8, total_spent: 1245.50 },
          { email: "jane.smith@example.com", order_count: 6, total_spent: 892.30 },
          { email: "bob.wilson@example.com", order_count: 12, total_spent: 2156.80 },
        ]
      });
      setIsExecuting(false);
    }, 1500);
  };

  const formatQuery = () => {
    // Simple query formatting simulation
    const formatted = currentQuery
      .replace(/SELECT/g, "SELECT")
      .replace(/FROM/g, "FROM")
      .replace(/WHERE/g, "WHERE")
      .replace(/GROUP BY/g, "GROUP BY")
      .replace(/ORDER BY/g, "ORDER BY");
    setCurrentQuery(formatted);
  };

  return (
    <div className="flex h-full w-full flex-col lg:flex-row">
      {/* Main Editor Area */}
      <div className="flex-1 flex flex-col p-4 space-y-4 min-h-0">
        {/* Editor Toolbar */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button onClick={executeQuery} disabled={isExecuting}>
              <Play className="size-4 mr-2" />
              {isExecuting ? "Executing..." : "Execute"}
            </Button>
            <Button variant="outline" onClick={formatQuery}>
              <FileText className="size-4 mr-2" />
              Format
            </Button>
            <Button variant="outline">
              <Save className="size-4 mr-2" />
              Save
            </Button>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline">PostgreSQL 14.9</Badge>
            <Badge variant="secondary">Connected</Badge>
          </div>
        </div>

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
              className="min-h-[300px] resize-none border-0 focus:ring-0 font-mono text-sm"
              placeholder="Enter your SQL query here..."
            />
          </CardContent>
        </Card>

        {/* Results Area */}
        {executionResult && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  {executionResult.status === "success" ? (
                    <CheckCircle className="size-5 text-green-500" />
                  ) : (
                    <AlertTriangle className="size-5 text-red-500" />
                  )}
                  Query Results
                </CardTitle>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Clock className="size-4" />
                    {executionResult.duration}
                  </span>
                  <span>{executionResult.rows} rows</span>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 px-4">Email</th>
                      <th className="text-left py-2 px-4">Orders</th>
                      <th className="text-left py-2 px-4">Total Spent</th>
                    </tr>
                  </thead>
                  <tbody>
                    {executionResult.data.map((row: any, index: number) => (
                      <tr key={index} className="border-b hover:bg-muted/50">
                        <td className="py-2 px-4 font-mono text-sm">{row.email}</td>
                        <td className="py-2 px-4">{row.order_count}</td>
                        <td className="py-2 px-4">${row.total_spent.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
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
                {aiSuggestions.map((suggestion, index) => (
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
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Query Templates</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {[
                  "Join with aggregation",
                  "Window functions",
                  "Subquery optimization",
                  "Index usage analysis"
                ].map((template, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    size="sm"
                    className="w-full justify-start"
                  >
                    {template}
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
                {sampleQueries.map((query) => (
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
                ))}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}