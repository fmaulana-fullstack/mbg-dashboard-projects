import React, { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { scanInAsset } from "@/services/assetService";
import { useZxing } from "react-zxing";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";

export default function AssetScanIn({ onSuccess }: { onSuccess?: () => void }) {
  const { user } = useAuth();
  const [qr, setQr] = useState("");
  const [condition, setCondition] = useState("Baik");
  const [loading, setLoading] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const { ref: zxingRef } = useZxing({
    onDecodeResult(result) {
      setQr(result.getText());
      setShowScanner(false);
    },
    onError(err) {
      const msg =
        err && typeof err === "object" && "message" in err
          ? (err as Error).message
          : "Gagal membuka kamera";
      setCameraError(msg);
    },
    constraints: { video: { facingMode: "environment" }, audio: false },
  });

  useEffect(() => {
    if (!showScanner) {
      const video = document.querySelector("video");
      if (video) video.srcObject = null;
      setCameraError(null);
    }
  }, [showScanner]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await scanInAsset({ qrCode: qr, condition, by: user?.id });
    setLoading(false);
    setQr("");
    if (onSuccess) onSuccess();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex gap-2">
        <Input
          value={qr}
          onChange={(e) => setQr(e.target.value)}
          placeholder="Scan QR Ompreng"
          className="flex-1"
        />
        <Button
          type="button"
          variant="outline"
          onClick={() => setShowScanner((v) => !v)}
        >
          {showScanner ? "Tutup Kamera" : "Scan QR"}
        </Button>
      </div>
      {showScanner && (
        <div className="mb-2 rounded border overflow-hidden">
          {cameraError ? (
            <div className="text-red-500 p-4 text-center">{cameraError}</div>
          ) : (
            <video ref={zxingRef} style={{ width: "100%" }} />
          )}
        </div>
      )}
      <Select value={condition} onValueChange={setCondition}>
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Kondisi Ompreng" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="Baik">Baik</SelectItem>
          <SelectItem value="Rusak">Rusak</SelectItem>
        </SelectContent>
      </Select>
      <Button type="submit" className="w-full" disabled={loading || !qr}>
        {loading ? "Menyimpan..." : "Scan Kembali"}
      </Button>
    </form>
  );
}
