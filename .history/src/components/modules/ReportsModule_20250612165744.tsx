import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Download, Printer } from "lucide-react";
import { getSalesOrders } from "@/services/salesOrderService";
import { getPurchaseOrders } from "@/services/purchaseOrderService";
import { getInventoryItems } from "@/services/inventoryItemService";
import { getStockMovements } from "@/services/stockMovementService";
import { getProducts } from "@/services/productService";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import { ChartContainer } from "@/components/ui/chart";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

// Add types for sales and purchase data
interface SalesDataItem {
  month: string;
  total: number;
  orders: number;
}
interface PurchaseDataItem {
  month: string;
  total: number;
  pr: number;
}

const ReportsModule = () => {
  const [tab, setTab] = useState("summary");
  const [date, setDate] = useState("");
  const [entity, setEntity] = useState("");

  // State data laporan
  const [salesOrders, setSalesOrders] = useState<any[]>([]);
  const [purchaseOrders, setPurchaseOrders] = useState<any[]>([]);
  const [inventory, setInventory] = useState([]);
  const [stockMovements, setStockMovements] = useState([]);
  const [products, setProducts] = useState([]);

  useEffect(() => {
    async function fetchData() {
      const [sales, purchase, inventory, movement, products] =
        await Promise.all([
          getSalesOrders(),
          getPurchaseOrders(),
          getInventoryItems(),
          getStockMovements(),
          getProducts(),
        ]);
      setSalesOrders(sales);
      setPurchaseOrders(purchase);
      setInventory(inventory);
      setStockMovements(movement);
      setProducts(products);
    }
    fetchData();
  }, []);

  // Helper: Rekap per bulan
  function groupByMonth(arr, dateKey, sumKeys = []) {
    const result = {};
    arr.forEach((item) => {
      const d = new Date(item[dateKey]);
      const month = d.toLocaleString("default", { month: "short" });
      if (!result[month])
        result[month] = {
          month,
          ...Object.fromEntries(sumKeys.map((k) => [k, 0])),
        };
      sumKeys.forEach((k) => {
        result[month][k] += item[k] || 0;
      });
      if (item.items && sumKeys.includes("orders"))
        result[month]["orders"] = (result[month]["orders"] || 0) + 1;
      if (item.items && sumKeys.includes("pr"))
        result[month]["pr"] = (result[month]["pr"] || 0) + 1;
    });
    return Object.values(result);
  }

  // Helper: parse date safely
  function safeDateString(val: any) {
    if (!val) return "-";
    const d = new Date(val);
    return isNaN(d.getTime()) ? "-" : d.toLocaleDateString();
  }

  // Sales rekap
  const salesData: SalesDataItem[] = groupByMonth(salesOrders, "orderDate", [
    "total",
    "orders",
  ]);
  // Purchase rekap
  const purchaseData: PurchaseDataItem[] = groupByMonth(
    purchaseOrders,
    "orderDate",
    ["total", "pr"]
  );
  // Inventory
  const inventoryData = inventory.map((inv) => {
    const prod = products.find((p) => p._id === inv.productId);
    return {
      product: prod?.name || inv.productId,
      stock: inv.quantity,
      unit: inv.unit,
    };
  });
  // Movement
  const movementData = stockMovements.map((mov) => {
    const prod = products.find((p) => p._id === mov.productId);
    return {
      date: mov.createdAt ? safeDateString(mov.createdAt) : "-",
      product: prod?.name || mov.productId,
      type: mov.movementType?.toUpperCase() || "-",
      qty: mov.quantity,
      unit: mov.unit,
    };
  });

  // Export Excel
  function handleExportExcel() {
    let data = [];
    let sheetName = tab;
    if (tab === "sales") data = salesData;
    else if (tab === "purchase") data = purchaseData;
    else if (tab === "inventory") data = inventoryData;
    else if (tab === "movement") data = movementData;
    else
      data = [
        {
          label: "Total Sales",
          value: salesOrders.reduce((a, b) => a + (b.total || 0), 0),
        },
        {
          label: "Total Purchase",
          value: purchaseOrders.reduce((a, b) => a + (b.total || 0), 0),
        },
        { label: "Total Orders", value: salesOrders.length },
        { label: "Total PR", value: purchaseOrders.length },
      ];
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, sheetName);
    XLSX.writeFile(wb, `report_${sheetName}.xlsx`);
  }

  // Export PDF
  function handleExportPDF() {
    const doc = new jsPDF();
    let y = 10;
    doc.text(`Report: ${tab.charAt(0).toUpperCase() + tab.slice(1)}`, 10, y);
    y += 10;
    let headers = [];
    let rows = [];
    if (tab === "sales") {
      headers = ["Bulan", "Total", "Orders"];
      rows = salesData.map((r) => [
        r.month,
        `Rp ${r.total?.toLocaleString()}`,
        r.orders || 0,
      ]);
    } else if (tab === "purchase") {
      headers = ["Bulan", "Total", "PR"];
      rows = purchaseData.map((r) => [
        r.month,
        `Rp ${r.total?.toLocaleString()}`,
        r.pr || 0,
      ]);
    } else if (tab === "inventory") {
      headers = ["Produk", "Stock", "Unit"];
      rows = inventoryData.map((r) => [r.product, r.stock, r.unit]);
    } else if (tab === "movement") {
      headers = ["Tanggal", "Produk", "Tipe", "Qty", "Unit"];
      rows = movementData.map((r) => [
        r.date,
        r.product,
        r.type,
        r.qty,
        r.unit,
      ]);
    } else {
      headers = ["Label", "Value"];
      rows = [
        [
          "Total Sales",
          `Rp ${salesOrders
            .reduce((a, b) => a + (b.total || 0), 0)
            .toLocaleString()}`,
        ],
        [
          "Total Purchase",
          `Rp ${purchaseOrders
            .reduce((a, b) => a + (b.total || 0), 0)
            .toLocaleString()}`,
        ],
        ["Total Orders", salesOrders.length],
        ["Total PR", purchaseOrders.length],
      ];
    }
    doc.autoTable({ head: [headers], body: rows, startY: y });
    doc.save(`report_${tab}.pdf`);
  }

  // Print
  function handlePrint() {
    window.print();
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Report & Analytics</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList className="mb-4">
              <TabsTrigger value="summary">Summary</TabsTrigger>
              <TabsTrigger value="sales">Sales Report</TabsTrigger>
              <TabsTrigger value="purchase">Purchase Report</TabsTrigger>
              <TabsTrigger value="inventory">Inventory Report</TabsTrigger>
              <TabsTrigger value="movement">Product Movement</TabsTrigger>
            </TabsList>

            {/* Filter */}
            <div className="flex gap-2 mb-4">
              <Input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-40"
              />
              <Select value={entity} onValueChange={setEntity}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Select Entity" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Entities</SelectItem>
                  <SelectItem value="yayasan">Yayasan</SelectItem>
                  <SelectItem value="dapur">Dapur</SelectItem>
                  <SelectItem value="supplier">Supplier</SelectItem>
                  <SelectItem value="sekolah">Sekolah</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" title="Print" onClick={handlePrint}>
                <Printer className="mr-2 h-4 w-4" />
                Print
              </Button>
              <Button
                variant="outline"
                title="Export PDF"
                onClick={handleExportPDF}
              >
                <Download className="mr-2 h-4 w-4" />
                PDF
              </Button>
              <Button
                variant="outline"
                title="Export Excel"
                onClick={handleExportExcel}
              >
                <Download className="mr-2 h-4 w-4" />
                Excel
              </Button>
            </div>

            <TabsContent value="summary">
              <div className="mb-4">Ringkasan performa bulanan:</div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                <Card className="bg-white shadow border border-gray-100 rounded-xl flex flex-col h-full p-0">
                  <CardContent className="py-4 px-5 flex flex-col gap-2">
                    <div className="text-sm text-gray-500">Total Sales</div>
                    <div className="text-xl font-bold">
                      Rp{" "}
                      {salesOrders
                        .reduce((a, b) => a + (b.total || 0), 0)
                        .toLocaleString()}
                    </div>
                  </CardContent>
                </Card>
                <Card className="bg-white shadow border border-gray-100 rounded-xl flex flex-col h-full p-0">
                  <CardContent className="py-4 px-5 flex flex-col gap-2">
                    <div className="text-sm text-gray-500">Total Purchase</div>
                    <div className="text-xl font-bold">
                      Rp{" "}
                      {purchaseOrders
                        .reduce((a, b) => a + (b.total || 0), 0)
                        .toLocaleString()}
                    </div>
                  </CardContent>
                </Card>
                <Card className="bg-white shadow border border-gray-100 rounded-xl flex flex-col h-full p-0">
                  <CardContent className="py-4 px-5 flex flex-col gap-2">
                    <div className="text-sm text-gray-500">Total Orders</div>
                    <div className="text-xl font-bold">
                      {salesOrders.length}
                    </div>
                  </CardContent>
                </Card>
                <Card className="bg-white shadow border border-gray-100 rounded-xl flex flex-col h-full p-0">
                  <CardContent className="py-4 px-5 flex flex-col gap-2">
                    <div className="text-sm text-gray-500">Total PR</div>
                    <div className="text-xl font-bold">
                      {purchaseOrders.length}
                    </div>
                  </CardContent>
                </Card>
              </div>
              {/* Chart: Monthly Sales & Purchase */}
              <div className="bg-muted rounded h-80 flex items-center justify-center text-muted-foreground">
                <ChartContainer
                  config={{
                    sales: { label: "Sales", color: "#3b82f6" },
                    purchase: { label: "Purchase", color: "#f59e42" },
                  }}
                >
                  <ResponsiveContainer
                    width="100%"
                    height={250}
                    minWidth={0}
                    minHeight={0}
                  >
                    <BarChart
                      data={salesData.map((s, i) => ({
                        month: s.month,
                        sales: s.total,
                        purchase:
                          (purchaseData[i] && purchaseData[i].total) || 0,
                      }))}
                    >
                      <XAxis dataKey="month" />
                      <YAxis tickFormatter={(v) => `Rp${v.toLocaleString()}`} />
                      <Tooltip formatter={(v) => `Rp${v.toLocaleString()}`} />
                      <Legend />
                      <Bar dataKey="sales" fill="#3b82f6" name="Sales" />
                      <Bar dataKey="purchase" fill="#f59e42" name="Purchase" />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </div>
            </TabsContent>

            <TabsContent value="sales">
              <div className="mb-2 font-semibold">Sales Report</div>
              <table className="w-full text-sm border">
                <thead>
                  <tr className="bg-muted">
                    <th>Bulan</th>
                    <th>Total</th>
                    <th>Orders</th>
                  </tr>
                </thead>
                <tbody>
                  {salesData.map((row, i) => (
                    <tr key={i} className="border-t">
                      <td>{row.month}</td>
                      <td>Rp {row.total?.toLocaleString()}</td>
                      <td>{row.orders || 0}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TabsContent>

            <TabsContent value="purchase">
              <div className="mb-2 font-semibold">Purchase Report</div>
              <table className="w-full text-sm border">
                <thead>
                  <tr className="bg-muted">
                    <th>Bulan</th>
                    <th>Total</th>
                    <th>PR</th>
                  </tr>
                </thead>
                <tbody>
                  {purchaseData.map((row, i) => (
                    <tr key={i} className="border-t">
                      <td>{row.month}</td>
                      <td>Rp {row.total?.toLocaleString()}</td>
                      <td>{row.pr || 0}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TabsContent>

            <TabsContent value="inventory">
              <div className="mb-2 font-semibold">Inventory Report</div>
              <table className="w-full text-sm border">
                <thead>
                  <tr className="bg-muted">
                    <th>Produk</th>
                    <th>Stock</th>
                    <th>Unit</th>
                  </tr>
                </thead>
                <tbody>
                  {inventoryData.map((row, i) => (
                    <tr key={i} className="border-t">
                      <td>{row.product}</td>
                      <td>{row.stock}</td>
                      <td>{row.unit}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TabsContent>

            <TabsContent value="movement">
              <div className="mb-2 font-semibold">Product Movement</div>
              <table className="w-full text-sm border">
                <thead>
                  <tr className="bg-muted">
                    <th>Tanggal</th>
                    <th>Produk</th>
                    <th>Tipe</th>
                    <th>Qty</th>
                    <th>Unit</th>
                  </tr>
                </thead>
                <tbody>
                  {movementData.map((row, i) => (
                    <tr key={i} className="border-t">
                      <td>{row.date}</td>
                      <td>{row.product}</td>
                      <td>{row.type}</td>
                      <td>{row.qty}</td>
                      <td>{row.unit}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default ReportsModule;
