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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { Plus, Edit, Trash2, User, Users, RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  User as UserType,
  getUsers,
  createUser,
  updateUser,
  deleteUser,
} from "@/services/userService";
import { Koperasi, Dapur, Supplier, Sekolah } from "@/lib/entities";
import { getKoperasis } from "@/services/koperasiService";
import { getDapurs } from "@/services/dapurService";
import { getSuppliers } from "@/services/supplierService";
import { getSekolahs } from "@/services/sekolahService";
import { useModuleLoading } from "@/hooks/useNavigationLoading";
import { ProgressLoading } from "@/components/ui/loading";

// Define proper types for form data and component props
interface UserFormData {
  username: string;
  email: string;
  password: string;
  name: string;
  entityType: string;
  entityId?: string;
  entityName?: string;
  role: string;
}

interface UserFormProps {
  user: UserType | null;
  koperasiList: Koperasi[];
  dapurList: Dapur[];
  supplierList: Supplier[];
  sekolahList: Sekolah[];
  onSubmit: (formData: UserFormData) => void;
  onClose: () => void;
}

const UserManagement = () => {
  const [users, setUsers] = useState<UserType[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<UserType[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [entityTypeFilter, setEntityTypeFilter] = useState("");
  const [koperasiList, setKoperasiList] = useState<Koperasi[]>([]);
  const [dapurList, setDapurList] = useState<Dapur[]>([]);
  const [supplierList, setSupplierList] = useState<Supplier[]>([]);
  const [sekolahList, setSekolahList] = useState<Sekolah[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  const { withModuleLoading } = useModuleLoading("User Management");
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    loadData();
  }, []);

  // Filter users based on search term and filters
  useEffect(() => {
    let result = [...users];

    // Apply search filter
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      result = result.filter(
        (user) =>
          user.username.toLowerCase().includes(searchLower) ||
          user.email.toLowerCase().includes(searchLower)
      );
    }

    // Apply role filter
    if (roleFilter && roleFilter !== "all") {
      result = result.filter((user) => user.role === roleFilter);
    }

    // Apply entity type filter
    if (entityTypeFilter && entityTypeFilter !== "all") {
      result = result.filter((user) => user.entityType === entityTypeFilter);
    }

    setFilteredUsers(result);
  }, [users, searchTerm, roleFilter, entityTypeFilter]);

  const loadData = async () => {
    try {
      setProgress(10);
      await withModuleLoading(async () => {
        setLoading(true);
        setProgress(30);
        setError(null);
        const [usersData, koperasiData, dapurData, supplierData, sekolahData] =
          await Promise.all([
            getUsers(),
            getKoperasis(),
            getDapurs(),
            getSuppliers(),
            getSekolahs(),
          ]);

        setProgress(70);
        setUsers(usersData);
        setKoperasiList(koperasiData);
        setDapurList(dapurData);
        setSupplierList(supplierData);
        setSekolahList(sekolahData);
        setProgress(100);
      }, "Loading user data...");
    } catch (err) {
      setProgress(0);
      console.error("UserManagement: Error loading data:", err);
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Failed to load data. Please try again.";
      setError(errorMessage);
    } finally {
      setLoading(false);
      setTimeout(() => setProgress(0), 500);
    }
  };

  const handleCreateUser = () => {
    setEditingUser(null);
    setIsFormOpen(true);
  };

  const handleEditUser = (user: UserType) => {
    setEditingUser(user);
    setIsFormOpen(true);
  };

  const handleDeleteUser = async (id: string) => {
    try {
      const success = await deleteUser(id);
      if (success) {
        await loadData();
        toast({
          title: "Success",
          description: "User deleted successfully.",
        });
      } else {
        toast({
          title: "Error",
          description: "Failed to delete user.",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete user.",
        variant: "destructive",
      });
    }
  };

  const handleSubmitForm = async (formData: UserFormData) => {
    try {
      if (editingUser) {
        const result = await updateUser(editingUser._id!, formData);
        if (result) {
          toast({
            title: "Success",
            description: "User updated successfully.",
          });
        } else {
          toast({
            title: "Error",
            description: "Failed to update user.",
            variant: "destructive",
          });
          return;
        }
      } else {
        const result = await createUser(formData);
        if (result) {
          toast({
            title: "Success",
            description: "User created successfully.",
          });
        } else {
          toast({
            title: "Error",
            description: "Failed to create user.",
            variant: "destructive",
          });
          return;
        }
      }
      await loadData();
      setIsFormOpen(false);
      setEditingUser(null);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save user.",
        variant: "destructive",
      });
    }
  };

  const getEntityName = (user: UserType) => {
    if (user.entityType === "superadmin") return "System";
    switch (user.entityType) {
      case "koperasi":
        return (
          koperasiList.find((k) => k._id === user.entityId)?.name ||
          user.entityName ||
          "Unknown"
        );
      case "dapur":
        return (
          dapurList.find((d) => d._id === user.entityId)?.name ||
          user.entityName ||
          "Unknown"
        );
      case "supplier":
        return (
          supplierList.find((s) => s._id === user.entityId)?.name ||
          user.entityName ||
          "Unknown"
        );
      case "sekolah":
        return (
          sekolahList.find((s) => s._id === user.entityId)?.name ||
          user.entityName ||
          "Unknown"
        );
      default:
        return user.entityName || user.entityType || "Unknown";
    }
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case "superadmin":
        return "default";
      case "admin":
        return "secondary";
      case "manager":
        return "outline";
      case "staff":
        return "destructive";
      case "chef":
        return "default";
      case "teacher":
        return "secondary";
      case "ahligizi":
        return "outline";
      case "akunting":
        return "destructive";
      default:
        return "secondary";
    }
  };

  const getRoleDisplayName = (role: string) => {
    switch (role) {
      case "superadmin":
        return "Super Admin";
      case "admin":
        return "Admin";
      case "manager":
        return "Manager";
      case "staff":
        return "Staff";
      case "chef":
        return "Chef";
      case "teacher":
        return "Guru";
      case "ahligizi":
        return "Ahli Gizi";
      case "akunting":
        return "Akunting";
      default:
        return role;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Users className="h-6 w-6 text-primary" />
            User Management
          </h2>
          <p className="text-muted-foreground">
            Manage system users and their access permissions
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={loadData} disabled={loading}>
            <RefreshCw
              className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>
          <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
            <DialogTrigger asChild>
              <Button onClick={handleCreateUser}>
                <Plus className="mr-2 h-4 w-4" />
                Add User
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>
                  {editingUser ? "Edit" : "Create"} User
                </DialogTitle>
              </DialogHeader>
              <UserForm
                user={editingUser}
                koperasiList={koperasiList}
                dapurList={dapurList}
                supplierList={supplierList}
                sekolahList={sekolahList}
                onSubmit={handleSubmitForm}
                onClose={() => setIsFormOpen(false)}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="flex gap-4 items-end mb-4">
        <div className="flex-1">
          <Label>Search</Label>
          <Input
            placeholder="Search by username or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="max-w-sm"
          />
        </div>
        <div className="w-48">
          <Label>Filter by Role</Label>
          <Select value={roleFilter} onValueChange={setRoleFilter}>
            <SelectTrigger>
              <SelectValue placeholder="All Roles" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Roles</SelectItem>
              <SelectItem value="superadmin">Super Admin</SelectItem>
              <SelectItem value="admin">Admin</SelectItem>
              <SelectItem value="manager">Manager</SelectItem>
              <SelectItem value="staff">Staff</SelectItem>
              <SelectItem value="chef">Chef</SelectItem>
              <SelectItem value="teacher">Guru</SelectItem>
              <SelectItem value="ahligizi">Ahli Gizi</SelectItem>
              <SelectItem value="akunting">Akunting</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="w-48">
          <Label>Filter by Entity</Label>
          <Select value={entityTypeFilter} onValueChange={setEntityTypeFilter}>
            <SelectTrigger>
              <SelectValue placeholder="All Entities" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Entities</SelectItem>
              <SelectItem value="koperasi">Koperasi</SelectItem>
              <SelectItem value="dapur">Dapur</SelectItem>
              <SelectItem value="supplier">Supplier</SelectItem>
              <SelectItem value="sekolah">Sekolah</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {loading && (
        <ProgressLoading
          progress={progress}
          message="Loading users..."
          className="mb-4"
        />
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-md">
          <p className="text-red-600 text-sm">{error}</p>
        </div>
      )}

      {loading ? (
        <Card>
          <CardContent className="pt-6">
            <div className="overflow-x-auto">
              <table className="min-w-full border text-sm">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="px-3 py-2 border text-left">Name</th>
                    <th className="px-3 py-2 border text-left">Username</th>
                    <th className="px-3 py-2 border text-left">Email</th>
                    <th className="px-3 py-2 border text-left">Role</th>
                    <th className="px-3 py-2 border text-left">Entity</th>
                    <th className="px-3 py-2 border text-left">Status</th>
                    <th className="px-3 py-2 border text-left">Created</th>
                    <th className="px-3 py-2 border text-left">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {[1, 2, 3, 4, 5].map((i) => (
                    <tr key={i} className="hover:bg-gray-50">
                      <td className="px-3 py-2 border">
                        <div className="h-4 w-24 bg-gray-200 rounded animate-pulse"></div>
                      </td>
                      <td className="px-3 py-2 border">
                        <div className="h-4 w-20 bg-gray-200 rounded animate-pulse"></div>
                      </td>
                      <td className="px-3 py-2 border">
                        <div className="h-4 w-32 bg-gray-200 rounded animate-pulse"></div>
                      </td>
                      <td className="px-3 py-2 border">
                        <div className="h-6 w-16 bg-gray-200 rounded animate-pulse"></div>
                      </td>
                      <td className="px-3 py-2 border">
                        <div className="h-4 w-20 bg-gray-200 rounded animate-pulse"></div>
                      </td>
                      <td className="px-3 py-2 border">
                        <div className="h-6 w-12 bg-gray-200 rounded animate-pulse"></div>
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
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      ) : users.length === 0 || filteredUsers.length === 0 ? (
        <Card className="text-center py-8 p-3">
          <CardContent>
            <Users className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No users found</h3>
            <p className="text-muted-foreground mb-4">
              Get started by creating your first user account.
            </p>
            <Button onClick={handleCreateUser}>
              <Plus className="mr-2 h-4 w-4" />
              Create First User
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="pt-6">
            <div className="overflow-x-auto">
              <table className="min-w-full border text-sm">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="px-3 py-2 border text-left">Username</th>
                    <th className="px-3 py-2 border text-left">Email</th>
                    <th className="px-3 py-2 border text-left">Role</th>
                    <th className="px-3 py-2 border text-left">Entity</th>
                    <th className="px-3 py-2 border text-left">Status</th>
                    <th className="px-3 py-2 border text-left">Created</th>
                    <th className="px-3 py-2 border text-left">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user) => (
                    <tr key={user._id} className="hover:bg-gray-50">
                      <td className="px-3 py-2 border">
                        <div className="text-sm">{user.username}</div>
                      </td>
                      <td className="px-3 py-2 border">
                        <div className="text-sm">{user.email}</div>
                      </td>
                      <td className="px-3 py-2 border">
                        <Badge variant={getRoleBadgeColor(user.role)}>
                          {getRoleDisplayName(user.role)}
                        </Badge>
                      </td>
                      <td className="px-3 py-2 border">
                        <div className="text-sm">{getEntityName(user)}</div>
                      </td>
                      <td className="px-3 py-2 border">
                        <Badge
                          variant={user.isActive ? "default" : "secondary"}
                        >
                          {user.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </td>
                      <td className="px-3 py-2 border">
                        <div className="text-xs text-gray-500">
                          {user.createdAt
                            ? new Date(user.createdAt).toLocaleDateString()
                            : "N/A"}
                        </div>
                      </td>
                      <td className="px-3 py-2 border">
                        <div className="flex gap-2">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => handleEditUser(user)}
                          >
                            <Edit className="mr-1 h-3 w-3" /> Edit
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleDeleteUser(user._id!)}
                          >
                            <Trash2 className="mr-1 h-3 w-3" /> Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

const UserForm = ({
  user,
  koperasiList,
  dapurList,
  supplierList,
  sekolahList,
  onSubmit,
  onClose,
}: UserFormProps) => {
  const [formData, setFormData] = useState<UserFormData>({
    username: user?.username || "",
    email: user?.email || "",
    password: "", // Always empty for security
    name: user?.name || "",
    entityType: user?.entityType || "",
    entityId: user?.entityId || "",
    role: user?.role || "",
  });

  const [availableEntities, setAvailableEntities] = useState<
    (Koperasi | Dapur | Supplier | Sekolah)[]
  >([]);

  // Define roles based on entity type
  const getRolesByEntityType = (entityType: string) => {
    switch (entityType) {
      case "koperasi":
        return [
          { value: "admin", label: "Admin Koperasi" },
          { value: "manager", label: "Manager" },
          { value: "staff", label: "Staff" },
          { value: "ahligizi", label: "Ahli Gizi" },
          { value: "akunting", label: "Akunting" },
        ];
      case "dapur":
        return [
          { value: "manager", label: "Manager Dapur" },
          { value: "chef", label: "Chef" },
          { value: "staff", label: "Staff Dapur" },
          { value: "ahligizi", label: "Ahli Gizi" },
        ];
      case "supplier":
        return [
          { value: "admin", label: "Admin Supplier" },
          { value: "manager", label: "Manager" },
          { value: "staff", label: "Staff" },
        ];
      case "sekolah":
        return [
          { value: "admin", label: "Admin Sekolah" },
          { value: "teacher", label: "Guru" },
          { value: "staff", label: "Staff" },
        ];
      default:
        return [];
    }
  };

  // Mapping role per entity type sesuai enum backend
  const filteredRoleOptions = () => {
    switch (formData.entityType) {
      case "koperasi":
        return [
          { value: "operasional", label: "Operasional" },
          { value: "akunting", label: "Akunting" },
        ];
      case "dapur":
        return [
          { value: "ahligizi", label: "Ahli Gizi" },
          { value: "akunting", label: "Akunting" },
        ];
      case "supplier":
        return [
          { value: "admin", label: "Admin Supplier" },
          { value: "manager", label: "Manager" },
          { value: "staff", label: "Staff" },
        ];
      case "sekolah":
        return [
          { value: "admin", label: "Admin Sekolah" },
          { value: "teacher", label: "Guru" },
          { value: "staff", label: "Staff" },
        ];
      default:
        return [
          { value: "superadmin", label: "Super Admin" },
          { value: "admin", label: "Admin" },
          { value: "manager", label: "Manager" },
          { value: "staff", label: "Staff" },
          { value: "chef", label: "Chef" },
          { value: "teacher", label: "Guru" },
          { value: "ahligizi", label: "Ahli Gizi" },
          { value: "akunting", label: "Akunting" },
        ];
    }
  };

  useEffect(() => {
    // Update available entities based on selected entity type
    switch (formData.entityType) {
      case "koperasi":
        setAvailableEntities(koperasiList);
        break;
      case "dapur":
        setAvailableEntities(dapurList);
        break;
      case "supplier":
        setAvailableEntities(supplierList);
        break;
      case "sekolah":
        setAvailableEntities(sekolahList);
        break;
      default:
        setAvailableEntities([]);
    }
  }, [formData.entityType, koperasiList, dapurList, supplierList, sekolahList]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!user && !formData.password) {
      alert("Password is required for new users");
      return;
    }

    if (!formData.username) {
      alert("Username is required");
      return;
    }

    // Find entity name based on selected entity
    const selectedEntity = availableEntities.find(
      (e) => e._id === formData.entityId
    );

    // Validate entity is selected for non-superadmin users
    if (formData.entityType !== "superadmin" && !selectedEntity) {
      alert("Please select an associated entity");
      return;
    }

    // Validate role is selected
    if (!formData.role) {
      alert("Please select a role");
      return;
    }

    const submitData = {
      ...formData,
      entityName: selectedEntity?.name || "System", // Add entityName from selected entity
    };

    // Remove password if it's empty (for updates)
    if (!submitData.password && user) {
      delete submitData.password;
    }

    onSubmit(submitData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Username *</Label>
          <Input
            value={formData.username}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, username: e.target.value }))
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
          <Label>Full Name *</Label>
          <Input
            value={formData.name}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, name: e.target.value }))
            }
            required
          />
        </div>
        <div>
          <Label>Password {!user && "*"}</Label>
          <Input
            type="password"
            value={formData.password}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, password: e.target.value }))
            }
            required={!user}
            placeholder={
              user ? "Leave empty to keep current" : "Enter password"
            }
          />
        </div>
      </div>

      <div>
        <Label>Entity Type *</Label>
        <Select
          value={formData.entityType}
          onValueChange={(value) =>
            setFormData((prev) => ({
              ...prev,
              entityType: value,
              entityId: "",
            }))
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="Select entity type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="koperasi">Koperasi</SelectItem>
            <SelectItem value="dapur">Dapur</SelectItem>
            <SelectItem value="supplier">Supplier</SelectItem>
            <SelectItem value="sekolah">Sekolah</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {formData.entityType && (
        <div>
          <Label>Select Entity *</Label>
          <Select
            value={formData.entityId}
            onValueChange={(value) =>
              setFormData((prev) => ({ ...prev, entityId: value }))
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Select specific entity" />
            </SelectTrigger>
            <SelectContent>
              {(() => {
                switch (formData.entityType) {
                  case "koperasi":
                    return koperasiList.map((entity) => (
                      <SelectItem key={entity._id} value={entity._id}>
                        {entity.name} ({entity.code})
                      </SelectItem>
                    ));
                  case "dapur":
                    return dapurList.map((entity) => (
                      <SelectItem key={entity._id} value={entity._id}>
                        {entity.name} ({entity.code})
                      </SelectItem>
                    ));
                  case "supplier":
                    return supplierList.map((entity) => (
                      <SelectItem key={entity._id} value={entity._id}>
                        {entity.name} ({entity.code})
                      </SelectItem>
                    ));
                  case "sekolah":
                    return sekolahList.map((entity) => (
                      <SelectItem key={entity._id} value={entity._id}>
                        {entity.name} ({entity.code})
                      </SelectItem>
                    ));
                  default:
                    return [];
                }
              })()}
            </SelectContent>
          </Select>
        </div>
      )}

      <div>
        <Label>Role *</Label>
        <Select
          value={formData.role}
          onValueChange={(value) =>
            setFormData((prev) => ({ ...prev, role: value }))
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="Select role" />
          </SelectTrigger>
          <SelectContent>
            {filteredRoleOptions().map((role) => (
              <SelectItem key={role.value} value={role.value}>
                {role.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex space-x-2">
        <Button type="submit" className="flex-1">
          {user ? "Update" : "Create"} User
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

export default UserManagement;
