import React, { useEffect, useState } from "react";
import AssetDashboard from "@/components/assets/AssetDashboard";
import AssetScanOut from "@/components/assets/AssetScanOut";
import AssetScanIn from "@/components/assets/AssetScanIn";
import AssetTable from "@/components/assets/AssetTable";
import { getSekolahs } from "@/services/sekolahService";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { getAssetLogs, getAssets } from "@/services/assetService";
import { Asset } from "@/lib/db";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useModuleLoading } from "@/hooks/useNavigationLoading";

interface School {
  id: string;
  name: string;
}
interface AssetLog {
  _id: string;
  assetId: string;
  type: string;
  from: string;
  to: string;
  by: string;
  date: string;
  status: string;
  condition?: string;
}

export default function AssetManagementModule() {
  const [schools, setSchools] = useState<School[]>([]);
  const { withModuleLoading } = useModuleLoading("Asset Management");

  useEffect(() => {
    const loadSchools = async () => {
      try {
        await withModuleLoading(async () => {
          const data = await getSekolahs();
          setSchools(data.map((s) => ({ ...s, id: s._id })));
          
          }, "Loading asset data...");
      } catch (err) {
        console.error('AssetManagement: Error loading schools:', err);
      }
    };
    
    loadSchools();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-2xl font-bold">
          Asset Management <span className="text-primary">(Ompreng)</span>
        </h1>
      </div>
      <Card className="bg-white border shadow-sm">
        <CardContent className="p-6">
          <Tabs defaultValue="dashboard" className="w-full">
            <TabsList className="mb-4">
              <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
              <TabsTrigger value="scan">Scan</TabsTrigger>
              <TabsTrigger value="assets">Daftar Aset</TabsTrigger>
              <TabsTrigger value="logs">Log Aset</TabsTrigger>
            </TabsList>
            <TabsContent value="dashboard">
              <AssetDashboard />
            </TabsContent>
            <TabsContent value="scan">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="bg-white border shadow-sm">
                  <CardHeader>
                    <CardTitle className="text-base font-semibold">
                      Scan Keluar (Dapur → Sekolah)
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-4">
                    <AssetScanOut schools={schools} />
                  </CardContent>
                </Card>
                <Card className="bg-white border shadow-sm">
                  <CardHeader>
                    <CardTitle className="text-base font-semibold">
                      Scan Kembali (Sekolah → Dapur)
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-4">
                    <AssetScanIn />
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
            <TabsContent value="assets">
              <div className="p-2 md:p-0">
                <AssetTable />
              </div>
            </TabsContent>
            <TabsContent value="logs">
              <div className="p-2 md:p-0">
                <AssetLogTable />
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}

function AssetLogTable() {
  const [logs, setLogs] = React.useState<AssetLog[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [assets, setAssets] = React.useState<{
    [id: string]: { assetNumber: string; name: string };
  }>({});
  const [search, setSearch] = React.useState("");
  const { withModuleLoading } = useModuleLoading("Asset Logs");
  
  React.useEffect(() => {
    const loadAssetData = async () => {
      try {
        await withModuleLoading(async () => {
          const [logsData, assetsData] = await Promise.all([
            getAssetLogs(),
            getAssets()
          ]);
          
          setLogs(logsData);
          
          const map: { [id: string]: { assetNumber: string; name: string } } = {};
          assetsData.forEach((a) => {
            map[a._id!] = { assetNumber: a.assetNumber, name: a.name };
          });
          setAssets(map);
          
          }, "Loading asset logs...");
      } catch (err) {
        console.error('AssetLogTable: Error loading asset data:', err);
      } finally {
        setLoading(false);
      }
    };
    
    loadAssetData();
  }, []);
  // Filter logs by search
  const filteredLogs = logs.filter((log) => {
    const asset = assets[log.assetId];
    const assetNumber = asset?.assetNumber || "";
    const assetName = asset?.name || "";
    return (
      assetNumber.toLowerCase().includes(search.toLowerCase()) ||
      assetName.toLowerCase().includes(search.toLowerCase()) ||
      log.status.toLowerCase().includes(search.toLowerCase())
    );
  });
  return (
    <div className="mt-2">
      <h3 className="font-semibold mb-2 text-base">Log Aset (Riwayat Scan)</h3>
      <div className="mb-3 flex items-center gap-2">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari asset number, nama, atau status..."
          className="input w-72 border rounded px-3 py-2 text-sm"
        />
      </div>
      <div className="rounded border bg-white overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tanggal</TableHead>
              <TableHead>Asset Number</TableHead>
              <TableHead>Nama Asset</TableHead>
              <TableHead>Jenis</TableHead>
              <TableHead>Dari</TableHead>
              <TableHead>Ke</TableHead>
              <TableHead>Oleh</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Kondisi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={9} className="text-center py-4">
                  Loading...
                </TableCell>
              </TableRow>
            ) : filteredLogs.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="text-center py-4">
                  Belum ada log.
                </TableCell>
              </TableRow>
            ) : (
              filteredLogs.map((log) => {
                let rowBg = "";
                if (log.status === "Kembali") rowBg = "bg-green-50";
                else if (log.status === "Keluar") rowBg = "bg-yellow-50";
                else if (log.status === "Belum Kembali") rowBg = "bg-red-50";
                else if (log.status === "Rusak" || log.status === "Hilang")
                  rowBg = "bg-gray-100";
                const asset = assets[log.assetId] || {
                  assetNumber: "-",
                  name: "-",
                };
                return (
                  <TableRow
                    key={log._id}
                    className={`${rowBg} hover:bg-blue-50 transition-colors`}
                  >
                    <TableCell className="font-mono text-xs text-gray-500">
                      {new Date(log.date).toLocaleString()}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-gray-700">
                      {asset.assetNumber}
                    </TableCell>
                    <TableCell className="text-xs">{asset.name}</TableCell>
                    <TableCell>{log.type}</TableCell>
                    <TableCell>{log.from}</TableCell>
                    <TableCell>{log.to}</TableCell>
                    <TableCell>{log.by}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          log.status === "Kembali"
                            ? "default"
                            : log.status === "Keluar"
                            ? "secondary"
                            : log.status === "Belum Kembali"
                            ? "destructive"
                            : log.status === "Rusak" || log.status === "Hilang"
                            ? "outline"
                            : "secondary"
                        }
                      >
                        {log.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          log.condition === "Rusak"
                            ? "destructive"
                            : "secondary"
                        }
                      >
                        {log.condition || "-"}
                      </Badge>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
