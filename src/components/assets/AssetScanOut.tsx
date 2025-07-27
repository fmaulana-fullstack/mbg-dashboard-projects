import React, { useState, useRef, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { scanOutAsset } from "@/services/assetService";
import { useZxing } from "react-zxing";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";

export default function AssetScanOut({
  schools,
  onSuccess,
}: {
  schools: { id: string; name: string }[];
  onSuccess?: () => void;
}) {
  const { user } = useAuth();
  const [qr, setQr] = useState("");
  const [to, setTo] = useState("");
  const [loading, setLoading] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const { toast } = useToast();
  const [scanMessage, setScanMessage] = useState<string | null>(null);

  const { ref: zxingRef } = useZxing({
    onDecodeResult(result) {
      setQr(result.getText());
      setShowScanner(false);
    },
    onError(err) {
      console.error("Camera error:", err);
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
    setScanMessage(null);
    try {
      const res = await scanOutAsset({ qrCode: qr, to, by: user?.id });
      if (res && res.assetId) {
        setScanMessage("Scan keluar berhasil!");
        toast({ title: "Success", description: "Scan keluar berhasil!" });
        setQr("");
        if (onSuccess) onSuccess();
      } else {
        setScanMessage("Scan gagal: Asset tidak ditemukan atau error.");
        toast({
          title: "Error",
          description: "Scan gagal: Asset tidak ditemukan atau error.",
          variant: "destructive",
        });
      }
    } catch (err) {
      setScanMessage(
        "Scan gagal: " + (err instanceof Error ? err.message : "Unknown error")
      );
      toast({
        title: "Error",
        description:
          "Scan gagal: " +
          (err instanceof Error ? err.message : "Unknown error"),
        variant: "destructive",
      });
    }
    setLoading(false);
    setShowScanner(false);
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
            <video
              ref={zxingRef}
              style={{ width: "100%" }}
              autoPlay
              playsInline
            />
          )}
        </div>
      )}
      <Select value={to} onValueChange={setTo}>
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Pilih Sekolah" />
        </SelectTrigger>
        <SelectContent>
          {schools.map((s, idx) => (
            <SelectItem key={s.id || idx} value={s.name}>
              {s.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button type="submit" className="w-full" disabled={loading || !qr || !to}>
        {loading ? "Menyimpan..." : "Scan Keluar"}
      </Button>
      {scanMessage && (
        <div
          className={
            scanMessage.startsWith("Scan keluar berhasil")
              ? "text-green-600 text-sm mt-2"
              : "text-red-600 text-sm mt-2"
          }
        >
          {scanMessage}
        </div>
      )}
    </form>
  );
}
