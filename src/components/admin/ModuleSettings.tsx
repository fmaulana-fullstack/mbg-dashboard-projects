import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MODULES, ModuleConfig } from "@/lib/modules";
import { Settings, Package, Shield, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { getSettingByKey, setSettingByKey } from "@/services/settingService";
import { useModuleLoading } from "@/hooks/useNavigationLoading";
import { ProgressLoading } from '@/components/ui/loading';

const ModuleSettings = () => {
  const [modules, setModules] = useState<Record<string, ModuleConfig>>(MODULES);
  const [hasChanges, setHasChanges] = useState(false);
  const { toast } = useToast();
  const [permissions, setPermissions] = useState<any>(null);
  const [loadingPermissions, setLoadingPermissions] = useState(false);
  const [permissionDraft, setPermissionDraft] = useState<any>(null);
  const [hasPermissionChanges, setHasPermissionChanges] = useState(false);
  const { withModuleLoading } = useModuleLoading("Module Settings");
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    async function fetchModules() {
      try {
        setProgress(10);
        await withModuleLoading(async () => {
          setProgress(30);
          const setting = await getSettingByKey("modules");
          if (setting && setting.value) {
            setModules(setting.value);
            }
          setProgress(100);
        }, "Loading module settings...");
      } catch (e: any) {
        setProgress(0);
        // Jika error 404, inisialisasi setting modules di backend
        if (e && e.message && e.message.includes("404")) {
          await withModuleLoading(async () => {
            await setSettingByKey("modules", MODULES);
            const setting = await getSettingByKey("modules");
            if (setting && setting.value) setModules(setting.value);
          }, "Initializing module settings...");
        }
        // fallback to default MODULES
      }
    }
    fetchModules();
  }, []);

  useEffect(() => {
    async function fetchPermissions() {
      setLoadingPermissions(true);
      try {
        await withModuleLoading(async () => {
          const setting = await getSettingByKey("permissions");
          if (setting && setting.value) {
            setPermissions(setting.value);
            } else {
            const defaultPerm = Object.fromEntries(
              Object.values(MODULES).map((m) => [
                m.id,
                m.permissions.map((p) => p.id),
              ])
            );
            await setSettingByKey("permissions", defaultPerm);
            setPermissions(defaultPerm);
            }
        }, "Loading permissions...");
      } catch (e: any) {
        // Jika error 404, inisialisasi default permissions ke backend
        if (e && e.message && e.message.includes("404")) {
          await withModuleLoading(async () => {
            const defaultPerm = Object.fromEntries(
              Object.values(MODULES).map((m) => [
                m.id,
                m.permissions.map((p) => p.id),
              ])
            );
            await setSettingByKey("permissions", defaultPerm);
            setPermissions(defaultPerm);
          }, "Initializing permissions...");
        } else {
          setPermissions(
            Object.fromEntries(
              Object.values(MODULES).map((m) => [
                m.id,
                m.permissions.map((p) => p.id),
              ])
            )
          );
        }
      }
      setLoadingPermissions(false);
    }
    fetchPermissions();
  }, []);

  useEffect(() => {
    setPermissionDraft(permissions);
    setHasPermissionChanges(false);
  }, [permissions]);

  const handleToggleModule = (moduleId: string) => {
    setModules((prev) => ({
      ...prev,
      [moduleId]: {
        ...prev[moduleId],
        isActive: !prev[moduleId].isActive,
      },
    }));
    setHasChanges(true);

    toast({
      title: "Module Status Changed",
      description: `Module ${modules[moduleId].name} status has been updated. Click Save to apply changes.`,
    });
  };

  const handleSaveChanges = async () => {
    await setSettingByKey("modules", modules);
    setHasChanges(false);
    toast({
      title: "Settings Saved",
      description: "Module settings have been saved successfully.",
    });
  };

  const handleResetChanges = () => {
    setModules(MODULES);
    setHasChanges(false);
    toast({
      title: "Changes Reset",
      description: "All changes have been reset to default values.",
    });
  };

  const handlePermissionChange = (
    moduleId: string,
    permId: string,
    enabled: boolean
  ) => {
    if (!permissionDraft) return;
    const updated = { ...permissionDraft };
    if (enabled) {
      if (!updated[moduleId]) updated[moduleId] = [];
      if (!updated[moduleId].includes(permId)) updated[moduleId].push(permId);
    } else {
      updated[moduleId] = (updated[moduleId] || []).filter(
        (id: string) => id !== permId
      );
    }
    setPermissionDraft(updated);
    setHasPermissionChanges(true);
  };

  const handleSavePermissionChanges = async () => {
    await setSettingByKey("permissions", permissionDraft);
    setHasPermissionChanges(false);
    setPermissions(permissionDraft);
    toast({
      title: "Permissions Saved",
      description: "Permission settings have been saved successfully.",
    });
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case "superadmin":
        return "bg-red-100 text-red-800";
      case "koperasi":
        return "bg-blue-100 text-blue-800";
      case "dapur":
        return "bg-green-100 text-green-800";
      case "supplier":
        return "bg-purple-100 text-purple-800";
      case "sekolah":
        return "bg-orange-100 text-orange-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Module & Permission Settings</h1>
        {hasChanges && (
          <div className="flex items-center space-x-2">
            <Button variant="outline" onClick={handleResetChanges}>
              Reset Changes
            </Button>
            <Button
              onClick={handleSaveChanges}
              className="flex items-center space-x-2"
            >
              <Save className="w-4 h-4" />
              <span>Save Changes</span>
            </Button>
          </div>
        )}
      </div>

      {progress > 0 && progress < 100 && <ProgressLoading progress={progress} message="Loading module settings..." className="mb-4" />}

      {hasChanges && (
        <Card className="border-orange-200 bg-orange-50">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-orange-800">Unsaved Changes</p>
                <p className="text-sm text-orange-600">
                  You have unsaved changes to module settings. Click Save to
                  apply them.
                </p>
              </div>
              <Button
                onClick={handleSaveChanges}
                className="flex items-center space-x-2"
              >
                <Save className="w-4 h-4" />
                <span>Save Now</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="modules">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="modules" className="flex items-center space-x-2">
            <Package className="w-4 h-4" />
            <span>Module Management</span>
          </TabsTrigger>
          <TabsTrigger
            value="permissions"
            className="flex items-center space-x-2"
          >
            <Shield className="w-4 h-4" />
            <span>Permission Management</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="modules">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Settings className="w-5 h-5" />
                <span>System Modules</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Module</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Allowed Roles</TableHead>
                    <TableHead>Route</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {Object.values(modules).map((module) => (
                    <TableRow key={module.id}>
                      <TableCell className="font-medium">
                        {module.name}
                      </TableCell>
                      <TableCell className="max-w-xs text-sm text-muted-foreground">
                        {module.description}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {module.requiredRoles.map((role) => (
                            <Badge key={role} className={getRoleColor(role)}>
                              {role}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-sm">
                        {module.route || "-"}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={module.isActive ? "default" : "secondary"}
                        >
                          {module.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Switch
                            checked={module.isActive}
                            onCheckedChange={() =>
                              handleToggleModule(module.id)
                            }
                          />
                          <span className="text-sm text-muted-foreground">
                            {module.isActive ? "Enabled" : "Disabled"}
                          </span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="permissions">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Shield className="w-5 h-5" />
                <span>Module Permissions</span>
              </CardTitle>
              {hasPermissionChanges && (
                <Button
                  onClick={handleSavePermissionChanges}
                  className="ml-auto mt-2"
                >
                  <Save className="w-4 h-4 mr-2" /> Save Permission Changes
                </Button>
              )}
            </CardHeader>
            <CardContent>
              {loadingPermissions ? (
                <div className="text-center py-8 text-muted-foreground">
                  Loading permissions...
                </div>
              ) : (
                <div className="space-y-6">
                  {Object.values(modules)
                    .filter((module) => module.isActive)
                    .map((module) => (
                      <div key={module.id} className="border rounded-lg p-4">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="text-lg font-semibold">
                            {module.name}
                          </h3>
                          <Badge
                            variant={module.isActive ? "default" : "secondary"}
                          >
                            {module.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                          {module.permissions.map((permission) => (
                            <div
                              key={permission.id}
                              className="flex items-center justify-between p-3 border rounded-md bg-muted/50"
                            >
                              <div>
                                <p className="font-medium text-sm">
                                  {permission.name}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {permission.description}
                                </p>
                              </div>
                              <Switch
                                checked={
                                  permissionDraft?.[module.id]?.includes(
                                    permission.id
                                  ) ?? true
                                }
                                onCheckedChange={(checked) =>
                                  handlePermissionChange(
                                    module.id,
                                    permission.id,
                                    checked
                                  )
                                }
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  {Object.values(modules).filter((module) => module.isActive)
                    .length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      <Shield className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>
                        No active modules found. Enable modules in the Module
                        Management tab to see their permissions.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ModuleSettings;
