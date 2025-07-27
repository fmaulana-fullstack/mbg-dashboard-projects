import React, { useEffect, useState } from "react";
import { getAssets } from "@/services/assetService";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function AssetDashboard() {
  const [assets, setAssets] = useState<any[]>([]);

  useEffect(() => {
    getAssets().then(setAssets);
  }, []);

  const count = (status: string) =>
    assets.filter((a) => a.status === status).length;

  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-4">
      <Card>
        <CardContent className="p-4 text-center">
          <div className="text-xs text-gray-500">Total Keluar</div>
          <div className="text-xl font-bold">{count("Keluar")}</div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-4 text-center">
          <div className="text-xs text-gray-500">Total Kembali</div>
          <div className="text-xl font-bold">{count("Kembali")}</div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-4 text-center">
          <div className="text-xs text-gray-500">Belum Kembali</div>
          <div className="text-xl font-bold">
            <Badge variant="destructive">{count("Belum Kembali")}</Badge>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-4 text-center">
          <div className="text-xs text-gray-500">Rusak</div>
          <div className="text-xl font-bold">
            <Badge variant="outline">{count("Rusak")}</Badge>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-4 text-center">
          <div className="text-xs text-gray-500">Hilang</div>
          <div className="text-xl font-bold">
            <Badge variant="outline">{count("Hilang")}</Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
