"use client";

import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./ui/collapsible";
import { 
  Database, 
  Table, 
  Key, 
  Search, 
  ChevronRight, 
  ChevronDown, 
  Eye,
  BarChart3,
  Zap,
  RefreshCw,
  Loader2,
  AlertCircle
} from "lucide-react";

interface Column {
  column_name: string;
  data_type: string;
  is_nullable: string;
  column_default: string | null;
}

interface Index {
  indexname: string;
  indexdef: string;
}

interface TableInfo {
  table_name: string;
  columns: Column[];
  indexes: Index[];
}

interface SchemaData {
  tables: string[];
  details: Record<string, TableInfo> | null;
}

export function SchemaExplorer() {
  const [schemaData, setSchemaData] = useState<SchemaData | null>(null);
  const [tableDetails, setTableDetails] = useState<Record<string, TableInfo>>({});
  const [expandedTables, setExpandedTables] = useState<Set<string>>(new Set());
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTable, setSelectedTable] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingTable, setIsLoadingTable] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch schema on mount
  useEffect(() => {
    fetchSchema();
  }, []);

  const fetchSchema = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch("/api/schema?includeDetails=true");
      const data = await response.json();
      
      if (response.ok) {
        setSchemaData(data);
        if (data.details) {
          setTableDetails(data.details);
        }
      } else {
        setError(data.error || "Failed to fetch schema");
      }
    } catch (err) {
      setError("Failed to connect to database service");
    } finally {
      setIsLoading(false);
    }
  };

  const fetchTableDetails = useCallback(async (tableName: string) => {
    if (tableDetails[tableName]) return;
    
    setIsLoadingTable(true);
    
    try {
      const response = await fetch(`/api/schema/${tableName}`);
      const data = await response.json();
      
      if (response.ok) {
        setTableDetails(prev => ({ ...prev, [tableName]: data }));
      }
    } catch (err) {
      console.error("Failed to fetch table details:", err);
    } finally {
      setIsLoadingTable(false);
    }
  }, [tableDetails]);

  const toggleTableExpansion = (tableName: string) => {
    const newExpanded = new Set(expandedTables);
    if (newExpanded.has(tableName)) {
      newExpanded.delete(tableName);
    } else {
      newExpanded.add(tableName);
      fetchTableDetails(tableName);
    }
    setExpandedTables(newExpanded);
  };

  const handleSelectTable = (tableName: string) => {
    setSelectedTable(tableName);
    fetchTableDetails(tableName);
  };

  const filteredTables = schemaData?.tables.filter(tableName =>
    tableName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (tableDetails[tableName]?.columns.some(col => 
      col.column_name.toLowerCase().includes(searchTerm.toLowerCase())
    ))
  ) || [];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <Loader2 className="size-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading database schema...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <AlertCircle className="size-8 text-red-500 mx-auto mb-4" />
          <p className="text-red-500 font-medium mb-2">Failed to load schema</p>
          <p className="text-muted-foreground mb-4">{error}</p>
          <Button onClick={fetchSchema}>
            <RefreshCw className="size-4 mr-2" />
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full w-full">
      {/* Schema Tree */}
      <div className="w-full md:w-1/3 border-r p-4 overflow-y-auto bg-background">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Database className="size-5" />
              <h3>Schema Explorer</h3>
            </div>
            <Button variant="ghost" size="sm" onClick={fetchSchema}>
              <RefreshCw className="size-4" />
            </Button>
          </div>

          <div className="relative">
            <Search className="absolute left-2 top-2.5 size-4 text-muted-foreground" />
            <Input
              placeholder="Search tables and columns..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 py-2 font-medium">
              <Database className="size-4" />
              <span>unoptimized_db</span>
              <Badge variant="secondary" className="text-xs">
                {schemaData?.tables.length || 0} tables
              </Badge>
            </div>

            {filteredTables.map((tableName) => {
              const table = tableDetails[tableName];
              return (
                <div key={tableName} className="ml-4">
                  <Collapsible
                    open={expandedTables.has(tableName)}
                    onOpenChange={() => toggleTableExpansion(tableName)}
                  >
                    <CollapsibleTrigger className="flex items-center gap-2 py-1 hover:bg-muted rounded px-2 w-full">
                      {expandedTables.has(tableName) ? (
                        <ChevronDown className="size-3" />
                      ) : (
                        <ChevronRight className="size-3" />
                      )}
                      <Table className="size-4" />
                      <span className="flex-1 text-left">{tableName}</span>
                      {table && (
                        <Badge variant="secondary" className="text-xs">
                          {table.columns.length} cols
                        </Badge>
                      )}
                    </CollapsibleTrigger>
                    
                    <CollapsibleContent className="ml-6 space-y-1 mt-1">
                      {table ? (
                        table.columns.map((column) => (
                          <div
                            key={column.column_name}
                            className="flex items-center gap-2 py-1 px-2 text-sm hover:bg-muted rounded cursor-pointer"
                            onClick={() => handleSelectTable(tableName)}
                          >
                            {column.column_name === 'id' ? (
                              <Key className="size-3 text-yellow-500" />
                            ) : (
                              <div className="size-3" />
                            )}
                            <span className="flex-1">{column.column_name}</span>
                            <span className="text-muted-foreground text-xs">
                              {column.data_type}
                            </span>
                          </div>
                        ))
                      ) : (
                        <div className="py-2 px-2 text-sm text-muted-foreground">
                          <Loader2 className="size-3 animate-spin inline mr-2" />
                          Loading columns...
                        </div>
                      )}
                    </CollapsibleContent>
                  </Collapsible>
                </div>
              );
            })}

            {filteredTables.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">
                No tables found
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Table Details */}
      <div className="flex-1 p-4 md:p-6 overflow-y-auto bg-background">
        {selectedTable && tableDetails[selectedTable] ? (
          <TableDetails 
            table={tableDetails[selectedTable]} 
            isLoading={isLoadingTable}
          />
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
            <Database className="size-16 mb-4" />
            <h3 className="text-lg font-medium mb-2">Select a table to explore</h3>
            <p>Click on any table in the schema tree to view detailed information</p>
          </div>
        )}
      </div>
    </div>
  );
}

function TableDetails({ table, isLoading }: { table: TableInfo; isLoading: boolean }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">{table.table_name}</h2>
          <p className="text-muted-foreground">
            {table.columns.length} columns • {table.indexes.length} indexes
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Eye className="size-4 mr-2" />
            Preview Data
          </Button>
          <Button variant="outline" size="sm">
            <BarChart3 className="size-4 mr-2" />
            Analyze
          </Button>
        </div>
      </div>

      {/* Columns */}
      <Card>
        <CardHeader>
          <CardTitle>Columns</CardTitle>
          <CardDescription>Schema definition and column properties</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2">Column</th>
                  <th className="text-left py-2">Type</th>
                  <th className="text-left py-2">Nullable</th>
                  <th className="text-left py-2">Default</th>
                </tr>
              </thead>
              <tbody>
                {table.columns.map((column) => (
                  <tr key={column.column_name} className="border-b">
                    <td className="py-2 font-mono flex items-center gap-2">
                      {column.column_name === 'id' && (
                        <Key className="size-3 text-yellow-500" />
                      )}
                      {column.column_name}
                    </td>
                    <td className="py-2">{column.data_type}</td>
                    <td className="py-2">
                      <Badge variant={column.is_nullable === 'YES' ? "secondary" : "outline"}>
                        {column.is_nullable}
                      </Badge>
                    </td>
                    <td className="py-2 text-sm text-muted-foreground">
                      {column.column_default || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Indexes */}
      <Card>
        <CardHeader>
          <CardTitle>Indexes</CardTitle>
          <CardDescription>Current indexes on this table</CardDescription>
        </CardHeader>
        <CardContent>
          {table.indexes.length > 0 ? (
            <div className="space-y-2">
              {table.indexes.map((index) => (
                <div key={index.indexname} className="p-3 border rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Zap className="size-4 text-yellow-500" />
                    <span className="font-mono font-medium">{index.indexname}</span>
                  </div>
                  <code className="text-xs text-muted-foreground bg-muted p-2 rounded block overflow-x-auto">
                    {index.indexdef}
                  </code>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-center py-4">No indexes found</p>
          )}
        </CardContent>
      </Card>

      {/* AI Suggestions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="size-5 text-blue-500" />
            AI Optimization Suggestions
          </CardTitle>
          <CardDescription>OptiDB recommendations for this table</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="p-3 border rounded-lg bg-blue-50 dark:bg-blue-950/20">
              <div className="flex items-center justify-between mb-2">
                <Badge>Index Suggestion</Badge>
                <Badge variant="secondary">High Impact</Badge>
              </div>
              <p className="text-sm">
                Consider adding a composite index on frequently queried columns for better performance
              </p>
              <div className="flex gap-2 mt-3">
                <Button size="sm">Analyze</Button>
                <Button size="sm" variant="outline">Details</Button>
              </div>
            </div>

            <div className="p-3 border rounded-lg bg-green-50 dark:bg-green-950/20">
              <div className="flex items-center justify-between mb-2">
                <Badge>Query Analysis</Badge>
                <Badge variant="secondary">Medium Impact</Badge>
              </div>
              <p className="text-sm">
                Go to SQL Editor to analyze queries against this table
              </p>
              <div className="flex gap-2 mt-3">
                <Button size="sm">Open SQL Editor</Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
