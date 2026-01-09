"use client";

import { useState, useCallback } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { 
  Send, 
  Bot, 
  User, 
  Copy, 
  Code, 
  Sparkles,
  Database,
  Zap,
  FileText,
  Loader2
} from "lucide-react";

type Message = {
  id: string;
  type: "user" | "assistant";
  content: string;
  timestamp: string;
  suggestions?: string[];
  code?: string;
};

const initialMessages: Message[] = [
  {
    id: "1",
    type: "assistant",
    content: "Hello! I'm your OptiDB AI assistant. I can help you with database optimization, query analysis, schema design, and performance tuning. What would you like to know?",
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    suggestions: [
      "Analyze slow queries",
      "Suggest indexes for my tables", 
      "Help optimize a specific query",
      "Explain query execution plan"
    ]
  }
];

const quickActions = [
  {
    title: "Query Optimization",
    description: "Get suggestions to improve query performance",
    icon: Zap,
    prompt: "How can I optimize this query for better performance?"
  },
  {
    title: "Index Recommendations",
    description: "Find the best indexes for your workload",
    icon: Database,
    prompt: "What indexes should I create for my current schema?"
  },
  {
    title: "Schema Analysis",
    description: "Review and improve your database schema",
    icon: FileText,
    prompt: "Analyze my database schema and suggest improvements"
  },
  {
    title: "Performance Troubleshooting",
    description: "Debug performance issues and bottlenecks",
    icon: Sparkles,
    prompt: "My database is running slowly. How can I troubleshoot this?"
  }
];

export function AskMode() {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: "user",
      content: content.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue("");
    setIsTyping(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: content.trim(),
          context: null,
          history: messages.slice(-10).map(m => ({
            role: m.type === "user" ? "user" : "assistant",
            content: m.content
          }))
        }),
      });

      const data = await response.json();

      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        type: "assistant",
        content: data.success ? data.message : (data.error || "Sorry, I encountered an error. Please try again."),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        code: data.code || undefined,
        suggestions: data.suggestions?.length > 0 ? data.suggestions : undefined
      };

      setMessages(prev => [...prev, aiResponse]);
    } catch (error) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: "assistant",
        content: "Sorry, I'm having trouble connecting to the server. Please make sure the backend is running.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  }, [messages]);

  const handleQuickAction = (prompt: string) => {
    sendMessage(prompt);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="flex h-full w-full flex-col lg:flex-row">
      {/* Chat Area */}
      <div className="flex-1 flex flex-col min-h-0">
        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 md:space-y-6">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex gap-3 ${message.type === "user" ? "flex-row-reverse" : ""}`}
            >
              <Avatar className="size-8">
                <AvatarFallback>
                  {message.type === "user" ? (
                    <User className="size-4" />
                  ) : (
                    <Bot className="size-4" />
                  )}
                </AvatarFallback>
              </Avatar>

              <div className={`flex-1 max-w-3xl ${message.type === "user" ? "text-right" : ""}`}>
                <div
                  className={`rounded-lg p-4 ${
                    message.type === "user"
                      ? "bg-primary text-primary-foreground ml-12"
                      : "bg-muted mr-12"
                  }`}
                >
                  <div className="whitespace-pre-wrap">{message.content}</div>
                  
                  {message.code && (
                    <div className="mt-3 p-3 bg-black/10 rounded-md">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium flex items-center gap-1">
                          <Code className="size-3" />
                          SQL
                        </span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => copyToClipboard(message.code!)}
                        >
                          <Copy className="size-3" />
                        </Button>
                      </div>
                      <pre className="text-sm overflow-x-auto">
                        <code>{message.code}</code>
                      </pre>
                    </div>
                  )}

                  {message.suggestions && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {message.suggestions.map((suggestion, index) => (
                        <Button
                          key={index}
                          variant="outline"
                          size="sm"
                          onClick={() => sendMessage(suggestion)}
                          className="text-xs"
                        >
                          {suggestion}
                        </Button>
                      ))}
                    </div>
                  )}
                </div>
                
                <div className={`text-xs text-muted-foreground mt-1 ${
                  message.type === "user" ? "text-right" : "text-left"
                }`}>
                  {message.timestamp}
                </div>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex gap-3">
              <Avatar className="size-8">
                <AvatarFallback>
                  <Bot className="size-4" />
                </AvatarFallback>
              </Avatar>
              <div className="bg-muted rounded-lg p-4 mr-12">
                <div className="flex items-center gap-2">
                  <Loader2 className="size-4 animate-spin" />
                  <span className="text-sm text-muted-foreground">Thinking...</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Message Input */}
        <div className="border-t p-4">
          <div className="flex gap-2">
            <Input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask me anything about database optimization..."
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage(inputValue);
                }
              }}
              className="flex-1"
            />
            <Button
              onClick={() => sendMessage(inputValue)}
              disabled={!inputValue.trim() || isTyping}
            >
              <Send className="size-4" />
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Press Enter to send • Shift+Enter for new line
          </p>
        </div>
      </div>

      {/* Sidebar with Quick Actions */}
      <div className="w-full lg:w-80 border-l border-t lg:border-t-0 p-4 overflow-y-auto bg-background">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="size-4 text-purple-500" />
                Quick Actions
              </CardTitle>
              <CardDescription>
                Get instant help with common database tasks
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {quickActions.map((action, index) => (
                <div
                  key={index}
                  className="p-3 border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors"
                  onClick={() => handleQuickAction(action.prompt)}
                >
                  <div className="flex items-start gap-3">
                    <action.icon className="size-5 text-primary mt-0.5" />
                    <div className="flex-1">
                      <h4 className="text-sm font-medium">{action.title}</h4>
                      <p className="text-xs text-muted-foreground mt-1">
                        {action.description}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Topics</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {[
                "Index optimization strategies",
                "Query performance analysis", 
                "Schema design patterns",
                "Materialized view benefits"
              ].map((topic, index) => (
                <div
                  key={index}
                  className="p-2 text-sm border rounded cursor-pointer hover:bg-muted/50"
                  onClick={() => sendMessage(`Tell me about ${topic}`)}
                >
                  {topic}
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Tips</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>• Be specific about your database schema and queries</p>
                <p>• Share error messages for better troubleshooting</p>
                <p>• Ask about best practices for your use case</p>
                <p>• Request explanations for complex concepts</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
