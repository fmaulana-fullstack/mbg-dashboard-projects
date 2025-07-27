import React from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { LogOut } from "lucide-react";
import { getDapurWithParent } from "@/services/dapurService";
import { useEffect, useState } from "react";
import { SidebarTrigger } from "@/components/ui/sidebar";

export function Header() {
  const { user, logout } = useAuth();
  const [parentInfo, setParentInfo] = useState<{
    dapur: any;
    koperasi: any;
  } | null>(null);

  useEffect(() => {
    if (user?.entityType === "dapur" && user.entityId) {
      getDapurWithParent(user.entityId).then((res) => {
        if (res) setParentInfo(res);
      }).catch((error) => {
        console.error("Error getting dapur parent info:", error);
      });
    }
  }, [user]);

  // Log setiap render
  // Tampilkan loading/error jika parentInfo null
  let headerInfo = user?.entityName;
  if (user?.entityType === "dapur") {
    if (parentInfo === null) {
      headerInfo = "Memuat info koperasi induk...";
    } else if (parentInfo?.koperasi) {
      headerInfo = `Dapur: ${user.entityName} | Koperasi Induk: ${
        parentInfo.koperasi?.name || "-"
      }`;
    } else {
      headerInfo = `Dapur: ${user.entityName} | Koperasi Induk: Tidak ditemukan`;
    }
  }

  return (
    <header className="border-b border-border bg-card/50 backdrop-blur-sm">
      <div className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center space-x-4">
          {/* Mobile Menu Button */}
          <SidebarTrigger className="md:hidden" />
          
          <div>
            <h1 className="font-semibold text-foreground">MBG ERP System</h1>
            <p className="text-sm text-muted-foreground">{headerInfo}</p>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <span className="text-sm text-muted-foreground">
            Welcome, {user?.name}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={logout}
            className="flex items-center space-x-2"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
