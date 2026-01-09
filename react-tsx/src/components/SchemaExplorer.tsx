import { useState } from "react";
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
  Zap
} from "lucide-react";

const sampleSchema = {
  databases: [
    {
      name: "ecommerce_db",
      tables: [
        {
          name: "users",
          columns: [
            { name: "id", type: "SERIAL", isPrimary: true, nullable: false },
            { name: "email", type: "VARCHAR(255)", isPrimary: false, nullable: false },
            { name: "password_hash", type: "VARCHAR(255)", isPrimary: false, nullable: false },
            { name: "created_at", type: "TIMESTAMP", isPrimary: false, nullable: false },
            { name: "last_login", type: "TIMESTAMP", isPrimary: false, nullable: true },
          ],
          rowCount: 15420,
          indexes: ["users_email_idx", "users_created_at_idx"]
        },
        {
          name: "products",
          columns: [
            { name: "id", type: "SERIAL", isPrimary: true, nullable: false },
            { name: "name", type: "VARCHAR(255)", isPrimary: false, nullable: false },
            { name: "description", type: "TEXT", isPrimary: false, nullable: true },
            { name: "price", type: "DECIMAL(10,2)", isPrimary: false, nullable: false },
            { name: "category_id", type: "INTEGER", isPrimary: false, nullable: false },
            { name: "stock_quantity", type: "INTEGER", isPrimary: false, nullable: false },
            { name: "created_at", type: "TIMESTAMP", isPrimary: false, nullable: false },
          ],
          rowCount: 8934,
          indexes: ["products_category_id_idx", "products_price_idx"]
        },
        {
          name: "orders",
          columns: [
            { name: "id", type: "SERIAL", isPrimary: true, nullable: false },
            { name: "user_id", type: "INTEGER", isPrimary: false, nullable: false },
            { name: "total_amount", type: "DECIMAL(10,2)", isPrimary: false, nullable: false },
            { name: "status", type: "VARCHAR(50)", isPrimary: false, nullable: false },
            { name: "created_at", type: "TIMESTAMP", isPrimary: false, nullable: false },
            { name: "updated_at", type: "TIMESTAMP", isPrimary: false, nullable: false },
          ],
          rowCount: 45623,
          indexes: ["orders_user_id_idx", "orders_created_at_idx", "orders_status_idx"]
        },
        {
          name: "categories",
          columns: [
            { name: "id", type: "SERIAL", isPrimary: true, nullable: false },
            { name: "name", type: "VARCHAR(100)", isPrimary: false, nullable: false },
            { name: "parent_id", type: "INTEGER", isPrimary: false, nullable: true },
            { name: "active", type: "BOOLEAN", isPrimary: false, nullable: false },
          ],
          rowCount: 156,
          indexes: ["categories_parent_id_idx"]
        }
      ]
    }
  ]
};

export function SchemaExplorer() {
  const [expandedTables, setExpandedTables] = useState<Set<string>>(new Set());
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTable, setSelectedTable] = useState<string | null>(null);

  const toggleTableExpansion = (tableName: string) => {
    const newExpanded = new Set(expandedTables);
    if (newExpanded.has(tableName)) {
      newExpanded.delete(tableName);
    } else {
      newExpanded.add(tableName);
    }
    setExpandedTables(newExpanded);
  };

  const filteredTables = sampleSchema.databases[0].tables.filter(table =>
    table.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    table.columns.some(col => col.name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const getSelectedTableData = () => {
    return sampleSchema.databases[0].tables.find(table => table.name === selectedTable);
  };

  return (
    <div className="flex h-full w-full">
      {/* Schema Tree */}
      <div className="w-full md:w-1/3 border-r p-4 overflow-y-auto bg-background">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Database className="size-5" />
            <h3>Schema Explorer</h3>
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
              <span>ecommerce_db</span>
            </div>

            {filteredTables.map((table) => (
              <div key={table.name} className="ml-4">
                <Collapsible
                  open={expandedTables.has(table.name)}
                  onOpenChange={() => toggleTableExpansion(table.name)}
                >
                  <CollapsibleTrigger className="flex items-center gap-2 py-1 hover:bg-muted rounded px-2 w-full">
                    {expandedTables.has(table.name) ? (
                      <ChevronDown className="size-3" />
                    ) : (
                      <ChevronRight className="size-3" />
                    )}
                    <Table className="size-4" />
                    <span className="flex-1 text-left">{table.name}</span>
                    <Badge variant="secondary" className="text-xs">
                      {table.rowCount.toLocaleString()}
                    </Badge>
                  </CollapsibleTrigger>
                  
                  <CollapsibleContent className="ml-6 space-y-1 mt-1">
                    {table.columns.map((column) => (
                      <div
                        key={column.name}
                        className="flex items-center gap-2 py-1 px-2 text-sm hover:bg-muted rounded cursor-pointer"
                        onClick={() => setSelectedTable(table.name)}
                      >
                        {column.isPrimary ? (
                          <Key className="size-3 text-yellow-500" />
                        ) : (
                          <div className="size-3" />
                        )}
                        <span className="flex-1">{column.name}</span>
                        <span className="text-muted-foreground text-xs">
                          {column.type}
                        </span>
                      </div>
                    ))}
                  </CollapsibleContent>
                </Collapsible>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Table Details */}
      <div className="flex-1 p-4 md:p-6 overflow-y-auto bg-background">
        {selectedTable ? (
          <TableDetails table={getSelectedTableData()!} />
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

function TableDetails({ table }: { table: any }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">{table.name}</h2>
          <p className="text-muted-foreground">
            {table.rowCount.toLocaleString()} rows • {table.columns.length} columns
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
                  <th className="text-left py-2">Key</th>
                </tr>
              </thead>
              <tbody>
                {table.columns.map((column: any) => (
                  <tr key={column.name} className="border-b">
                    <td className="py-2 font-mono">{column.name}</td>
                    <td className="py-2">{column.type}</td>
                    <td className="py-2">
                      <Badge variant={column.nullable ? "secondary" : "outline"}>
                        {column.nullable ? "YES" : "NO"}
                      </Badge>
                    </td>
                    <td className="py-2">
                      {column.isPrimary && (
                        <Badge variant="default">
                          <Key className="size-3 mr-1" />
                          PRIMARY
                        </Badge>
                      )}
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
          <div className="space-y-2">
            {table.indexes.map((index: string) => (
              <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-2">
                  <Zap className="size-4 text-yellow-500" />
                  <span className="font-mono">{index}</span>
                </div>
                <Button variant="outline" size="sm">
                  Details
                </Button>
              </div>
            ))}
          </div>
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
                Consider adding a composite index on (user_id, created_at) for better query performance
              </p>
              <div className="flex gap-2 mt-3">
                <Button size="sm">Apply</Button>
                <Button size="sm" variant="outline">Details</Button>
              </div>
            </div>

            <div className="p-3 border rounded-lg bg-green-50 dark:bg-green-950/20">
              <div className="flex items-center justify-between mb-2">
                <Badge>Materialized View</Badge>
                <Badge variant="secondary">Medium Impact</Badge>
              </div>
              <p className="text-sm">
                Create materialized view for frequently accessed aggregate data
              </p>
              <div className="flex gap-2 mt-3">
                <Button size="sm">Apply</Button>
                <Button size="sm" variant="outline">Details</Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}