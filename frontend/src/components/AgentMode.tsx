"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Switch } from "./ui/switch";
import { Progress } from "./ui/progress";
import { 
  Bot, 
  Eye, 
  Zap, 
  CheckCircle, 
  Clock, 
  Play, 
  Pause,
  Settings,
  Activity,
  TrendingUp,
  Database,
  RefreshCw
} from "lucide-react";

const optimizationAgentStatus = {
  isActive: true,
  currentTask: "Analyzing query patterns",
  progress: 73,
  lastAction: "Identified frequent JOIN on users.id",
  nextSuggestion: "Create index on orders(user_id, created_at)"
};

const executionAgentStatus = {
  isActive: true,
  currentTask: "Monitoring applied changes",
  progress: 100,
  lastAction: "Applied materialized view mv_user_stats",
  performance: "+28% query improvement"
};

const pendingSuggestions = [
  {
    id: 1,
    type: "index",
    agent: "Optimization Agent",
    priority: "high",
    title: "Composite Index Recommendation",
    description: "Create composite index on orders(user_id, created_at, status) to optimize user order history queries",
    impact: "85% reduction in query execution time",
    confidence: 94,
    affectedQueries: 15,
    estimatedImprovement: "2.3s → 0.34s",
    sql: "CREATE INDEX idx_orders_user_date_status ON orders(user_id, created_at, status);",
    status: "pending"
  },
  {
    id: 2,
    type: "materialized_view",
    agent: "Optimization Agent", 
    priority: "medium",
    title: "Category Statistics View",
    description: "Create materialized view for frequently accessed category aggregation queries",
    impact: "70% faster category report generation",
    confidence: 87,
    affectedQueries: 8,
    estimatedImprovement: "1.8s → 0.54s",
    sql: "CREATE MATERIALIZED VIEW mv_category_stats AS SELECT c.id, c.name, COUNT(p.id) as product_count, AVG(p.price) as avg_price FROM categories c LEFT JOIN products p ON c.id = p.category_id GROUP BY c.id, c.name;",
    status: "pending"
  },
  {
    id: 3,
    type: "query_rewrite",
    agent: "Optimization Agent",
    priority: "low", 
    title: "Subquery Optimization",
    description: "Rewrite correlated subquery in product search to use EXISTS clause",
    impact: "40% performance improvement",
    confidence: 76,
    affectedQueries: 3,
    estimatedImprovement: "890ms → 534ms", 
    sql: "-- Optimized version available",
    status: "pending"
  }
];

const appliedOptimizations = [
  {
    id: 1,
    type: "index",
    title: "User Email Index", 
    appliedAt: "2024-09-13 09:30:15",
    impact: "+45% faster user lookups",
    status: "success",
    performance: { before: "456ms", after: "251ms" }
  },
  {
    id: 2,
    type: "materialized_view",
    title: "User Statistics View",
    appliedAt: "2024-09-13 08:15:22", 
    impact: "+78% faster dashboard queries",
    status: "success",
    performance: { before: "2.1s", after: "467ms" }
  },
  {
    id: 3,
    type: "index",
    title: "Product Category Index",
    appliedAt: "2024-09-12 16:45:33",
    impact: "+62% faster category filters", 
    status: "success",
    performance: { before: "1.2s", after: "456ms" }
  }
];

export function AgentMode() {
  const [agentsEnabled, setAgentsEnabled] = useState({
    optimization: true,
    execution: true
  });

  const [selectedSuggestion, setSelectedSuggestion] = useState<number | null>(null);

  const applySuggestion = (suggestionId: number) => {
    // Simulate applying suggestion
    console.log(`Applying suggestion ${suggestionId}`);
  };

  const reviewSuggestion = (suggestionId: number) => {
    setSelectedSuggestion(suggestionId);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high": return "destructive";
      case "medium": return "default";
      case "low": return "secondary";
      default: return "outline";
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "index": return Database;
      case "materialized_view": return Activity;
      case "query_rewrite": return RefreshCw;
      default: return Zap;
    }
  };

  return (
    <div className="w-full h-full overflow-y-auto">
      <div className="p-4 md:p-6 space-y-4 md:space-y-6 max-w-7xl mx-auto">
      {/* Agent Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Bot className="size-5 text-blue-500" />
                Optimization Agent (Observer)
              </CardTitle>
              <Switch 
                checked={agentsEnabled.optimization}
                onCheckedChange={(checked) => 
                  setAgentsEnabled(prev => ({ ...prev, optimization: checked }))
                }
              />
            </div>
            <CardDescription>
              Analyzes workload patterns and identifies optimization opportunities
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span>Status</span>
              <Badge variant={agentsEnabled.optimization ? "default" : "secondary"}>
                {agentsEnabled.optimization ? "Active" : "Paused"}
              </Badge>
            </div>
            
            {agentsEnabled.optimization && (
              <>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>Current Task</span>
                    <span className="text-muted-foreground">{optimizationAgentStatus.currentTask}</span>
                  </div>
                  <Progress value={optimizationAgentStatus.progress} className="h-2" />
                  <p className="text-xs text-muted-foreground">{optimizationAgentStatus.progress}% complete</p>
                </div>

                <div className="space-y-1">
                  <p className="text-sm font-medium">Last Action</p>
                  <p className="text-sm text-muted-foreground">{optimizationAgentStatus.lastAction}</p>
                </div>

                <div className="space-y-1">
                  <p className="text-sm font-medium">Next Suggestion</p>
                  <p className="text-sm text-muted-foreground">{optimizationAgentStatus.nextSuggestion}</p>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Zap className="size-5 text-green-500" />
                Execution Agent (Actor)
              </CardTitle>
              <Switch 
                checked={agentsEnabled.execution}
                onCheckedChange={(checked) => 
                  setAgentsEnabled(prev => ({ ...prev, execution: checked }))
                }
              />
            </div>
            <CardDescription>
              Safely applies optimizations and monitors performance impact
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span>Status</span>
              <Badge variant={agentsEnabled.execution ? "default" : "secondary"}>
                {agentsEnabled.execution ? "Active" : "Paused"}
              </Badge>
            </div>
            
            {agentsEnabled.execution && (
              <>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>Current Task</span>
                    <span className="text-muted-foreground">{executionAgentStatus.currentTask}</span>
                  </div>
                  <Progress value={executionAgentStatus.progress} className="h-2" />
                  <p className="text-xs text-muted-foreground">Monitoring applied changes</p>
                </div>

                <div className="space-y-1">
                  <p className="text-sm font-medium">Last Action</p>
                  <p className="text-sm text-muted-foreground">{executionAgentStatus.lastAction}</p>
                </div>

                <div className="space-y-1">
                  <p className="text-sm font-medium">Performance Impact</p>
                  <p className="text-sm text-green-600 font-medium">{executionAgentStatus.performance}</p>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Pending Suggestions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Eye className="size-5" />
              Pending Optimization Suggestions
            </span>
            <Badge variant="outline">{pendingSuggestions.length} pending</Badge>
          </CardTitle>
          <CardDescription>
            AI-generated recommendations waiting for review and approval
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {pendingSuggestions.map((suggestion) => {
              const TypeIcon = getTypeIcon(suggestion.type);
              return (
                <div key={suggestion.id} className="border rounded-lg p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <TypeIcon className="size-5 text-primary" />
                      <div>
                        <h4 className="font-medium">{suggestion.title}</h4>
                        <p className="text-sm text-muted-foreground">by {suggestion.agent}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={getPriorityColor(suggestion.priority) as "default" | "secondary" | "destructive" | "outline"}>
                        {suggestion.priority} priority
                      </Badge>
                      <Badge variant="outline">
                        {suggestion.confidence}% confidence
                      </Badge>
                    </div>
                  </div>

                  <p className="text-sm">{suggestion.description}</p>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="font-medium text-green-600">{suggestion.impact}</span>
                      <p className="text-muted-foreground">Expected Impact</p>
                    </div>
                    <div>
                      <span className="font-medium">{suggestion.affectedQueries}</span>
                      <p className="text-muted-foreground">Affected Queries</p>
                    </div>
                    <div>
                      <span className="font-medium">{suggestion.estimatedImprovement}</span>
                      <p className="text-muted-foreground">Performance</p>
                    </div>
                    <div>
                      <span className="font-medium capitalize">{suggestion.type.replace('_', ' ')}</span>
                      <p className="text-muted-foreground">Optimization Type</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t">
                    <Button 
                      size="sm"
                      onClick={() => applySuggestion(suggestion.id)}
                    >
                      <Play className="size-3 mr-1" />
                      Apply Now
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => reviewSuggestion(suggestion.id)}
                    >
                      <Eye className="size-3 mr-1" />
                      Review Details
                    </Button>
                    <Button variant="ghost" size="sm">
                      <Pause className="size-3 mr-1" />
                      Postpone
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Applied Optimizations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="size-5 text-green-500" />
            Recently Applied Optimizations
          </CardTitle>
          <CardDescription>
            Successful optimizations and their performance impact
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {appliedOptimizations.map((optimization) => (
              <div key={optimization.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <CheckCircle className="size-5 text-green-500" />
                  <div>
                    <h4 className="font-medium">{optimization.title}</h4>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock className="size-3" />
                        {optimization.appliedAt}
                      </span>
                      <Badge variant="outline" className="text-xs">
                        {optimization.type}
                      </Badge>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-green-600">{optimization.impact}</p>
                  <p className="text-xs text-muted-foreground">
                    {optimization.performance.before} → {optimization.performance.after}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Agent Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="size-5" />
            Agent Configuration
          </CardTitle>
          <CardDescription>
            Configure agent behavior and optimization thresholds
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h4 className="font-medium">Optimization Thresholds</h4>
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span>Min confidence level</span>
                  <Badge variant="outline">75%</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span>Auto-apply threshold</span>
                  <Badge variant="outline">90%</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span>Min performance impact</span>
                  <Badge variant="outline">20%</Badge>
                </div>
              </div>
            </div>
            
            <div className="space-y-3">
              <h4 className="font-medium">Monitoring Settings</h4>
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span>Analysis frequency</span>
                  <Badge variant="outline">Every 15 minutes</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span>Rollback on regression</span>
                  <Badge variant="outline">Enabled</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span>Performance monitoring</span>
                  <Badge variant="outline">Real-time</Badge>
                </div>
              </div>
            </div>
          </div>
          
          <div className="flex gap-2 pt-4 border-t">
            <Button variant="outline">
              <Settings className="size-4 mr-2" />
              Configure Settings
            </Button>
            <Button variant="outline">
              <TrendingUp className="size-4 mr-2" />
              View Metrics
            </Button>
          </div>
        </CardContent>
      </Card>
      </div>
    </div>
  );
}
