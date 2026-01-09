"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Play, 
  Pause,
  RotateCcw,
  CheckCircle, 
  Clock, 
  AlertTriangle,
  Zap,
  Bot,
  TrendingUp,
  Database,
  Sparkles
} from "lucide-react";

type DemoStep = 
  | "intro"
  | "bad-query"
  | "executing-bad"
  | "bad-results"
  | "agent-analyzing"
  | "suggestions"
  | "optimization"
  | "good-query"
  | "executing-good"
  | "good-results"
  | "comparison"
  | "complete";

const BAD_QUERY = `-- Unoptimized Query: Product Sales Analysis
SELECT 
  u.email,
  u.first_name,
  u.last_name,
  COUNT(o.id) as order_count,
  SUM(oi.quantity * oi.price) as total_spent,
  (SELECT COUNT(*) FROM products p 
   WHERE p.id IN (
     SELECT oi2.product_id 
     FROM order_items oi2 
     WHERE oi2.order_id IN (
       SELECT o2.id 
       FROM orders o2 
       WHERE o2.user_id = u.id
     )
   )) as unique_products
FROM users u
LEFT JOIN orders o ON u.id = o.user_id
LEFT JOIN order_items oi ON o.id = oi.order_id
WHERE o.created_at >= '2024-01-01'
  AND u.status = 'active'
GROUP BY u.id, u.email, u.first_name, u.last_name
ORDER BY total_spent DESC
LIMIT 50;`;

const OPTIMIZED_QUERY = `-- Optimized Query: Product Sales Analysis
-- Applied: Composite indexes + Materialized view + Query rewrite
SELECT 
  u.email,
  u.first_name,
  u.last_name,
  us.order_count,
  us.total_spent,
  us.unique_products
FROM users u
INNER JOIN user_stats_mv us ON u.id = us.user_id
WHERE u.status = 'active'
  AND us.period_start >= '2024-01-01'
ORDER BY us.total_spent DESC
LIMIT 50;`;

export function DemoSimulation() {
  const [step, setStep] = useState<DemoStep>("intro");
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [analysisProgress, setAnalysisProgress] = useState(0);

  // Auto-advance through steps when playing
  useEffect(() => {
    if (!isPlaying) return;

    const stepTimings: Record<DemoStep, number> = {
      "intro": 2000,
      "bad-query": 3000,
      "executing-bad": 4000,
      "bad-results": 3000,
      "agent-analyzing": 4000,
      "suggestions": 4000,
      "optimization": 3000,
      "good-query": 3000,
      "executing-good": 2000,
      "good-results": 3000,
      "comparison": 5000,
      "complete": 0
    };

    const timing = stepTimings[step];
    if (timing === 0) {
      setIsPlaying(false);
      return;
    }

    const timer = setTimeout(() => {
      const steps: DemoStep[] = [
        "intro", "bad-query", "executing-bad", "bad-results",
        "agent-analyzing", "suggestions", "optimization",
        "good-query", "executing-good", "good-results",
        "comparison", "complete"
      ];
      const currentIndex = steps.indexOf(step);
      if (currentIndex < steps.length - 1) {
        setStep(steps[currentIndex + 1]);
      } else {
        setIsPlaying(false);
      }
    }, timing);

    return () => clearTimeout(timer);
  }, [isPlaying, step]);

  // Progress bar animation
  useEffect(() => {
    if (!isPlaying) return;
    
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) return 0;
        return prev + 1;
      });
    }, 50);

    return () => clearInterval(interval);
  }, [isPlaying]);

  // Analysis progress animation
  useEffect(() => {
    if (step === "agent-analyzing" && isPlaying) {
      const interval = setInterval(() => {
        setAnalysisProgress(prev => {
          if (prev >= 100) return 100;
          return prev + 2;
        });
      }, 50);
      return () => clearInterval(interval);
    } else {
      setAnalysisProgress(0);
    }
  }, [step, isPlaying]);

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setStep("intro");
    setProgress(0);
    setAnalysisProgress(0);
  };

  const renderStep = () => {
    switch (step) {
      case "intro":
        return (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex flex-col items-center justify-center min-h-[500px] text-center space-y-6"
          >
            <div className="size-20 bg-primary/10 rounded-full flex items-center justify-center">
              <Sparkles className="size-10 text-primary" />
            </div>
            <div className="space-y-2">
              <h2 className="text-3xl">OptiDB Demo</h2>
              <p className="text-lg text-muted-foreground max-w-2xl">
                Watch how OptiDB&apos;s AI agents automatically detect and optimize slow database queries
              </p>
            </div>
          </motion.div>
        );

      case "bad-query":
        return (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="space-y-4"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="size-6 text-yellow-500" />
              <h3 className="text-xl">Unoptimized Query Detected</h3>
            </div>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Product Sales Analysis Query</span>
                  <Badge variant="destructive">Slow Query</Badge>
                </CardTitle>
                <CardDescription>Multiple correlated subqueries and missing indexes</CardDescription>
              </CardHeader>
              <CardContent>
                <pre className="bg-muted p-4 rounded-lg text-sm overflow-x-auto">
                  <code>{BAD_QUERY}</code>
                </pre>
              </CardContent>
            </Card>
          </motion.div>
        );

      case "executing-bad":
        return (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            <div className="flex items-center gap-2">
              <Clock className="size-6 text-blue-500 animate-pulse" />
              <h3 className="text-xl">Executing Query...</h3>
            </div>
            <Card>
              <CardContent className="pt-6 space-y-6">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>Query Execution</span>
                    <span className="text-muted-foreground">Processing...</span>
                  </div>
                  <Progress value={75} className="h-2" />
                </div>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div className="space-y-1">
                    <p className="text-2xl text-red-600">8.7s</p>
                    <p className="text-sm text-muted-foreground">Execution Time</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-2xl text-orange-600">245K</p>
                    <p className="text-sm text-muted-foreground">Rows Scanned</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-2xl text-yellow-600">127MB</p>
                    <p className="text-sm text-muted-foreground">Memory Used</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        );

      case "bad-results":
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="size-6 text-red-500" />
              <h3 className="text-xl">Poor Performance Detected</h3>
            </div>
            <Card className="border-red-500/50">
              <CardHeader>
                <CardTitle className="text-red-600">Query Performance Issues</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-3 bg-red-50 dark:bg-red-950/20 rounded-lg border border-red-200 dark:border-red-800">
                    <p className="text-2xl text-red-600">8.7s</p>
                    <p className="text-sm">Execution Time</p>
                  </div>
                  <div className="p-3 bg-orange-50 dark:bg-orange-950/20 rounded-lg border border-orange-200 dark:border-orange-800">
                    <p className="text-2xl text-orange-600">245K</p>
                    <p className="text-sm">Rows Scanned</p>
                  </div>
                  <div className="p-3 bg-yellow-50 dark:bg-yellow-950/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
                    <p className="text-2xl text-yellow-600">3</p>
                    <p className="text-sm">Subqueries</p>
                  </div>
                  <div className="p-3 bg-red-50 dark:bg-red-950/20 rounded-lg border border-red-200 dark:border-red-800">
                    <p className="text-2xl text-red-600">127MB</p>
                    <p className="text-sm">Memory Used</p>
                  </div>
                </div>
                <div className="space-y-2 pt-4 border-t">
                  <p className="text-sm flex items-center gap-2">
                    <AlertTriangle className="size-4 text-red-500" />
                    <span>Correlated subqueries causing performance degradation</span>
                  </p>
                  <p className="text-sm flex items-center gap-2">
                    <AlertTriangle className="size-4 text-orange-500" />
                    <span>Missing indexes on frequently joined columns</span>
                  </p>
                  <p className="text-sm flex items-center gap-2">
                    <AlertTriangle className="size-4 text-yellow-500" />
                    <span>Full table scan on 245,000 rows</span>
                  </p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        );

      case "agent-analyzing":
        return (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="space-y-4"
          >
            <div className="flex items-center gap-2">
              <Bot className="size-6 text-blue-500 animate-pulse" />
              <h3 className="text-xl">AI Agent Analyzing Query...</h3>
            </div>
            <Card className="border-blue-500/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bot className="size-5 text-blue-500" />
                  Optimization Agent (Observer)
                </CardTitle>
                <CardDescription>Analyzing workload patterns and identifying optimization opportunities</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>Analysis Progress</span>
                    <span className="text-muted-foreground">{analysisProgress}%</span>
                  </div>
                  <Progress value={analysisProgress} className="h-2" />
                </div>
                <div className="space-y-3">
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 }}
                    className="flex items-start gap-2 text-sm"
                  >
                    <CheckCircle className="size-4 text-green-500 mt-0.5 shrink-0" />
                    <span>Detected correlated subquery pattern</span>
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 1 }}
                    className="flex items-start gap-2 text-sm"
                  >
                    <CheckCircle className="size-4 text-green-500 mt-0.5 shrink-0" />
                    <span>Identified missing indexes on JOIN columns</span>
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 1.5 }}
                    className="flex items-start gap-2 text-sm"
                  >
                    <CheckCircle className="size-4 text-green-500 mt-0.5 shrink-0" />
                    <span>Found materialized view opportunity for aggregations</span>
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 2 }}
                    className="flex items-start gap-2 text-sm"
                  >
                    <CheckCircle className="size-4 text-green-500 mt-0.5 shrink-0" />
                    <span>Analyzing query rewrite alternatives</span>
                  </motion.div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        );

      case "suggestions":
        return (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-4"
          >
            <div className="flex items-center gap-2">
              <Zap className="size-6 text-yellow-500" />
              <h3 className="text-xl">Optimization Suggestions Generated</h3>
            </div>
            
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="border-blue-500/50">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <Database className="size-5 text-blue-500" />
                      Composite Index Creation
                    </CardTitle>
                    <Badge variant="destructive">High Priority</Badge>
                  </div>
                  <CardDescription>Create indexes on frequently joined columns</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-green-600">85% faster</span>
                      <p className="text-muted-foreground">Expected improvement</p>
                    </div>
                    <div>
                      <span>95% confidence</span>
                      <p className="text-muted-foreground">AI confidence</p>
                    </div>
                  </div>
                  <pre className="bg-muted p-3 rounded text-xs overflow-x-auto">
                    <code>{`CREATE INDEX idx_orders_user_date ON orders(user_id, created_at);
CREATE INDEX idx_order_items_order ON order_items(order_id);`}</code>
                  </pre>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Card className="border-green-500/50">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <TrendingUp className="size-5 text-green-500" />
                      Materialized View Creation
                    </CardTitle>
                    <Badge variant="default">Medium Priority</Badge>
                  </div>
                  <CardDescription>Pre-compute user statistics for faster queries</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-green-600">92% faster</span>
                      <p className="text-muted-foreground">Expected improvement</p>
                    </div>
                    <div>
                      <span>91% confidence</span>
                      <p className="text-muted-foreground">AI confidence</p>
                    </div>
                  </div>
                  <pre className="bg-muted p-3 rounded text-xs overflow-x-auto">
                    <code>{`CREATE MATERIALIZED VIEW user_stats_mv AS
SELECT user_id, COUNT(*) as order_count, 
       SUM(total) as total_spent, ...`}</code>
                  </pre>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
            >
              <Card className="border-purple-500/50">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <Zap className="size-5 text-purple-500" />
                      Query Rewrite
                    </CardTitle>
                    <Badge variant="default">Medium Priority</Badge>
                  </div>
                  <CardDescription>Remove correlated subqueries, use JOINs instead</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-green-600">78% faster</span>
                      <p className="text-muted-foreground">Expected improvement</p>
                    </div>
                    <div>
                      <span>89% confidence</span>
                      <p className="text-muted-foreground">AI confidence</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        );

      case "optimization":
        return (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-4"
          >
            <div className="flex items-center gap-2">
              <Zap className="size-6 text-green-500 animate-pulse" />
              <h3 className="text-xl">Execution Agent Applying Optimizations...</h3>
            </div>
            <Card className="border-green-500/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="size-5 text-green-500" />
                  Execution Agent (Actor)
                </CardTitle>
                <CardDescription>Safely applying optimizations and monitoring performance</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-center gap-2 text-sm"
                >
                  <CheckCircle className="size-4 text-green-500" />
                  <span>Created composite indexes on orders and order_items tables</span>
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 }}
                  className="flex items-center gap-2 text-sm"
                >
                  <CheckCircle className="size-4 text-green-500" />
                  <span>Generated materialized view for user statistics</span>
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 1 }}
                  className="flex items-center gap-2 text-sm"
                >
                  <CheckCircle className="size-4 text-green-500" />
                  <span>Rewrote query to eliminate correlated subqueries</span>
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 1.5 }}
                  className="flex items-center gap-2 text-sm"
                >
                  <CheckCircle className="size-4 text-green-500" />
                  <span>Running benchmark tests...</span>
                </motion.div>
              </CardContent>
            </Card>
          </motion.div>
        );

      case "good-query":
        return (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="space-y-4"
          >
            <div className="flex items-center gap-2">
              <CheckCircle className="size-6 text-green-500" />
              <h3 className="text-xl">Optimized Query Generated</h3>
            </div>
            <Card className="border-green-500/50">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Optimized Product Sales Analysis</span>
                  <Badge variant="default" className="bg-green-600">Optimized</Badge>
                </CardTitle>
                <CardDescription>Leveraging indexes, materialized views, and efficient joins</CardDescription>
              </CardHeader>
              <CardContent>
                <pre className="bg-muted p-4 rounded-lg text-sm overflow-x-auto">
                  <code>{OPTIMIZED_QUERY}</code>
                </pre>
              </CardContent>
            </Card>
          </motion.div>
        );

      case "executing-good":
        return (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            <div className="flex items-center gap-2">
              <Clock className="size-6 text-green-500 animate-pulse" />
              <h3 className="text-xl">Executing Optimized Query...</h3>
            </div>
            <Card>
              <CardContent className="pt-6 space-y-6">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>Query Execution</span>
                    <span className="text-muted-foreground">Processing...</span>
                  </div>
                  <Progress value={90} className="h-2" />
                </div>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div className="space-y-1">
                    <p className="text-2xl text-green-600">0.6s</p>
                    <p className="text-sm text-muted-foreground">Execution Time</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-2xl text-green-600">142</p>
                    <p className="text-sm text-muted-foreground">Rows Scanned</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-2xl text-green-600">8MB</p>
                    <p className="text-sm text-muted-foreground">Memory Used</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        );

      case "good-results":
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4"
          >
            <div className="flex items-center gap-2">
              <CheckCircle className="size-6 text-green-500" />
              <h3 className="text-xl">Excellent Performance!</h3>
            </div>
            <Card className="border-green-500/50">
              <CardHeader>
                <CardTitle className="text-green-600">Query Performance Optimized</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-3 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-800">
                    <p className="text-2xl text-green-600">0.6s</p>
                    <p className="text-sm">Execution Time</p>
                    <p className="text-xs text-green-600">93% faster!</p>
                  </div>
                  <div className="p-3 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-800">
                    <p className="text-2xl text-green-600">142</p>
                    <p className="text-sm">Rows Scanned</p>
                    <p className="text-xs text-green-600">99.9% less!</p>
                  </div>
                  <div className="p-3 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-800">
                    <p className="text-2xl text-green-600">0</p>
                    <p className="text-sm">Subqueries</p>
                    <p className="text-xs text-green-600">Eliminated!</p>
                  </div>
                  <div className="p-3 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-800">
                    <p className="text-2xl text-green-600">8MB</p>
                    <p className="text-sm">Memory Used</p>
                    <p className="text-xs text-green-600">94% less!</p>
                  </div>
                </div>
                <div className="space-y-2 pt-4 border-t">
                  <p className="text-sm flex items-center gap-2">
                    <CheckCircle className="size-4 text-green-500" />
                    <span>Using composite indexes for efficient lookups</span>
                  </p>
                  <p className="text-sm flex items-center gap-2">
                    <CheckCircle className="size-4 text-green-500" />
                    <span>Leveraging materialized view for pre-computed aggregations</span>
                  </p>
                  <p className="text-sm flex items-center gap-2">
                    <CheckCircle className="size-4 text-green-500" />
                    <span>Eliminated correlated subqueries with efficient JOIN</span>
                  </p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        );

      case "comparison":
        return (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="space-y-4"
          >
            <div className="flex items-center gap-2">
              <TrendingUp className="size-6 text-blue-500" />
              <h3 className="text-xl">Performance Comparison</h3>
            </div>
            
            <div className="grid md:grid-cols-2 gap-4">
              <Card className="border-red-500/30">
                <CardHeader>
                  <CardTitle className="text-red-600">Before Optimization</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Execution Time</span>
                      <span className="text-xl text-red-600">8.7s</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Rows Scanned</span>
                      <span className="text-xl text-red-600">245K</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Memory Used</span>
                      <span className="text-xl text-red-600">127MB</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Subqueries</span>
                      <span className="text-xl text-red-600">3</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-green-500/30">
                <CardHeader>
                  <CardTitle className="text-green-600">After Optimization</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Execution Time</span>
                      <span className="text-xl text-green-600">0.6s</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Rows Scanned</span>
                      <span className="text-xl text-green-600">142</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Memory Used</span>
                      <span className="text-xl text-green-600">8MB</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Subqueries</span>
                      <span className="text-xl text-green-600">0</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card className="bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-950/20 dark:to-blue-950/20 border-green-500">
              <CardContent className="pt-6">
                <div className="flex items-center justify-center gap-2">
                  <Sparkles className="size-6 text-green-600" />
                  <div className="text-center">
                    <p className="text-3xl text-green-600">93% Faster</p>
                    <p className="text-sm text-muted-foreground">Overall Performance Improvement</p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4 mt-6 text-center">
                  <div>
                    <p className="text-xl text-green-600">14.5x</p>
                    <p className="text-xs text-muted-foreground">Speed Increase</p>
                  </div>
                  <div>
                    <p className="text-xl text-green-600">1,726x</p>
                    <p className="text-xs text-muted-foreground">Fewer Rows</p>
                  </div>
                  <div>
                    <p className="text-xl text-green-600">16x</p>
                    <p className="text-xs text-muted-foreground">Less Memory</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        );

      case "complete":
        return (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="flex flex-col items-center justify-center min-h-[500px] text-center space-y-6"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 20 }}
              className="size-24 bg-green-500/10 rounded-full flex items-center justify-center"
            >
              <CheckCircle className="size-12 text-green-500" />
            </motion.div>
            <div className="space-y-2">
              <h2 className="text-3xl">Demo Complete!</h2>
              <p className="text-lg text-muted-foreground max-w-2xl">
                OptiDB successfully optimized the query, reducing execution time by 93% 
                and dramatically improving resource utilization
              </p>
            </div>
            <div className="flex gap-3">
              <Button onClick={handleReset} variant="outline">
                <RotateCcw className="size-4 mr-2" />
                Watch Again
              </Button>
            </div>
          </motion.div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="w-full h-full flex flex-col">
      {/* Control Bar */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="p-4 max-w-7xl mx-auto">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Button
                size="lg"
                onClick={handlePlayPause}
                className="gap-2"
              >
                {isPlaying ? (
                  <>
                    <Pause className="size-4" />
                    Pause Demo
                  </>
                ) : (
                  <>
                    <Play className="size-4" />
                    {step === "complete" ? "Restart Demo" : step === "intro" ? "Start Demo" : "Resume Demo"}
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={handleReset}
              >
                <RotateCcw className="size-4 mr-2" />
                Reset
              </Button>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Badge variant="outline" className="gap-1">
                <div className={`size-2 rounded-full ${isPlaying ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`} />
                {isPlaying ? "Playing" : "Paused"}
              </Badge>
            </div>
          </div>
          {isPlaying && (
            <div className="mt-3">
              <Progress value={progress} className="h-1" />
            </div>
          )}
        </div>
      </div>

      {/* Demo Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-4 md:p-6 max-w-7xl mx-auto">
          <AnimatePresence mode="wait">
            {renderStep()}
          </AnimatePresence>
        </div>
      </div>

      {/* Step Indicator */}
      {step !== "intro" && step !== "complete" && (
        <div className="border-t p-3 bg-muted/50">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Demo Progress</span>
              <div className="flex items-center gap-2">
                {[
                  "bad-query", "executing-bad", "bad-results",
                  "agent-analyzing", "suggestions", "optimization",
                  "good-query", "executing-good", "good-results", "comparison"
                ].map((s, i) => (
                  <div
                    key={s}
                    className={`size-2 rounded-full transition-colors ${
                      step === s
                        ? "bg-primary scale-125"
                        : ["bad-query", "executing-bad", "bad-results",
                           "agent-analyzing", "suggestions", "optimization",
                           "good-query", "executing-good", "good-results", "comparison"
                          ].indexOf(step) > i
                        ? "bg-primary/50"
                        : "bg-muted-foreground/30"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
