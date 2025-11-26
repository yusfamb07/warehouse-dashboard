"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Area,
  AreaChart,
} from "recharts";
import {
  Package,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  DollarSign,
  Activity,
  Clock,
  CheckCircle,
} from "lucide-react";
import {
  DataManager,
  type Item,
  type Transaction,
  type StockOpname,
} from "@/lib/data";

interface DashboardStats {
  totalItems: number;
  lowStockItems: number;
  totalValue: number;
  pendingOpnames: number;
  todayTransactions: number;
  inboundTotal: number;
  outboundTotal: number;
  stockAccuracy: number;
}

interface ChartData {
  name: string;
  value: number;
  color?: string;
}

interface InventorySummaryRow {
  itemId: string;
  namaBarang: string;
  jenisBarang: string;
  warna: string;
  ukuran: string;
  jumlah: number;
  satuan: string;
  hasilSO: {
    inbound: number;
    outbound: number;
    sisaStok: number;
  };
  monthlyData: {
    [month: string]: {
      inbound: number;
      outbound: number;
      eom: number;
    };
  };
}

export function AnalyticsDashboard() {
  const [items, setItems] = useState<Item[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [stockOpnames, setStockOpnames] = useState<StockOpname[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    totalItems: 0,
    lowStockItems: 0,
    totalValue: 0,
    pendingOpnames: 0,
    todayTransactions: 0,
    inboundTotal: 0,
    outboundTotal: 0,
    stockAccuracy: 0,
  });
  const [timeRange, setTimeRange] = useState("7d");
  const [inventorySummary, setInventorySummary] = useState<
    InventorySummaryRow[]
  >([]);

  useEffect(() => {
    const itemsData = DataManager.getItems();
    const transactionsData = DataManager.getTransactions();
    const stockOpnamesData = DataManager.getStockOpnames();

    setItems(itemsData);
    setTransactions(transactionsData);
    setStockOpnames(stockOpnamesData);

    const lowStockItems = itemsData.filter(
      (item) => item.currentStock <= item.minStock
    );
    const totalValue = itemsData.reduce(
      (sum, item) => sum + item.currentStock * item.price,
      0
    );
    const pendingOpnames = stockOpnamesData.filter(
      (so) => so.status === "pending"
    ).length;

    const today = new Date();
    const todayTransactions = transactionsData.filter((t) => {
      const transactionDate = new Date(t.createdAt);
      return transactionDate.toDateString() === today.toDateString();
    }).length;

    const inboundTotal = transactionsData
      .filter((t) => t.type === "inbound")
      .reduce((sum, t) => sum + t.quantity, 0);

    const outboundTotal = transactionsData
      .filter((t) => t.type === "outbound")
      .reduce((sum, t) => sum + t.quantity, 0);

    const stockAccuracy =
      stockOpnamesData.length > 0
        ? Math.round(
            (stockOpnamesData.filter((so) => so.difference === 0).length /
              stockOpnamesData.length) *
              100
          )
        : 100;

    setStats({
      totalItems: itemsData.length,
      lowStockItems: lowStockItems.length,
      totalValue,
      pendingOpnames,
      todayTransactions,
      inboundTotal,
      outboundTotal,
      stockAccuracy,
    });

    const summaryData: InventorySummaryRow[] = itemsData.map((item) => {
      const itemTransactions = transactionsData.filter(
        (t) => t.itemId === item.id
      );
      const itemStockOpnames = stockOpnamesData.filter(
        (so) => so.itemId === item.id && so.status === "approved"
      );

      const latestSO =
        itemStockOpnames.length > 0
          ? itemStockOpnames[0].physicalStock
          : item.currentStock;

      const totalInbound = itemTransactions
        .filter((t) => t.type === "inbound")
        .reduce((sum, t) => sum + t.quantity, 0);
      const totalOutbound = itemTransactions
        .filter((t) => t.type === "outbound")
        .reduce((sum, t) => sum + t.quantity, 0);

      const monthlyData: {
        [month: string]: { inbound: number; outbound: number; eom: number };
      } = {};
      const months = [
        "Agustus",
        "September",
        "Oktober",
        "November",
        "Desember",
        "Januari",
      ];

      months.forEach((month, index) => {
        const monthDate = new Date();
        monthDate.setMonth(monthDate.getMonth() - (months.length - 1 - index));

        const monthTransactions = itemTransactions.filter((t) => {
          const transactionDate = new Date(t.createdAt);
          return (
            transactionDate.getMonth() === monthDate.getMonth() &&
            transactionDate.getFullYear() === monthDate.getFullYear()
          );
        });

        const monthInbound = monthTransactions
          .filter((t) => t.type === "inbound")
          .reduce((sum, t) => sum + t.quantity, 0);
        const monthOutbound = monthTransactions
          .filter((t) => t.type === "outbound")
          .reduce((sum, t) => sum + t.quantity, 0);

        const eom = latestSO + monthInbound - monthOutbound;

        monthlyData[month] = {
          inbound: monthInbound,
          outbound: monthOutbound,
          eom: Math.max(0, eom),
        };
      });

      return {
        itemId: item.id,
        namaBarang: item.name,
        jenisBarang: item.jenisBarang,
        warna: item.warna,
        ukuran: item.ukuran,
        jumlah: item.jumlah,
        satuan: item.satuan,
        hasilSO: {
          inbound: totalInbound,
          outbound: totalOutbound,
          sisaStok: latestSO,
        },
        monthlyData,
      };
    });

    setInventorySummary(summaryData);
  }, []);

  const categoryData: ChartData[] = items.reduce((acc, item) => {
    const existing = acc.find((cat) => cat.name === item.category);
    if (existing) {
      existing.value += item.currentStock;
    } else {
      acc.push({ name: item.category, value: item.currentStock });
    }
    return acc;
  }, [] as ChartData[]);

  const stockStatusData: ChartData[] = [
    {
      name: "Normal Stock",
      value: items.filter(
        (item) =>
          item.currentStock > item.minStock && item.currentStock < item.maxStock
      ).length,
      color: "#10B981",
    },
    {
      name: "Low Stock",
      value: items.filter((item) => item.currentStock <= item.minStock).length,
      color: "#EF4444",
    },
    {
      name: "Overstock",
      value: items.filter((item) => item.currentStock >= item.maxStock).length,
      color: "#F59E0B",
    },
  ];

  const transactionTrendData = transactions
    .slice(0, 7)
    .reverse()
    .map((t) => ({
      date: t.createdAt.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      }),
      inbound: t.type === "inbound" ? t.quantity : 0,
      outbound: t.type === "outbound" ? t.quantity : 0,
    }));

  const topItemsData = items
    .sort((a, b) => b.currentStock * b.price - a.currentStock * a.price)
    .slice(0, 5)
    .map((item) => ({
      name: item.name,
      value: item.currentStock * item.price,
      stock: item.currentStock,
    }));

  const COLORS = ["#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6"];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Warehouse Dashboard</h1>
          <p className="text-muted-foreground">
            Overview of your inventory and operations
          </p>
        </div>
        <Select value={timeRange} onValueChange={setTimeRange}>
          <SelectTrigger className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7d">Last 7 days</SelectItem>
            <SelectItem value="30d">Last 30 days</SelectItem>
            <SelectItem value="90d">Last 90 days</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border-l-4 border-l-blue-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-foreground">
              Total Items
            </CardTitle>
            <div className="h-10 w-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
              <Package className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">
              {stats.totalItems}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Active inventory items
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-red-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-foreground">
              Low Stock Alert
            </CardTitle>
            <div className="h-10 w-10 rounded-lg bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
              <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">
              {stats.lowStockItems}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Items need restocking
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-emerald-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-foreground">
              Total Inventory Value
            </CardTitle>
            <div className="h-10 w-10 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
              <DollarSign className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">
              Rp {stats.totalValue.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Current stock value
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-foreground">
              Stock Accuracy
            </CardTitle>
            <div className="h-10 w-10 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
              <CheckCircle className="h-5 w-5 text-purple-600 dark:text-purple-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">
              {stats.stockAccuracy}%
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Physical vs system match
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Today's Transactions
            </CardTitle>
            <Activity className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold">{stats.todayTransactions}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Pending Approvals
            </CardTitle>
            <Clock className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-yellow-600">
              {stats.pendingOpnames}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Inbound</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-green-600">
              {stats.inboundTotal} pcs
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Outbound
            </CardTitle>
            <TrendingDown className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-red-600">
              {stats.outboundTotal} pcs
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Inventory Summary Report</CardTitle>
          <CardDescription>
            Monthly and yearly inventory movement summary with stock opname
            results
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead rowSpan={2} className="border-r">
                    NAMA BARANG
                  </TableHead>
                  <TableHead rowSpan={2} className="border-r">
                    JENIS BARANG
                  </TableHead>
                  <TableHead rowSpan={2} className="border-r">
                    WARNA
                  </TableHead>
                  <TableHead rowSpan={2} className="border-r">
                    UKURAN
                  </TableHead>
                  <TableHead rowSpan={2} className="border-r">
                    JUMLAH
                  </TableHead>
                  <TableHead
                    colSpan={4}
                    className="text-center border-r bg-red-50"
                  >
                    Hasil SO
                  </TableHead>
                  <TableHead
                    colSpan={3}
                    className="text-center border-r bg-blue-50"
                  >
                    SUMMARY
                  </TableHead>
                  <TableHead
                    colSpan={3}
                    className="text-center border-r bg-green-50"
                  >
                    Agustus
                  </TableHead>
                  <TableHead colSpan={3} className="text-center bg-yellow-50">
                    September
                  </TableHead>
                </TableRow>
                <TableRow>
                  <TableHead className="text-center border-r">
                    Inbound
                  </TableHead>
                  <TableHead className="text-center border-r">
                    Outbound
                  </TableHead>
                  <TableHead className="text-center border-r">
                    Sisa Stok
                  </TableHead>
                  <TableHead className="text-center border-r">UOM</TableHead>
                  <TableHead className="text-center border-r">
                    Inbound
                  </TableHead>
                  <TableHead className="text-center border-r">
                    Outbound
                  </TableHead>
                  <TableHead className="text-center border-r font-medium">
                    EOM
                  </TableHead>
                  <TableHead className="text-center border-r">
                    Inbound
                  </TableHead>
                  <TableHead className="text-center border-r">
                    Outbound
                  </TableHead>
                  <TableHead className="text-center border-r font-medium">
                    EOM
                  </TableHead>
                  <TableHead className="text-center border-r">
                    Inbound
                  </TableHead>
                  <TableHead className="text-center border-r">
                    Outbound
                  </TableHead>
                  <TableHead className="text-center font-medium">EOM</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {inventorySummary.map((row) => (
                  <TableRow key={row.itemId}>
                    <TableCell className="font-medium border-r">
                      {row.namaBarang}
                    </TableCell>
                    <TableCell className="border-r">
                      {row.jenisBarang}
                    </TableCell>
                    <TableCell className="border-r">{row.warna}</TableCell>
                    <TableCell className="border-r">{row.ukuran}</TableCell>
                    <TableCell className="border-r text-right">
                      {row.jumlah.toLocaleString()}
                    </TableCell>
                    <TableCell className="border-r text-right">
                      {row.hasilSO.inbound}
                    </TableCell>
                    <TableCell className="border-r text-right">
                      {row.hasilSO.outbound}
                    </TableCell>
                    <TableCell className="border-r text-right font-medium">
                      {row.hasilSO.sisaStok}
                    </TableCell>
                    <TableCell className="border-r text-center">
                      {row.satuan}
                    </TableCell>
                    <TableCell className="border-r text-right">
                      {row.hasilSO.inbound}
                    </TableCell>
                    <TableCell className="border-r text-right">
                      {row.hasilSO.outbound}
                    </TableCell>
                    <TableCell className="border-r text-right font-medium">
                      {row.hasilSO.sisaStok}
                    </TableCell>
                    <TableCell className="border-r text-right">
                      {row.monthlyData.Agustus?.inbound || 0}
                    </TableCell>
                    <TableCell className="border-r text-right">
                      {row.monthlyData.Agustus?.outbound || 0}
                    </TableCell>
                    <TableCell className="border-r text-right font-medium">
                      {row.monthlyData.Agustus?.eom || 0}
                    </TableCell>
                    <TableCell className="border-r text-right">
                      {row.monthlyData.September?.inbound || 0}
                    </TableCell>
                    <TableCell className="border-r text-right">
                      {row.monthlyData.September?.outbound || 0}
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {row.monthlyData.September?.eom || 0}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Stock Status Distribution</CardTitle>
            <CardDescription>
              Current stock levels across all items
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={stockStatusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={120}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {stockStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex justify-center space-x-4 mt-4">
              {stockStatusData.map((entry, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: entry.color }}
                  />
                  <span className="text-sm">
                    {entry.name}: {entry.value}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Inventory by Category</CardTitle>
            <CardDescription>
              Stock quantity distribution by category
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#3B82F6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Transaction Trends</CardTitle>
            <CardDescription>
              Recent inbound and outbound transaction quantities
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={transactionTrendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip formatter={(value) => `${Number(value)} pcs`} />
                <Area
                  type="monotone"
                  dataKey="inbound"
                  stackId="1"
                  stroke="#10B981"
                  fill="#10B981"
                  fillOpacity={0.6}
                />
                <Area
                  type="monotone"
                  dataKey="outbound"
                  stackId="2"
                  stroke="#EF4444"
                  fill="#EF4444"
                  fillOpacity={0.6}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top Items by Value</CardTitle>
            <CardDescription>Highest value items in inventory</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topItemsData.map((item, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                      <span className="text-sm font-medium text-blue-600">
                        {index + 1}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium">{item.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {item.stock} units
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">
                      Rp {item.value.toLocaleString()}
                    </p>
                    <Progress
                      value={(item.value / topItemsData[0].value) * 100}
                      className="w-20 h-2 mt-1"
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {stats.lowStockItems > 0 && (
        <Card className="border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="text-red-800 flex items-center">
              <AlertTriangle className="mr-2 h-5 w-5" />
              Low Stock Alert
            </CardTitle>
            <CardDescription className="text-red-700">
              The following items need immediate restocking
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {items
                .filter((item) => item.currentStock <= item.minStock)
                .slice(0, 6)
                .map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-3 bg-white rounded-lg"
                  >
                    <div>
                      <p className="font-medium">{item.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {item.code}
                      </p>
                    </div>
                    <div className="text-right">
                      <Badge variant="destructive">
                        {item.currentStock} / {item.minStock}
                      </Badge>
                    </div>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
