"use client";

import { useState } from "react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import {
  Database,
  MessageSquare,
  Settings,
  Activity,
  Code,
  Brain,
  BarChart3,
  Video,
} from "lucide-react";
import { SchemaExplorer } from "@/components/SchemaExplorer";
import { SqlEditor } from "@/components/SqlEditor";
import { AskMode } from "@/components/AskMode";
import { AgentMode } from "@/components/AgentMode";
import { PerformanceDashboard } from "@/components/PerformanceDashboard";
import { DemoSimulation } from "@/components/DemoSimulation";

type ViewType = "schema" | "editor" | "ask" | "agent" | "performance" | "demo";

export default function Home() {
  const [currentView, setCurrentView] = useState<ViewType>("demo");

  const navigationItems = [
    { id: "demo" as const, label: "🎥 Demo Simulation", icon: Video },
    { id: "performance" as const, label: "Performance Dashboard", icon: BarChart3 },
    { id: "schema" as const, label: "Schema Explorer", icon: Database },
    { id: "editor" as const, label: "SQL Editor", icon: Code },
    { id: "ask" as const, label: "Ask Mode", icon: MessageSquare },
    { id: "agent" as const, label: "Agent Mode", icon: Brain },
  ];

  const renderCurrentView = () => {
    switch (currentView) {
      case "demo":
        return <DemoSimulation />;
      case "schema":
        return <SchemaExplorer />;
      case "editor":
        return <SqlEditor />;
      case "ask":
        return <AskMode />;
      case "agent":
        return <AgentMode />;
      case "performance":
        return <PerformanceDashboard />;
      default:
        return <DemoSimulation />;
    }
  };

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <Sidebar className="border-r">
          <SidebarContent className="flex flex-col h-full">
            <div className="p-4 border-b shrink-0">
              <div className="flex items-center gap-2">
                <div className="size-8 bg-primary rounded-lg flex items-center justify-center">
                  <Activity className="size-4 text-primary-foreground" />
                </div>
                <div className="min-w-0">
                  <h1 className="text-lg font-semibold truncate">OptiDB</h1>
                  <p className="text-sm text-muted-foreground truncate">
                    AI Database Assistant
                  </p>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              <SidebarGroup>
                <SidebarGroupLabel>Navigation</SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {navigationItems.map((item) => (
                      <SidebarMenuItem key={item.id}>
                        <SidebarMenuButton
                          onClick={() => setCurrentView(item.id)}
                          isActive={currentView === item.id}
                        >
                          <item.icon className="size-4 shrink-0" />
                          <span className="truncate">{item.label}</span>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    ))}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            </div>

            <div className="p-4 border-t shrink-0">
              <div className="flex items-center gap-2 p-2 rounded-lg bg-muted">
                <div className="size-2 rounded-full bg-green-500 shrink-0"></div>
                <span className="text-sm truncate">PostgreSQL Connected</span>
              </div>
            </div>
          </SidebarContent>
        </Sidebar>

        <main className="flex-1 flex flex-col min-w-0">
          <header className="border-b p-4 flex items-center gap-4 shrink-0 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <SidebarTrigger className="shrink-0" />
            <div className="flex-1 min-w-0">
              <h2 className="text-xl font-semibold truncate">
                {navigationItems.find((item) => item.id === currentView)?.label}
              </h2>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Settings className="size-5 text-muted-foreground cursor-pointer hover:text-foreground transition-colors" />
            </div>
          </header>

          <div className="flex-1 overflow-auto bg-background">
            {renderCurrentView()}
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}
