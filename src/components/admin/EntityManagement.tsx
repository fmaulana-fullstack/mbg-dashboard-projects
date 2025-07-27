import React, { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Plus,
  Edit,
  Trash2,
  Building,
  ChefHat,
  School,
  Users,
} from "lucide-react";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { Koperasi, Dapur, Supplier, Sekolah } from "@/lib/entities";
import {
  getKoperasis,
  createKoperasi,
  updateKoperasi,
  deleteKoperasi,
} from "@/services/koperasiService";
import {
  getDapurs,
  createDapur,
  updateDapur,
  deleteDapur,
} from "@/services/dapurService";
import {
  getSuppliers,
  createSupplier,
  updateSupplier,
  deleteSupplier,
} from "@/services/supplierService";
import {
  getSekolahs,
  createSekolah,
  updateSekolah,
  deleteSekolah,
} from "@/services/sekolahService";
import { useModuleLoading } from "@/hooks/useNavigationLoading";

const EntityManagement = () => {
  const [koperasiList, setKoperasiList] = useState<Koperasi[]>([]);
  const [dapurList, setDapurList] = useState<Dapur[]>([]);
  const [supplierList, setSupplierList] = useState<Supplier[]>([]);
  const [sekolahList, setSekolahList] = useState<Sekolah[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [activeTab, setActiveTab] = useState("koperasi");
  const { toast } = useToast();
  const { withModuleLoading } = useModuleLoading("Entity Management");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
    }, [activeTab]);

  const loadData = async () => {
    try {
      setLoading(true);
      await withModuleLoading(async () => {
        const [koperasiData, dapurData, supplierData, sekolahData] = await Promise.all([
          getKoperasis(),
          getDapurs(),
          getSuppliers(),
          getSekolahs(),
        ]);
        setKoperasiList(koperasiData);
        setDapurList(dapurData);
        setSupplierList(supplierData as Supplier[]);
        setSekolahList(sekolahData);
      }, "Loading entity data...");
    } catch (err) {
      toast({
        title: "Error",
        description: "Failed to load entity data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCreateItem = () => {
    setEditingItem(null);
    setIsFormOpen(true);
  };

  const handleEditItem = (item: any) => {
    // Always use the latest koperasi object from koperasiList (by _id)
    const latest = koperasiList.find(k => k._id === item._id) || item;
    setEditingItem({
      ...latest,
      bankAccount: latest.bankAccount || "",
      accountName: latest.accountName || "",
      bankName: latest.bankName || "",
    });
    setIsFormOpen(true);
  };

  const handleDeleteItem = async (id: string) => {
    if (activeTab === "koperasi") await deleteKoperasi(id);
    else if (activeTab === "dapur") await deleteDapur(id);
    else if (activeTab === "supplier") await deleteSupplier(id);
    else if (activeTab === "sekolah") await deleteSekolah(id);
    loadData();
    toast({
      title: "Success",
      description: "Entity deleted successfully.",
    });
  };

  const handleSubmitForm = async (formData: any) => {
    if (activeTab === "koperasi") {
      let updatedId = editingItem ? editingItem._id : undefined;
      if (editingItem) {
        await updateKoperasi(editingItem._id, formData);
        toast({
          title: "Success",
          description: "Entity updated successfully.",
        });
        // Reload koperasi data and set editingItem to latest updated koperasi
        await loadData();
        const latest = koperasiList.find(k => k._id === editingItem._id);
        if (latest) setEditingItem(latest);
      } else {
        const created = await createKoperasi(formData);
        toast({
          title: "Success",
          description: "Entity created successfully.",
        });
        // Reload koperasi data and set editingItem to latest created koperasi
        await loadData();
        const latest = koperasiList.find(k => k._id === created._id);
        if (latest) setEditingItem(latest);
      }
      setIsFormOpen(false);
      setEditingItem(null);
      return;
    } else if (activeTab === "dapur") {
      let updatedId = editingItem ? editingItem._id : undefined;
      if (editingItem) {
        await updateDapur(editingItem._id, formData);
        toast({
          title: "Success",
          description: "Entity updated successfully.",
        });
        // Reload dapur data and set editingItem to latest updated dapur
        await loadData();
        const latest = dapurList.find(d => d._id === editingItem._id);
        if (latest) setEditingItem(latest);
      } else {
        const created = await createDapur(formData);
        toast({
          title: "Success",
          description: "Entity created successfully.",
        });
        // Reload dapur data and set editingItem to latest created dapur
        await loadData();
        const latest = dapurList.find(d => d._id === created._id);
        if (latest) setEditingItem(latest);
      }
      setIsFormOpen(false);
      setEditingItem(null);
      return;
    } else if (activeTab === "supplier") {
      if (editingItem) {
        await updateSupplier(editingItem._id, formData);
        toast({
          title: "Success",
          description: "Entity updated successfully.",
        });
      } else {
        await createSupplier(formData);
        toast({
          title: "Success",
          description: "Entity created successfully.",
        });
      }
    } else if (activeTab === "sekolah") {
      let updatedId = editingItem ? editingItem._id : undefined;
      if (editingItem) {
        await updateSekolah(editingItem._id, formData);
        toast({
          title: "Success",
          description: "Entity updated successfully.",
        });
        // Reload sekolah data and set editingItem to latest updated sekolah
        await loadData();
        const latest = sekolahList.find(s => s._id === editingItem._id);
        if (latest) setEditingItem(latest);
      } else {
        const created = await createSekolah(formData);
        toast({
          title: "Success",
          description: "Entity created successfully.",
        });
        // Reload sekolah data and set editingItem to latest created sekolah
        await loadData();
        const latest = sekolahList.find(s => s._id === created._id);
        if (latest) setEditingItem(latest);
      }
      setIsFormOpen(false);
      setEditingItem(null);
      return;
    }
    loadData();
    setIsFormOpen(false);
    setEditingItem(null);
  };

  const getParentName = (item: Dapur | Sekolah, type: string) => {
    if (type === "dapur") {
      const dapur = item as Dapur;
      return (
        koperasiList.find((k) => k._id === dapur.koperasiId)?.name || "Unknown"
      );
    } else if (type === "sekolah") {
      const sekolah = item as Sekolah;
      return (
        dapurList.find((d) => d._id === sekolah.dapurId)?.name || "Unknown"
      );
    }
    return "N/A";
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Entity Management</h2>
        <p className="text-muted-foreground">
          Manage organizational entities: Koperasi, Dapur, Suppliers, and
          Schools
        </p>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-4"
      >
        <TabsList>
          <TabsTrigger value="koperasi">Koperasi</TabsTrigger>
          <TabsTrigger value="dapur">Dapur Management</TabsTrigger>
          <TabsTrigger value="supplier">Suppliers</TabsTrigger>
          <TabsTrigger value="sekolah">Sekolah Management</TabsTrigger>
        </TabsList>

        <TabsContent value="koperasi" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-semibold">Koperasi</h3>
            <Dialog
              open={isFormOpen && activeTab === "koperasi"}
              onOpenChange={setIsFormOpen}
            >
              <DialogTrigger asChild>
                <Button onClick={handleCreateItem}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Koperasi
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg overflow-y-auto max-h-[80vh]">
                <DialogHeader>
                  <DialogTitle>
                    {editingItem ? "Edit" : "Create"} Koperasi
                  </DialogTitle>
                </DialogHeader>
                <KoperasiForm
                  item={editingItem}
                  koperasiList={koperasiList}
                  onSubmit={handleSubmitForm}
                  onClose={() => setIsFormOpen(false)}
                />
              </DialogContent>
            </Dialog>
          </div>

          <Card>
            <CardContent className="pt-6">
              <div className="overflow-x-auto">
                <table className="min-w-full border text-sm">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="px-3 py-2 border text-left">Code</th>
                      <th className="px-3 py-2 border text-left">Name</th>
                      <th className="px-3 py-2 border text-left">Address</th>
                      <th className="px-3 py-2 border text-left">Director</th>
                      <th className="px-3 py-2 border text-left">Phone</th>
                      <th className="px-3 py-2 border text-left">Email</th>
                      <th className="px-3 py-2 border text-left">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      [1, 2, 3, 4, 5].map((i) => (
                        <tr key={i} className="hover:bg-gray-50">
                          <td className="px-3 py-2 border">
                            <div className="h-4 w-16 bg-gray-200 rounded animate-pulse"></div>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="h-4 w-24 bg-gray-200 rounded animate-pulse"></div>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="h-4 w-32 bg-gray-200 rounded animate-pulse"></div>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="h-4 w-20 bg-gray-200 rounded animate-pulse"></div>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="h-4 w-20 bg-gray-200 rounded animate-pulse"></div>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="h-4 w-24 bg-gray-200 rounded animate-pulse"></div>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="flex gap-2">
                              <div className="h-8 w-16 bg-gray-200 rounded animate-pulse"></div>
                              <div className="h-8 w-20 bg-gray-200 rounded animate-pulse"></div>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      koperasiList.map((koperasi) => (
                        <tr key={koperasi._id} className="hover:bg-gray-50">
                          <td className="px-3 py-2 border">
                            <div className="flex items-center gap-2">
                              {/* <Building className="h-4 w-4 text-primary" /> */}
                              <Badge variant="secondary">{koperasi.code}</Badge>
                            </div>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="font-medium">{koperasi.name}</div>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="text-sm">{koperasi.address}</div>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="text-sm">{koperasi.director}</div>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="text-sm">{koperasi.phone}</div>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="text-sm">{koperasi.email}</div>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="flex gap-2">
                              <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => handleEditItem(koperasi)}
                              >
                                <Edit className="mr-1 h-3 w-3" /> Edit
                              </Button>
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => handleDeleteItem(koperasi._id!)}
                              >
                                <Trash2 className="mr-1 h-3 w-3" /> Delete
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="dapur" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-semibold">Dapur Management</h3>
            <Dialog
              open={isFormOpen && activeTab === "dapur"}
              onOpenChange={setIsFormOpen}
            >
              <DialogTrigger asChild>
                <Button onClick={handleCreateItem}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Dapur
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>
                    {editingItem ? "Edit" : "Create"} Dapur
                  </DialogTitle>
                </DialogHeader>
                <DapurForm
                  item={editingItem}
                  koperasiList={koperasiList}
                  dapurList={dapurList}
                  onSubmit={handleSubmitForm}
                  onClose={() => setIsFormOpen(false)}
                />
              </DialogContent>
            </Dialog>
          </div>

          <Card>
            <CardContent className="pt-6">
              <div className="overflow-x-auto">
                <table className="min-w-full border text-sm">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="px-3 py-2 border text-left">Code</th>
                      <th className="px-3 py-2 border text-left">Name</th>
                      <th className="px-3 py-2 border text-left">Address</th>
                      <th className="px-3 py-2 border text-left">Phone</th>
                      <th className="px-3 py-2 border text-left">Email</th>
                      <th className="px-3 py-2 border text-left">Koperasi</th>
                      <th className="px-3 py-2 border text-left">Capacity</th>
                      <th className="px-3 py-2 border text-left">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      [1, 2, 3, 4, 5].map((i) => (
                        <tr key={i} className="hover:bg-gray-50">
                          <td className="px-3 py-2 border">
                            <div className="h-4 w-16 bg-gray-200 rounded animate-pulse"></div>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="h-4 w-24 bg-gray-200 rounded animate-pulse"></div>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="h-4 w-32 bg-gray-200 rounded animate-pulse"></div>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="h-4 w-20 bg-gray-200 rounded animate-pulse"></div>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="h-4 w-24 bg-gray-200 rounded animate-pulse"></div>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="h-4 w-20 bg-gray-200 rounded animate-pulse"></div>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="h-4 w-16 bg-gray-200 rounded animate-pulse"></div>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="flex gap-2">
                              <div className="h-8 w-16 bg-gray-200 rounded animate-pulse"></div>
                              <div className="h-8 w-20 bg-gray-200 rounded animate-pulse"></div>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      dapurList.map((dapur) => (
                        <tr key={dapur._id} className="hover:bg-gray-50">
                          <td className="px-3 py-2 border">
                            <div className="flex items-center gap-2">
                              {/* <ChefHat className="h-4 w-4 text-primary" /> */}
                              <Badge variant="secondary">{dapur.code}</Badge>
                            </div>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="font-medium">{dapur.name}</div>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="text-sm">{dapur.address}</div>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="text-sm">{dapur.phone}</div>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="text-sm">{dapur.email}</div>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="text-sm">{getParentName(dapur, "dapur")}</div>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="text-sm">{dapur.capacity} meals/day</div>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="flex gap-2">
                              <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => handleEditItem(dapur)}
                              >
                                <Edit className="mr-1 h-3 w-3" /> Edit
                              </Button>
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => handleDeleteItem(dapur._id!)}
                              >
                                <Trash2 className="mr-1 h-3 w-3" /> Delete
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="supplier" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-semibold">Suppliers</h3>
            <Dialog
              open={isFormOpen && activeTab === "supplier"}
              onOpenChange={setIsFormOpen}
            >
              <DialogTrigger asChild>
                <Button onClick={handleCreateItem}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Supplier
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>
                    {editingItem ? "Edit" : "Create"} Supplier
                  </DialogTitle>
                </DialogHeader>
                <SupplierForm
                  item={editingItem}
                  supplierList={supplierList}
                  onSubmit={handleSubmitForm}
                  onClose={() => setIsFormOpen(false)}
                />
              </DialogContent>
            </Dialog>
          </div>

          <Card>
            <CardContent className="pt-6">
              <div className="overflow-x-auto">
                <table className="min-w-full border text-sm">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="px-3 py-2 border text-left">Code</th>
                      <th className="px-3 py-2 border text-left">Name</th>
                      <th className="px-3 py-2 border text-left">Address</th>
                      <th className="px-3 py-2 border text-left">Phone</th>
                      <th className="px-3 py-2 border text-left">Email</th>
                      <th className="px-3 py-2 border text-left">Contact Person</th>
                      <th className="px-3 py-2 border text-left">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      [1, 2, 3, 4, 5].map((i) => (
                        <tr key={i} className="hover:bg-gray-50">
                          <td className="px-3 py-2 border">
                            <div className="h-4 w-16 bg-gray-200 rounded animate-pulse"></div>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="h-4 w-24 bg-gray-200 rounded animate-pulse"></div>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="h-4 w-32 bg-gray-200 rounded animate-pulse"></div>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="h-4 w-20 bg-gray-200 rounded animate-pulse"></div>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="h-4 w-24 bg-gray-200 rounded animate-pulse"></div>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="h-4 w-20 bg-gray-200 rounded animate-pulse"></div>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="flex gap-2">
                              <div className="h-8 w-16 bg-gray-200 rounded animate-pulse"></div>
                              <div className="h-8 w-20 bg-gray-200 rounded animate-pulse"></div>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      supplierList
                        .filter((supplier) => supplier.isActive !== false)
                        .map((supplier) => (
                          <tr key={supplier._id} className="hover:bg-gray-50">
                            <td className="px-3 py-2 border">
                              <div className="flex items-center gap-2">
                                {/* <Users className="h-4 w-4 text-primary" /> */}
                                <Badge variant="secondary">{supplier.code}</Badge>
                              </div>
                            </td>
                            <td className="px-3 py-2 border">
                              <div className="font-medium">{supplier.name}</div>
                            </td>
                            <td className="px-3 py-2 border">
                              <div className="text-sm">{supplier.address}</div>
                            </td>
                            <td className="px-3 py-2 border">
                              <div className="text-sm">{supplier.phone}</div>
                            </td>
                            <td className="px-3 py-2 border">
                              <div className="text-sm">{supplier.email}</div>
                            </td>
                            <td className="px-3 py-2 border">
                              <div className="text-sm">{supplier.contactPerson}</div>
                            </td>
                            <td className="px-3 py-2 border">
                              <div className="flex gap-2">
                                <Button
                                  variant="secondary"
                                  size="sm"
                                  onClick={() => handleEditItem(supplier)}
                                >
                                  <Edit className="mr-1 h-3 w-3" /> Edit
                                </Button>
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  onClick={() => handleDeleteItem(supplier._id!)}
                                >
                                  <Trash2 className="mr-1 h-3 w-3" /> Delete
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sekolah" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-semibold">Sekolah Management</h3>
            <Dialog
              open={isFormOpen && activeTab === "sekolah"}
              onOpenChange={setIsFormOpen}
            >
              <DialogTrigger asChild>
                <Button onClick={handleCreateItem}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Sekolah
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>
                    {editingItem ? "Edit" : "Create"} Sekolah
                  </DialogTitle>
                </DialogHeader>
                <SekolahForm
                  item={editingItem}
                  dapurList={dapurList}
                  sekolahList={sekolahList}
                  onSubmit={handleSubmitForm}
                  onClose={() => setIsFormOpen(false)}
                />
              </DialogContent>
            </Dialog>
          </div>

          <Card>
            <CardContent className="pt-6">
              <div className="overflow-x-auto">
                <table className="min-w-full border text-sm">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="px-3 py-2 border text-left">Code</th>
                      <th className="px-3 py-2 border text-left">Name</th>
                      <th className="px-3 py-2 border text-left">Address</th>
                      <th className="px-3 py-2 border text-left">Phone</th>
                      <th className="px-3 py-2 border text-left">Email</th>
                      <th className="px-3 py-2 border text-left">Dapur</th>
                      <th className="px-3 py-2 border text-left">Principal</th>
                      <th className="px-3 py-2 border text-left">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      [1, 2, 3, 4, 5].map((i) => (
                        <tr key={i} className="hover:bg-gray-50">
                          <td className="px-3 py-2 border">
                            <div className="h-4 w-16 bg-gray-200 rounded animate-pulse"></div>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="h-4 w-24 bg-gray-200 rounded animate-pulse"></div>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="h-4 w-32 bg-gray-200 rounded animate-pulse"></div>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="h-4 w-20 bg-gray-200 rounded animate-pulse"></div>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="h-4 w-24 bg-gray-200 rounded animate-pulse"></div>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="h-4 w-20 bg-gray-200 rounded animate-pulse"></div>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="h-4 w-20 bg-gray-200 rounded animate-pulse"></div>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="flex gap-2">
                              <div className="h-8 w-16 bg-gray-200 rounded animate-pulse"></div>
                              <div className="h-8 w-20 bg-gray-200 rounded animate-pulse"></div>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      sekolahList.map((sekolah) => (
                        <tr key={sekolah._id} className="hover:bg-gray-50">
                          <td className="px-3 py-2 border">
                            <div className="flex items-center gap-2">
                              {/* <School className="h-4 w-4 text-primary" /> */}
                              <Badge variant="secondary">{sekolah.code}</Badge>
                            </div>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="font-medium">{sekolah.name}</div>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="text-sm">{sekolah.address}</div>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="text-sm">{sekolah.phone}</div>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="text-sm">{sekolah.email}</div>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="text-sm">{getParentName(sekolah, "sekolah")}</div>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="text-sm">{sekolah.principalName}</div>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="flex gap-2">
                              <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => handleEditItem(sekolah)}
                              >
                                <Edit className="mr-1 h-3 w-3" /> Edit
                              </Button>
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => handleDeleteItem(sekolah._id!)}
                              >
                                <Trash2 className="mr-1 h-3 w-3" /> Delete
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

// Form Components
const KoperasiForm = ({ item, koperasiList = [], onSubmit, onClose }: any) => {
  const [formData, setFormData] = useState({
    code: item?.code || "",
    name: item?.name || "",
    address: item?.address || "",
    phone: item?.phone || "",
    email: item?.email || "",
    director: item?.director || "",
    description: item?.description || "",
    bankAccount: item?.bankAccount || "",
    accountName: item?.accountName || "",
    bankName: item?.bankName || "",
  });

  // Ensure formData always syncs with item prop (for edit & after update)
  React.useEffect(() => {
    setFormData({
      code: item?.code || "",
      name: item?.name || "",
      address: item?.address || "",
      phone: item?.phone || "",
      email: item?.email || "",
      director: item?.director || "",
      description: item?.description || "",
      bankAccount: item?.bankAccount || "",
      accountName: item?.accountName || "",
      bankName: item?.bankName || "",
    });
  }, [item]);

  const generateKoperasiCode = () => {
    const lastCode = koperasiList
      .map((k: any) => k.code)
      .filter(Boolean)
      .map((code: string) => parseInt(code.replace("KPR", ""), 10))
      .filter((num: number) => !isNaN(num));
    const nextNum = (lastCode.length ? Math.max(...lastCode) : 0) + 1;
    return `KPR${String(nextNum).padStart(3, "0")}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <div className="text-lg font-semibold mb-2">Informasi Koperasi</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label>Code *</Label>
            <div className="flex gap-2">
              <Input value={formData.code} onChange={e => setFormData((prev) => ({ ...prev, code: e.target.value }))} required />
              <Button type="button" onClick={() => setFormData((prev) => ({ ...prev, code: generateKoperasiCode() }))}>Auto</Button>
            </div>
          </div>
          <div>
            <Label>Name *</Label>
            <Input value={formData.name} onChange={e => setFormData((prev) => ({ ...prev, name: e.target.value }))} required />
          </div>
          <div className="md:col-span-2">
            <Label>Address *</Label>
            <Input value={formData.address} onChange={e => setFormData((prev) => ({ ...prev, address: e.target.value }))} required />
          </div>
          <div>
            <Label>Phone *</Label>
            <Input value={formData.phone} onChange={e => setFormData((prev) => ({ ...prev, phone: e.target.value }))} required />
          </div>
          <div>
            <Label>Email *</Label>
            <Input type="email" value={formData.email} onChange={e => setFormData((prev) => ({ ...prev, email: e.target.value }))} required />
          </div>
          <div className="md:col-span-2">
            <Label>Director *</Label>
            <Input value={formData.director} onChange={e => setFormData((prev) => ({ ...prev, director: e.target.value }))} required />
          </div>
          <div className="md:col-span-2">
            <Label>Description</Label>
            <Input value={formData.description} onChange={e => setFormData((prev) => ({ ...prev, description: e.target.value }))} />
          </div>
        </div>
      </div>
      <div>
        <div className="text-lg font-semibold mt-6 mb-2">Info Rekening</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label>Bank Account</Label>
            <Input value={formData.bankAccount} onChange={e => setFormData((prev) => ({ ...prev, bankAccount: e.target.value }))} />
          </div>
          <div>
            <Label>Account Name</Label>
            <Input value={formData.accountName} onChange={e => setFormData((prev) => ({ ...prev, accountName: e.target.value }))} />
          </div>
          <div className="md:col-span-2">
            <Label>Bank Name</Label>
            <Input value={formData.bankName} onChange={e => setFormData((prev) => ({ ...prev, bankName: e.target.value }))} />
          </div>
        </div>
      </div>
      <div className="flex space-x-2 pt-2">
        <Button type="submit" className="flex-1">{item ? "Update" : "Create"} Koperasi</Button>
        <Button type="button" variant="outline" onClick={onClose} className="flex-1">Cancel</Button>
      </div>
    </form>
  );
};

const DapurForm = ({
  item,
  koperasiList,
  dapurList = [],
  onSubmit,
  onClose,
}: any) => {
  const [formData, setFormData] = useState({
    code: item?.code || "",
    name: item?.name || "",
    address: item?.address || "",
    phone: item?.phone || "",
    email: item?.email || "",
    koperasiId: item?.koperasiId || "",
    capacity: item?.capacity || 1000,
    operationalHours: item?.operationalHours || "06:00-18:00",
  });

  const generateDapurCode = () => {
    const lastCode = dapurList
      .map((d: any) => d.code)
      .filter(Boolean)
      .map((code: string) => parseInt(code.replace("DPR", ""), 10))
      .filter((num: number) => !isNaN(num));
    const nextNum = (lastCode.length ? Math.max(...lastCode) : 0) + 1;
    return `DPR${String(nextNum).padStart(3, "0")}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Code *</Label>
          <div className="flex gap-2">
            <Input
              value={formData.code}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, code: e.target.value }))
              }
              required
            />
            <Button
              type="button"
              onClick={() =>
                setFormData((prev) => ({ ...prev, code: generateDapurCode() }))
              }
            >
              Auto
            </Button>
          </div>
        </div>
        <div>
          <Label>Name *</Label>
          <Input
            value={formData.name}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, name: e.target.value }))
            }
            required
          />
        </div>
      </div>

      <div>
        <Label>Koperasi *</Label>
        <Select
          value={formData.koperasiId}
          onValueChange={(value) =>
            setFormData((prev) => ({ ...prev, koperasiId: value }))
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="Select Koperasi" />
          </SelectTrigger>
          <SelectContent>
            {koperasiList.map((koperasi: any) => (
              <SelectItem key={koperasi._id} value={koperasi._id}>
                {koperasi.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label>Address *</Label>
        <Input
          value={formData.address}
          onChange={(e) =>
            setFormData((prev) => ({ ...prev, address: e.target.value }))
          }
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Phone *</Label>
          <Input
            value={formData.phone}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, phone: e.target.value }))
            }
            required
          />
        </div>
        <div>
          <Label>Email *</Label>
          <Input
            type="email"
            value={formData.email}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, email: e.target.value }))
            }
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Capacity (meals/day) *</Label>
          <Input
            type="number"
            value={formData.capacity}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                capacity: parseInt(e.target.value),
              }))
            }
            required
          />
        </div>
        <div>
          <Label>Operational Hours</Label>
          <Input
            value={formData.operationalHours}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                operationalHours: e.target.value,
              }))
            }
            placeholder="e.g., 06:00-18:00"
          />
        </div>
      </div>

      <div className="flex space-x-2">
        <Button type="submit" className="flex-1">
          {item ? "Update" : "Create"} Dapur
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          className="flex-1"
        >
          Cancel
        </Button>
      </div>
    </form>
  );
};

const SupplierForm = ({ item, supplierList = [], onSubmit, onClose }: any) => {
  const [formData, setFormData] = useState({
    code: item?.code || "",
    name: item?.name || "",
    address: item?.address || "",
    phone: item?.phone || "",
    email: item?.email || "",
    contactPerson: item?.contactPerson || "",
    paymentTerms: item?.paymentTerms || "NET 30",
    isVerified: item?.isVerified || false,
  });

  const generateSupplierCode = () => {
    const lastCode = supplierList
      .map((s: any) => s.code)
      .filter(Boolean)
      .map((code: string) => parseInt(code.replace("SUP", ""), 10))
      .filter((num: number) => !isNaN(num));
    const nextNum = (lastCode.length ? Math.max(...lastCode) : 0) + 1;
    return `SUP${String(nextNum).padStart(3, "0")}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Code *</Label>
          <div className="flex gap-2">
            <Input
              value={formData.code}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, code: e.target.value }))
              }
              required
            />
            <Button
              type="button"
              onClick={() =>
                setFormData((prev) => ({
                  ...prev,
                  code: generateSupplierCode(),
                }))
              }
            >
              Auto
            </Button>
          </div>
        </div>
        <div>
          <Label>Name *</Label>
          <Input
            value={formData.name}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, name: e.target.value }))
            }
            required
          />
        </div>
      </div>

      <div>
        <Label>Address *</Label>
        <Input
          value={formData.address}
          onChange={(e) =>
            setFormData((prev) => ({ ...prev, address: e.target.value }))
          }
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Phone *</Label>
          <Input
            value={formData.phone}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, phone: e.target.value }))
            }
            required
          />
        </div>
        <div>
          <Label>Email *</Label>
          <Input
            type="email"
            value={formData.email}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, email: e.target.value }))
            }
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Contact Person *</Label>
          <Input
            value={formData.contactPerson}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                contactPerson: e.target.value,
              }))
            }
            required
          />
        </div>
        <div>
          <Label>Payment Terms</Label>
          <Input
            value={formData.paymentTerms}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, paymentTerms: e.target.value }))
            }
          />
        </div>
      </div>

      <div className="flex space-x-2">
        <Button type="submit" className="flex-1">
          {item ? "Update" : "Create"} Supplier
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          className="flex-1"
        >
          Cancel
        </Button>
      </div>
    </form>
  );
};

const SekolahForm = ({
  item,
  dapurList,
  sekolahList = [],
  onSubmit,
  onClose,
}: any) => {
  const [formData, setFormData] = useState({
    code: item?.code || "",
    name: item?.name || "",
    address: item?.address || "",
    phone: item?.phone || "",
    email: item?.email || "",
    principalName: item?.principalName || "",
    studentCount: item?.studentCount || 100,
    dapurId: item?.dapurId || "",
    deliverySchedule: item?.deliverySchedule || [
      { day: "Monday", time: "10:00" },
    ],
  });

  const generateSekolahCode = () => {
    const lastCode = sekolahList
      .map((s: any) => s.code)
      .filter(Boolean)
      .map((code: string) => parseInt(code.replace("SKL", ""), 10))
      .filter((num: number) => !isNaN(num));
    const nextNum = (lastCode.length ? Math.max(...lastCode) : 0) + 1;
    return `SKL${String(nextNum).padStart(3, "0")}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Code *</Label>
          <div className="flex gap-2">
            <Input
              value={formData.code}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, code: e.target.value }))
              }
              required
            />
            <Button
              type="button"
              onClick={() =>
                setFormData((prev) => ({
                  ...prev,
                  code: generateSekolahCode(),
                }))
              }
            >
              Auto
            </Button>
          </div>
        </div>
        <div>
          <Label>Name *</Label>
          <Input
            value={formData.name}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, name: e.target.value }))
            }
            required
          />
        </div>
      </div>

      <div>
        <Label>Dapur *</Label>
        <Select
          value={formData.dapurId}
          onValueChange={(value) =>
            setFormData((prev) => ({ ...prev, dapurId: value }))
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="Select Dapur" />
          </SelectTrigger>
          <SelectContent>
            {dapurList.map((dapur: any) => (
              <SelectItem key={dapur._id} value={dapur._id}>
                {dapur.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label>Address *</Label>
        <Input
          value={formData.address}
          onChange={(e) =>
            setFormData((prev) => ({ ...prev, address: e.target.value }))
          }
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Phone *</Label>
          <Input
            value={formData.phone}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, phone: e.target.value }))
            }
            required
          />
        </div>
        <div>
          <Label>Email *</Label>
          <Input
            type="email"
            value={formData.email}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, email: e.target.value }))
            }
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Principal Name *</Label>
          <Input
            value={formData.principalName}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                principalName: e.target.value,
              }))
            }
            required
          />
        </div>
        <div>
          <Label>Student Count *</Label>
          <Input
            type="number"
            value={formData.studentCount}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                studentCount: parseInt(e.target.value),
              }))
            }
            required
          />
        </div>
      </div>

      <div className="flex space-x-2">
        <Button type="submit" className="flex-1">
          {item ? "Update" : "Create"} Sekolah
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          className="flex-1"
        >
          Cancel
        </Button>
      </div>
    </form>
  );
};

export default EntityManagement;
