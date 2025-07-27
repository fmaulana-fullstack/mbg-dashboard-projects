import React, { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { getModulesForEntityRole, getModulesForRoleFallback } from "@/lib/modules";
import {
  Home,
  ShoppingCart,
  Package,
  Warehouse,
  Factory,
  Truck,
  FileText,
  Users,
  Settings,
  Shield,
  Building,
  DollarSign,
  Printer,
  RefreshCcw,
  ChefHat,
  BarChart3,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { getSettingByKey } from "@/services/settingService";
import { navigateTo } from "@/utils/routeUtils";
import { usePrefetch } from "@/hooks/usePrefetch";
import { SidebarMenuButton } from "@/components/ui/sidebar";
import { UserProfile } from "@/components/UserProfile";

const iconMap: Record<string, React.ComponentType<any>> = {
  Home,
  ShoppingCart,
  Package,
  Warehouse,
  Factory,
  Truck,
  FileText,
  Users,
  Settings,
  Shield,
  Building,
  DollarSign,
  Printer,
  RefreshCcw,
  ChefHat,
  BarChart3,
};

export function AppSidebar() {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [activeModules, setActiveModules] = useState<any[]>([]);
  const [showProfile, setShowProfile] = useState(false);
  const { prefetchByModule } = usePrefetch();

  useEffect(() => {
    if (user) {
      // Coba getModulesForEntityRole dulu, jika kosong gunakan fallback
      let modules = getModulesForEntityRole(user.entityType, user.role);
      
      // Jika tidak ada modul, gunakan fallback berdasarkan role saja
      if (modules.length === 0) {
        modules = getModulesForRoleFallback(user.role);
      }
      
      setActiveModules(modules);
    }
  }, [user]);

  // Handle menu hover for prefetching
  const handleMenuHover = async (moduleName: string) => {
    try {
      // Extract module name from route or use the module name directly
      const moduleKey = moduleName.toLowerCase().replace(/\s+/g, '');
      await prefetchByModule(moduleKey);
    } catch (error) {
      console.error('Error prefetching module:', error);
    }
  };

  // Handle profile click
  const handleProfileClick = () => {
    setShowProfile(true);
  };

  if (!user) return null;

  return (
    <>
      {/* Header */}
      <div className="p-6 border-b border-sidebar-border">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
            {user.role === "superadmin" ? (
              <Shield className="w-4 h-4 text-white" />
            ) : (
              <span className="text-white font-bold text-sm">MBG</span>
            )}
          </div>
          <div>
            <h2 className="font-bold text-sidebar-primary">
              {user.role === "superadmin" ? "Admin Panel" : "MBG ERP"}
            </h2>
            <p className="text-xs text-sidebar-foreground/70">
              {user.entityName}
            </p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="space-y-2">
          <h3 className="text-xs font-semibold text-sidebar-foreground/70 uppercase tracking-wider mb-4">
            {user.role === "superadmin"
              ? "Administration"
              : "Available Modules"}
          </h3>
          
          <nav className="space-y-1">
            {activeModules.map((module) => {
              const IconComponent = iconMap[module.icon] || Package;
              const isActive = location.pathname === module.route;
              
              return (
                <SidebarMenuButton
                  key={module.id}
                  onClick={() =>
                    module.route &&
                    navigateTo(navigate, module.route, {
                      source: "sidebar",
                    })
                  }
                  onMouseEnter={() => handleMenuHover(module.name)}
                  disabled={!module.route}
                  isActive={isActive}
                  className={!module.route ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
                >
                  <IconComponent className="w-3 h-3" />
                  <span>{module.name}</span>
                </SidebarMenuButton>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-sidebar-border">
        <div 
          className="flex items-center space-x-3 cursor-pointer hover:bg-sidebar-accent/50 rounded-lg p-2 transition-colors"
          onClick={handleProfileClick}
        >
          <div className="w-8 h-8 rounded-full bg-sidebar-accent flex items-center justify-center">
            <span className="font-medium text-sidebar-accent-foreground text-sm">
              {user.name.charAt(0)}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-sidebar-foreground text-sm truncate">
              {user.name}
            </p>
            <p className="text-xs text-sidebar-foreground/70 capitalize truncate">
              {user.role}
            </p>
          </div>
        </div>
      </div>

      {/* Profile Modal */}
      {showProfile && (
        <UserProfile onClose={() => setShowProfile(false)} />
      )}
    </>
  );
}
