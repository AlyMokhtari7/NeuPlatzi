import * as React from "react";
import axios from "axios";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Package,
  Tags,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Layers,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

export default function StatsPage() {
  const [stats, setStats] = React.useState({
    productsCount: 0,
    totalPrice: 0,
    averagePrice: 0,
    categoriesCount: 0,
    highestPrice: 0,
    lowestPrice: 0,
  });
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const fetchStats = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get("https://api.escuelajs.co/api/v1/products");
      if (Array.isArray(res.data)) {
        const products = res.data;

        const productsCount = products.length;
        const totalPrice = products.reduce(
          (sum, product) => sum + product.price,
          0
        );
        const averagePrice = productsCount > 0 ? totalPrice / productsCount : 0;

        const uniqueCategories = new Set(
          products.map((product) => product.category.id)
        );
        const categoriesCount = uniqueCategories.size;

        const prices = products.map((product) => product.price);
        const highestPrice = Math.max(...prices);
        const lowestPrice = Math.min(...prices);

        setStats({
          productsCount,
          totalPrice,
          averagePrice,
          categoriesCount,
          highestPrice,
          lowestPrice,
        });
      }
    } catch (err) {
      setError(err?.message || "Failed to fetch products");
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const statCards = [
    {
      title: "همه محصولات",
      value: stats.productsCount.toLocaleString(),
      icon: Package,
      description: "محصول موجود",
    },
    {
      title: "دسته‌ها",
      value: stats.categoriesCount.toLocaleString(),
      icon: Tags,
      description: "دسته‌بندی‌ مختلف",
    },
    {
      title: "قیم مت متوسط",
      value: `$${stats.averagePrice.toFixed(2)}`,
      icon: DollarSign,
      description: "میانگین قیمت",
    },
    {
      title: "ارزش کل",
      value: `$${stats.totalPrice.toFixed(2)}`,
      icon: Layers,
      description: "جمع همه قیمت‌ها",
    },
    {
      title: "بالاترین قیمت",
      value: `$${stats.highestPrice.toFixed(2)}`,
      icon: TrendingUp,
      description: "گران ترین محصول",
    },
    {
      title: "کمترین قیمت",
      value: `$${stats.lowestPrice.toFixed(2)}`,
      icon: TrendingDown,
      description: "ارزان ترین محصول",
    },
  ];

  if (loading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">آمار فروشگاه</h1>
            <p className="text-muted-foreground">بررسی کامل آمار محصولات</p>
          </div>
          <Button variant="outline" disabled>
            <RefreshCw className="h-4 w-4 animate-spin mr-2" />
            بارگیری...
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, index) => (
            <Card key={index}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-8 w-8 rounded-full" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-20 mb-2" />
                <Skeleton className="h-4 w-32" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto p-6">
        <Card className="max-w-md mx-auto">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center gap-4 text-center">
              <div className="rounded-full bg-destructive/20 p-3">
                <AlertCircle className="h-8 w-8 text-destructive" />
              </div>
              <h3 className="font-semibold text-lg">خطا در بارگیری داده ها</h3>
              <p className="text-muted-foreground">{error}</p>
              <Button onClick={fetchStats} variant="outline">
                <RefreshCw className="h-4 w-4 mr-2" />
                تلاش دوباره
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">آمار فروشگاه</h1>
          <p className="text-muted-foreground">بررسی کامل آمار فروشگاه</p>
        </div>
        <Button onClick={fetchStats} variant="outline" size="sm">
          <RefreshCw className="h-4 w-4 mr-2" />
          تازه‌ساری
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {statCards.map((stat, index) => (
          <Card key={index} className="relative overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.title}
              </CardTitle>
              <div className="p-2 rounded-full bg-muted">
                <stat.icon className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">
                {stat.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Summary Card */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="text-center lg:text-left">
              <h3 className="text-xl font-semibold mb-2">خلاصه</h3>
              <p className="text-muted-foreground">
                {stats.productsCount} محصول در {stats.categoriesCount} دسته‌بندی
              </p>
            </div>
            <div className="flex items-center gap-6">
              <div className="text-center">
                <div className="text-2xl font-bold">
                  ${stats.averagePrice.toFixed(2)}
                </div>
                <div className="text-sm text-muted-foreground">قیمت متوسط</div>
              </div>
              <div className="h-8 w-px bg-border"></div>
              <div className="text-center">
                <div className="text-2xl font-bold">
                  ${stats.highestPrice.toFixed(2)}
                </div>
                <div className="text-sm text-muted-foreground">بالا ترین</div>
              </div>
              <div className="h-8 w-px bg-border"></div>
              <div className="text-center">
                <div className="text-2xl font-bold">
                  ${stats.lowestPrice.toFixed(2)}
                </div>
                <div className="text-sm text-muted-foreground">پایین ‌ترین</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Additional Info */}
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <div className="flex items-center gap-4">
          <Badge variant="secondary" className="font-normal">
            ارزش کل: ${stats.totalPrice.toFixed(2)}
          </Badge>
          <Badge variant="outline" className="font-normal">
            {stats.productsCount} آیتم‌ها
          </Badge>
        </div>
        <div>آخرین آپدیت: {new Date().toLocaleDateString()}</div>
      </div>
    </div>
  );
}
