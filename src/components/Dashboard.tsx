import React from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  ShoppingCart,
  Package,
  Truck,
  Factory,
  TrendingUp,
  AlertTriangle,
  BarChart3,
  Users,
  Building2,
  Settings,
} from "lucide-react";
import { MODULES } from "@/lib/modules";
import { navigateTo } from "@/utils/routeUtils";
import { useGlobalLoading } from "@/contexts/GlobalLoadingContext";
import { useEffect, useState } from "react";
import DapurDashboard from "./dashboard/DapurDashboard";
import KoperasiDashboard from "./dashboard/KoperasiDashboard";
import SupplierDashboard from "./dashboard/SupplierDashboard";
import SuperAdminDashboard from "./dashboard/SuperAdminDashboard";
import AhliGiziDashboard from "./dashboard/AhliGiziDashboard";

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { startLoading, stopLoading } = useGlobalLoading();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    startLoading('Loading Dashboard...', 'overlay');
    
    // Simple loading without progress bar
    const timer = setTimeout(() => {
      setLoading(false);
      stopLoading();
    }, 500);
    return () => clearTimeout(timer);
  }, [startLoading, stopLoading]);

  // Function to handle navigation when a quick action button is clicked
  const handleQuickAction = (route: string) => {
    // Use the central navigation utility for consistent behavior
    navigateTo(navigate, route, {
      source: "quickAction",
      replace: false,
    });
  };

  const dashboardData = {
    koperasi: {
      title: "Dashboard Koperasi",
      description: "Overview manajemen pusat",
      stats: [
        {
          title: "Purchase Orders",
          value: "23",
          icon: ShoppingCart,
          color: "text-blue-600",
        },
        {
          title: "Sales Orders",
          value: "45",
          icon: Truck,
          color: "text-green-600",
        },
        {
          title: "Total Inventory",
          value: "1,234",
          icon: Package,
          color: "text-purple-600",
        },
        {
          title: "Low Stock Alert",
          value: "8",
          icon: AlertTriangle,
          color: "text-red-600",
        },
      ],
      recentActivities: [
        "PO-2024-001 dari Dapur Jakarta dibuat",
        "SO-2024-015 ke SD Negeri 1 dikirim",
        "Stock opname gudang pusat selesai",
        "Transfer stock ke Dapur Bandung",
      ],
    },
    dapur: {
      title: "Dashboard Dapur",
      description: "Operasional dapur harian",
      stats: [
        {
          title: "Purchase Requests",
          value: "5",
          icon: ShoppingCart,
          color: "text-blue-600",
        },
        {
          title: "Production Today",
          value: "12",
          icon: Factory,
          color: "text-green-600",
        },
        {
          title: "Stock Items",
          value: "89",
          icon: Package,
          color: "text-purple-600",
        },
        {
          title: "Ompreng Out",
          value: "3",
          icon: Truck,
          color: "text-orange-600",
        },
      ],
      recentActivities: [
        "PR-2024-045 untuk beras 50kg diajukan",
        "Produksi nasi gudeg 100 porsi selesai",
        "Ompreng #001 dipinjam ke SD Negeri 2",
        "Stock daging ayam hampir habis",
      ],
    },
    supplier: {
      title: "Dashboard Supplier",
      description: "Order dan pengiriman",
      stats: [
        {
          title: "Orders Pending",
          value: "7",
          icon: ShoppingCart,
          color: "text-blue-600",
        },
        {
          title: "Delivered Today",
          value: "15",
          icon: Truck,
          color: "text-green-600",
        },
        {
          title: "Revenue (Month)",
          value: "Rp 45M",
          icon: TrendingUp,
          color: "text-purple-600",
        },
        {
          title: "Products",
          value: "156",
          icon: Package,
          color: "text-orange-600",
        },
      ],
      recentActivities: [
        "PO-2024-089 dari Koperasi MBG diterima",
        "Pengiriman beras 500kg ke Dapur Jakarta",
        "Konfirmasi pembayaran Rp 12.5M",
        "Update harga daging sapi",
      ],
    },
    sekolah: {
      title: "Dashboard Sekolah",
      description: "Penerimaan makanan",
      stats: [
        {
          title: "Orders Today",
          value: "3",
          icon: ShoppingCart,
          color: "text-blue-600",
        },
        {
          title: "Students Fed",
          value: "245",
          icon: Package,
          color: "text-green-600",
        },
        {
          title: "Deliveries",
          value: "8",
          icon: Truck,
          color: "text-purple-600",
        },
        {
          title: "Menu Variations",
          value: "5",
          icon: Factory,
          color: "text-orange-600",
        },
      ],
      recentActivities: [
        "Pengiriman makanan siang tiba",
        "QR scan konfirmasi penerimaan",
        "Menu hari ini: Nasi gudeg + sayur",
        "Laporan siswa yang makan: 245/250",
      ],
    },
    superadmin: {
      title: "Dashboard Super Admin",
      description: "Overview sistem keseluruhan",
      stats: [
        {
          title: "Total Users",
          value: "45",
          icon: Package,
          color: "text-blue-600",
        },
        {
          title: "Active Entities",
          value: "12",
          icon: Factory,
          color: "text-green-600",
        },
        {
          title: "System Health",
          value: "99%",
          icon: TrendingUp,
          color: "text-purple-600",
        },
        {
          title: "Active Modules",
          value: "6",
          icon: ShoppingCart,
          color: "text-orange-600",
        },
      ],
      recentActivities: [
        'New entity "Dapur Surabaya" registered',
        'Module "Inventory" updated',
        "User role permissions updated",
        "System backup completed",
      ],
    },
  };



  // Show loading state
  if (loading) {
    return null; // GlobalLoadingOverlay will handle the loading display
  }

  // Debug user data for troubleshooting
  console.log('🔍 Dashboard Debug - User Data:', {
    role: user?.role,
    entityType: user?.entityType,
    entityId: user?.entityId,
    entityName: user?.entityName
  });

  // Additional debugging for routing logic
  console.log('🔍 Dashboard Debug - Routing Logic:', {
    userRole: user?.role || "koperasi",
    entityType: user?.entityType,
    isAkunting: user?.role === "akunting",
    isDapurRole: user?.role === "dapur" || user?.role === "ahligizi",
    isDapurEntity: user?.entityType === "dapur",
    isKoperasiRole: user?.role === "koperasi" || user?.role === "operasional",
    isKoperasiEntity: user?.entityType === "koperasi",
    isSuperadmin: user?.role === "superadmin"
  });

  // Debug exact string comparisons
  console.log('🔍 Dashboard Debug - String Comparisons:', {
    roleEqualsAkunting: user?.role === "akunting",
    roleEqualsAkuntingStrict: user?.role === "akunting",
    entityTypeEqualsKoperasi: user?.entityType === "koperasi",
    entityTypeEqualsKoperasiStrict: user?.entityType === "koperasi",
    roleLength: user?.role?.length,
    entityTypeLength: user?.entityType?.length,
    roleTrimmed: user?.role?.trim(),
    entityTypeTrimmed: user?.entityType?.trim(),
    roleCharCodes: user?.role?.split('').map(c => c.charCodeAt(0)),
    entityTypeCharCodes: user?.entityType?.split('').map(c => c.charCodeAt(0))
  });

  // Safely get dashboard data with fallback to koperasi
  const userRole = user?.role || "koperasi";
  
  const currentDashboard =
    dashboardData[userRole as keyof typeof dashboardData] ||
    dashboardData.koperasi;

  // Direct routing based on role and entityType
  console.log('🔍 Dashboard: Starting routing logic for userRole:', userRole, 'entityType:', user?.entityType);
  console.log('🔍 Dashboard: Current URL:', window.location.pathname);
  console.log('🔍 Dashboard: User object:', user);
  
  // Superadmin
  if (userRole === "superadmin") {
    console.log('🔍 Dashboard: Rendering SuperAdminDashboard');
    return <SuperAdminDashboard />;
  }

  // Force akunting koperasi to koperasi dashboard
  if (userRole === "akunting" && user?.entityType === "koperasi") {
    console.log('🔍 Dashboard: FORCE Rendering KoperasiDashboard for akunting koperasi user');
    console.log('🔍 Dashboard: User data confirmed:', { role: userRole, entityType: user?.entityType });
    return <KoperasiDashboard />;
  }

  // Force akunting dapur to dapur dashboard
  if (userRole === "akunting" && user?.entityType === "dapur") {
    console.log('🔍 Dashboard: FORCE Rendering DapurDashboard for akunting dapur user');
    console.log('🔍 Dashboard: User data confirmed:', { role: userRole, entityType: user?.entityType });
    return <DapurDashboard />;
  }

  // Force supplier to supplier dashboard
  if (user?.entityType === "supplier") {
    console.log('🔍 Dashboard: Rendering SupplierDashboard for supplier user');
    return <SupplierDashboard />;
  }

  // Debug: If akunting but entityType is not recognized
  if (userRole === "akunting") {
    console.log('🔍 Dashboard: Akunting user but entityType not recognized:', user?.entityType);
    console.log('🔍 Dashboard: Falling through to next conditions...');
  }

  // Alternative approach: Check if user is akunting and has koperasi in entityName
  if (userRole === "akunting" && user?.entityName?.toLowerCase().includes("koperasi")) {
    console.log('🔍 Dashboard: ALTERNATIVE Rendering KoperasiDashboard for akunting koperasi user (by entityName)');
    return <KoperasiDashboard />;
  }

  // Ahli Gizi users - dedicated dashboard
  if (userRole === "ahligizi") {
    console.log('🔍 Dashboard: Rendering AhliGiziDashboard for ahligizi user');
    return <AhliGiziDashboard />;
  }

  // Dapur users
  if (userRole === "dapur" || user?.entityType === "dapur") {
    console.log('🔍 Dashboard: Rendering DapurDashboard for dapur user');
    return <DapurDashboard />;
  }

  // Koperasi users
  if (userRole === "koperasi" || userRole === "operasional" || user?.entityType === "koperasi") {
    console.log('🔍 Dashboard: Rendering KoperasiDashboard for koperasi user');
    return <KoperasiDashboard />;
  }

  // Fallback: If we can't determine the user type, show koperasi dashboard
  console.log('🔍 Dashboard: Fallback to KoperasiDashboard for role:', userRole, 'entityType:', user?.entityType);
  return <KoperasiDashboard />;
 
};

export default Dashboard;
