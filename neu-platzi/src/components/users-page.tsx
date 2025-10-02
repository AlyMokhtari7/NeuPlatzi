import * as React from "react";
import axios from "axios";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { RefreshCw, User, Mail, Phone, Globe, AlertCircle } from "lucide-react";

type User = {
  id: number;
  name: string;
  email: string;
  password: string;
  role: string;
  avatar: string;
};

export function UsersPage() {
  const [users, setUsers] = React.useState<User[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const fetchUsers = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get("https://api.escuelajs.co/api/v1/users");

      console.log("API Response:", res.data);

      if (Array.isArray(res.data)) {
        const normalizedUsers = res.data.map((user) => ({
          id: user.id,
          name: user.name || "Unknown",
          email: user.email || "No email",
          password: user.password || "",
          role: user.role || "customer",
          avatar: user.avatar || "",
        }));

        console.log("Normalized users:", normalizedUsers);
        setUsers(normalizedUsers);
      } else {
        throw new Error("Invalid response format: expected array of users");
      }
    } catch (err: any) {
      console.error("Fetch error:", err);
      setError(err?.message || "Failed to fetch users");
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  if (loading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">کاربران</h1>
            <p className="text-muted-foreground">مدیریت کاربران سیستم</p>
          </div>
          <Button variant="outline" disabled>
            <RefreshCw className="h-4 w-4 animate-spin mr-2" />
            بارگیری...
          </Button>
        </div>

        <Card className="p-6">
          <div className="space-y-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="flex items-center space-x-4">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-48" />
                </div>
                <Skeleton className="h-6 w-20" />
              </div>
            ))}
          </div>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto p-6">
        <Card className="p-6">
          <div className="flex flex-col items-center gap-4 text-center">
            <div className="rounded-full bg-destructive/20 p-3">
              <AlertCircle className="h-8 w-8 text-destructive" />
            </div>
            <h3 className="font-semibold text-lg">خطا در خوادن کاربران</h3>
            <p className="text-muted-foreground">{error}</p>
            <Button onClick={fetchUsers}>
              <RefreshCw className="h-4 w-4 mr-2" />
              تلاش دوباره
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">کاربران</h1>
          <p className="text-muted-foreground">مدیریت کاربران سیستم</p>
        </div>
        <div className="flex items-center gap-4">
          <Badge variant="secondary" className="px-3 py-1">
            {users.length} کاربر
          </Badge>
          <Button onClick={fetchUsers} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            تازه‌ساری
          </Button>
        </div>
      </div>

      {/* Users Table */}
      <Card>
        <Table>
          <TableCaption>لیست تمامی کاربران سیستم</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[80px]">آیدی</TableHead>
              <TableHead>کاربر</TableHead>
              <TableHead>هندل</TableHead>
              <TableHead>نقش</TableHead>
              <TableHead className="text-right">وضعیت</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.length > 0 ? (
              users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="font-medium">{user.id}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      {user.avatar ? (
                        <img
                          src={user.avatar}
                          alt={user.name}
                          className="h-8 w-8 rounded-full object-cover"
                        />
                      ) : (
                        <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center">
                          <User className="h-4 w-4" />
                        </div>
                      )}
                      <div>
                        <div className="font-medium">{user.name}</div>
                        <div className="text-sm text-muted-foreground flex items-center gap-1">
                          <Mail className="h-3 w-3" />
                          {user.email}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="text-sm flex items-center gap-1">
                        <Mail className="h-3 w-3" />
                        {user.email}
                      </div>
                      {user.password && (
                        <div className="text-xs text-muted-foreground">
                          گذرواژه: {user.password.substring(0, 8)}...
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={user.role === "admin" ? "default" : "outline"}
                      className={
                        user.role === "admin" ? "bg-blue-100 text-blue-800" : ""
                      }
                    >
                      {user.role}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Badge
                      variant="outline"
                      className="bg-green-50 text-green-700"
                    >
                      فعال
                    </Badge>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8">
                  <div className="flex flex-col items-center gap-4">
                    <div className="rounded-full bg-muted p-3">
                      <User className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="font-semibold">کاربری یافت نشد</h3>
                      <p className="text-muted-foreground text-sm">
                        هیچ کاربری ثبت نشده است
                      </p>
                    </div>
                    <Button onClick={fetchUsers} variant="outline">
                      <RefreshCw className="h-4 w-4 mr-2" />
                      تلاش دوباره
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>

      {/* Summary Stats */}
      {users.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-blue-100">
                <User className="h-4 w-4 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{users.length}</div>
                <div className="text-sm text-muted-foreground">کل کاربران</div>
              </div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-green-100">
                <Mail className="h-4 w-4 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">
                  {users.filter((u) => u.role === "admin").length}
                </div>
                <div className="text-sm text-muted-foreground">ادمین‌ها</div>
              </div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-amber-100">
                <Globe className="h-4 w-4 text-amber-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">
                  {users.filter((u) => u.role === "customer").length}
                </div>
                <div className="text-sm text-muted-foreground">مشتریان</div>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

export default UsersPage;
