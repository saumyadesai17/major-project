"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Activity, Clock, Zap, AlertTriangle, TrendingUp, Database, Server } from "lucide-react";
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const performanceData = [
  { time: "00:00", avgResponseTime: 120, queryCount: 45, cpuUsage: 65 },
  { time: "04:00", avgResponseTime: 98, queryCount: 32, cpuUsage: 45 },
  { time: "08:00", avgResponseTime: 180, queryCount: 120, cpuUsage: 85 },
  { time: "12:00", avgResponseTime: 220, queryCount: 180, cpuUsage: 92 },
  { time: "16:00", avgResponseTime: 165, queryCount: 95, cpuUsage: 70 },
  { time: "20:00", avgResponseTime: 140, queryCount: 75, cpuUsage: 60 },
];

const slowQueries = [
  { 
    id: 1, 
    query: "SELECT * FROM orders o JOIN customers c ON o.customer_id = c.id WHERE o.created_at > '2024-01-01'", 
    duration: "2.45s", 
    executions: 156,
    severity: "high"
  },
  { 
    id: 2, 
    query: "SELECT COUNT(*) FROM products p WHERE p.category_id IN (SELECT id FROM categories WHERE active = true)", 
    duration: "1.82s", 
    executions: 89,
    severity: "medium"
  },
  { 
    id: 3, 
    query: "UPDATE inventory SET quantity = quantity - 1 WHERE product_id = ?", 
    duration: "956ms", 
    executions: 234,
    severity: "medium"
  }
];

const optimizationSuggestions = [
  {
    type: "Index",
    suggestion: "Create composite index on orders(customer_id, created_at)",
    impact: "85% reduction in query time",
    status: "pending"
  },
  {
    type: "Materialized View",
    suggestion: "Create materialized view for category aggregations",
    impact: "70% faster category queries",
    status: "applied"
  },
  {
    type: "Query Rewrite",
    suggestion: "Optimize EXISTS clause in customer lookup",
    impact: "40% performance improvement",
    status: "pending"
  }
];

const queryTypeDistribution = [
  { name: "SELECT", value: 65, color: "#0088FE" },
  { name: "INSERT", value: 20, color: "#00C49F" },
  { name: "UPDATE", value: 12, color: "#FFBB28" },
  { name: "DELETE", value: 3, color: "#FF8042" }
];

export function PerformanceDashboard() {
  return (
    <div className="w-full h-full overflow-y-auto">
      <div className="p-4 md:p-6 space-y-4 md:space-y-6 max-w-7xl mx-auto">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Response Time</CardTitle>
            <Clock className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">165ms</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">↓ 12%</span> from yesterday
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Queries/Minute</CardTitle>
            <Activity className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1,247</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-red-600">↑ 8%</span> from yesterday
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">CPU Usage</CardTitle>
            <Server className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">72%</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-yellow-600">↑ 3%</span> from yesterday
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Optimizations Applied</CardTitle>
            <Zap className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">23</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">+5</span> this week
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Performance Over Time</CardTitle>
            <CardDescription>Average response time and query volume</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={performanceData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis yAxisId="left" />
                <YAxis yAxisId="right" orientation="right" />
                <Tooltip />
                <Legend />
                <Area
                  yAxisId="left"
                  type="monotone"
                  dataKey="avgResponseTime"
                  stackId="1"
                  stroke="#8884d8"
                  fill="#8884d8"
                  fillOpacity={0.3}
                  name="Avg Response Time (ms)"
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="queryCount"
                  stroke="#82ca9d"
                  strokeWidth={2}
                  name="Query Count"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Query Type Distribution</CardTitle>
            <CardDescription>Breakdown of query types in the last 24 hours</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={queryTypeDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {queryTypeDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Slow Queries and Optimizations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="size-5 text-red-500" />
              Slow Queries
            </CardTitle>
            <CardDescription>Queries that need optimization attention</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {slowQueries.map((query) => (
                <div key={query.id} className="border rounded-lg p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <Badge variant={query.severity === "high" ? "destructive" : "secondary"}>
                      {query.duration}
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      {query.executions} executions
                    </span>
                  </div>
                  <code className="text-sm bg-muted p-2 rounded block overflow-hidden text-ellipsis">
                    {query.query}
                  </code>
                  <Button size="sm" variant="outline">
                    Analyze Query
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="size-5 text-green-500" />
              AI Optimization Suggestions
            </CardTitle>
            <CardDescription>Recent recommendations from OptiDB agents</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {optimizationSuggestions.map((suggestion, index) => (
                <div key={index} className="border rounded-lg p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <Badge variant="outline">{suggestion.type}</Badge>
                    <Badge variant={suggestion.status === "applied" ? "default" : "secondary"}>
                      {suggestion.status}
                    </Badge>
                  </div>
                  <p className="text-sm">{suggestion.suggestion}</p>
                  <p className="text-sm text-green-600 font-medium">{suggestion.impact}</p>
                  {suggestion.status === "pending" && (
                    <div className="flex gap-2">
                      <Button size="sm">Apply</Button>
                      <Button size="sm" variant="outline">Review</Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Real-time Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Real-time Query Activity</CardTitle>
          <CardDescription>Live monitoring of database operations</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {[
              "SELECT * FROM users WHERE last_login > '2024-09-01' - 45ms",
              "INSERT INTO orders (user_id, total) VALUES (123, 99.99) - 12ms", 
              "UPDATE products SET stock = stock - 1 WHERE id = 456 - 8ms",
              "SELECT COUNT(*) FROM sessions WHERE active = true - 23ms"
            ].map((activity, index) => (
              <div key={index} className="flex items-center gap-2 p-2 rounded bg-muted/50">
                <div className="size-2 rounded-full bg-green-500 animate-pulse"></div>
                <code className="text-sm flex-1">{activity}</code>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
      </div>
    </div>
  );
}
