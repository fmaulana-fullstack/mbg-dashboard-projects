import React, { useEffect, useState } from "react";
import { getAssets } from "@/services/assetService";
import { Asset } from "@/lib/db";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function AssetTable() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    getAssets().then(setAssets);
  }, []);

  const filtered =
    filter && filter !== "ALL"
      ? assets.filter((a) => a.status === filter)
      : assets;
  const warning = assets.some(
    (a) =>
      a.status === "Keluar" ||
      a.status === "Belum Kembali" ||
      a.status === "Rusak" ||
      a.status === "Hilang"
  );

  return (
    <div>
      <div className="flex gap-2 mb-2 items-center">
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger className="w-56">
            <SelectValue placeholder="Filter Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Semua Status</SelectItem>
            <SelectItem value="Tersedia">Tersedia</SelectItem>
            <SelectItem value="Keluar">Keluar</SelectItem>
            <SelectItem value="Kembali">Kembali</SelectItem>
            <SelectItem value="Belum Kembali">Belum Kembali</SelectItem>
            <SelectItem value="Hilang">Hilang</SelectItem>
            <SelectItem value="Rusak">Rusak</SelectItem>
          </SelectContent>
        </Select>
        {warning && <Badge variant="destructive">Ada aset bermasalah!</Badge>}
      </div>
      <div className="rounded border bg-white overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Asset Number</TableHead>
              <TableHead>Nama</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Lokasi</TableHead>
              <TableHead>QR</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((a) => (
              <TableRow
                key={a.assetNumber}
                className={
                  a.status === "Keluar" ||
                  a.status === "Belum Kembali" ||
                  a.status === "Rusak" ||
                  a.status === "Hilang"
                    ? "bg-red-50"
                    : ""
                }
              >
                <TableCell className="font-mono">{a.assetNumber}</TableCell>
                <TableCell>{a.name}</TableCell>
                <TableCell>
                  <Badge
                    variant={
                      a.status === "Tersedia"
                        ? "default"
                        : a.status === "Keluar" || a.status === "Belum Kembali"
                        ? "destructive"
                        : a.status === "Rusak" || a.status === "Hilang"
                        ? "outline"
                        : "secondary"
                    }
                  >
                    {a.status}
                  </Badge>
                </TableCell>
                <TableCell>{a.currentLocation}</TableCell>
                <TableCell>
                  <span className="font-mono text-xs">{a.qrCode}</span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
