import { IconTrendingDown, IconTrendingUp } from "@tabler/icons-react";
import { useEffect, useState } from "react";
import axios from "axios";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Package, Tags, DollarSign, Users } from "lucide-react";

export function SectionCards() {
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalProducts: 0,
    averagePrice: 0,
    categoriesCount: 0,
    loading: true,
    error: null,
  });

  useEffect(() => {
    axios
      .get("https://api.escuelajs.co/api/v1/products")
      .then((res) => {
        if (Array.isArray(res.data)) {
          const products = res.data;
          const totalRevenue = products.reduce(
            (sum, product) => sum + product.price,
            0
          );
          const totalProducts = products.length;
          const averagePrice =
            totalProducts > 0 ? totalRevenue / totalProducts : 0;
          const uniqueCategories = new Set(
            products.map((product) => product.category.id)
          );
          const categoriesCount = uniqueCategories.size;

          setStats({
            totalRevenue,
            totalProducts,
            averagePrice,
            categoriesCount,
            loading: false,
            error: null,
          });
        }
      })
      .catch((err) => {
        setStats((prev) => ({
          ...prev,
          loading: false,
          error: err?.message || "Failed to fetch data",
        }));
      });
  }, []);

  if (stats.loading) {
    return (
      <div className="grid grid-cols-1 gap-4 px-4 lg:px-6 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="@container/card animate-pulse">
            <CardHeader>
              <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
              <div className="h-8 bg-gray-200 rounded w-3/4"></div>
              <div className="h-6 bg-gray-200 rounded w-1/3 mt-2"></div>
            </CardHeader>
          </Card>
        ))}
      </div>
    );
  }

  if (stats.error) {
    return (
      <div className="px-4 lg:px-6">
        <Card className="bg-destructive/10 border-destructive">
          <CardHeader>
            <CardDescription className="text-destructive">
              Error
            </CardDescription>
            <CardTitle className="text-destructive">
              Failed to load data
            </CardTitle>
          </CardHeader>
        </Card>
      </div>
    );
  }

  const cardData = [
    {
      title: "درامد کل",
      value: `$${stats.totalRevenue.toFixed(2)}`,
      description: "ارزش کل فروش محصولات",
      trend: "+12.5%",
      trendingUp: true,
      icon: DollarSign,
      footer: "ارزش کل فروش",
      badgeText: "+12.5%",
    },
    {
      title: "تعداد محصولات",
      value: stats.totalProducts.toString(),
      description: "تعداد کل محصولات موجود",
      trend: "+8.2%",
      trendingUp: true,
      icon: Package,
      footer: "محصول موجود در انبار",
      badgeText: "+8.2%",
    },
    {
      title: "قیمت متوسط",
      value: `$${stats.averagePrice.toFixed(2)}`,
      description: "قیمت متوسط محصولات",
      trend: "+3.1%",
      trendingUp: true,
      icon: DollarSign,
      footer: "قیمت متوسط همه محصولات",
      badgeText: "+3.1%",
    },
    {
      title: "دسته‌بندی‌ها",
      value: stats.categoriesCount.toString(),
      description: "دسته‌بندی‌های مختلف محصولات",
      trend: "+2",
      trendingUp: true,
      icon: Tags,
      footer: "دسته‌بندی‌های مختلف یکتا",
      badgeText: "+2",
    },
  ];

  return (
    <div className="*:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card grid grid-cols-1 gap-4 px-4 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:shadow-xs lg:px-6 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
      {cardData.map((card, index) => {
        const IconComponent = card.icon;
        return (
          <Card key={index} className="@container/card">
            <CardHeader>
              <CardDescription className="flex items-center gap-2">
                <IconComponent className="h-4 w-4" />
                {card.title}
              </CardDescription>
              <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                {card.value}
              </CardTitle>
              <CardAction>
                <Badge
                  variant="outline"
                  className={
                    card.trendingUp ? "text-green-600" : "text-red-600"
                  }
                >
                  {card.trendingUp ? (
                    <IconTrendingUp className="h-3 w-3" />
                  ) : (
                    <IconTrendingDown className="h-3 w-3" />
                  )}
                  {card.badgeText}
                </Badge>
              </CardAction>
            </CardHeader>
            <CardFooter className="flex-col items-start gap-1.5 text-sm">
              <div className="line-clamp-1 flex gap-2 font-medium">
                {card.description}
                {card.trendingUp ? (
                  <IconTrendingUp className="size-4 text-green-600" />
                ) : (
                  <IconTrendingDown className="size-4 text-red-600" />
                )}
              </div>
              <div className="text-muted-foreground">{card.footer}</div>
            </CardFooter>
          </Card>
        );
      })}
    </div>
  );
}
