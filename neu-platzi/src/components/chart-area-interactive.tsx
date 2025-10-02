"use client";

import * as React from "react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import axios from "axios";

import { useIsMobile } from "@/hooks/use-mobile";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { ChartConfig } from "@/components/ui/chart";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { DollarSign, Package, Tag, TrendingUp } from "lucide-react";

export const description = "A bar chart showing product statistics by category";

export function ChartAreaInteractive() {
  const isMobile = useIsMobile();
  const [chartData, setChartData] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [dataType, setDataType] = React.useState<"price" | "count" | "value">(
    "price"
  );

  const chartConfig = {
    category: {
      label: "Category",
    },
    price: {
      label: "Average Price",
      color: "var(--primary)",
    },
    count: {
      label: "Product Count",
      color: "var(--secondary)",
    },
    value: {
      label: "Total Value",
      color: "var(--accent)",
    },
  } satisfies ChartConfig;

  React.useEffect(() => {
    setLoading(true);
    axios
      .get("https://api.escuelajs.co/api/v1/products")
      .then((res) => {
        if (Array.isArray(res.data)) {
          const products = res.data;

          // Group products by category and calculate statistics
          const categoryStats = products.reduce((acc, product) => {
            const categoryName = product.category?.name || "Uncategorized";
            const categoryId = product.category?.id || "unknown";

            if (!acc[categoryId]) {
              acc[categoryId] = {
                categoryId,
                categoryName,
                totalPrice: 0,
                productCount: 0,
                averagePrice: 0,
                products: [],
              };
            }

            acc[categoryId].totalPrice += product.price;
            acc[categoryId].productCount += 1;
            acc[categoryId].products.push(product);
            acc[categoryId].averagePrice =
              acc[categoryId].totalPrice / acc[categoryId].productCount;

            return acc;
          }, {});

          const chartDataArray = Object.values(categoryStats)
            .sort((a: any, b: any) => b.productCount - a.productCount)
            .slice(0, 8) // Top 8 categories
            .map((item: any) => ({
              category: item.categoryName,
              price: Math.round(item.averagePrice * 100) / 100,
              count: item.productCount,
              value: Math.round(item.totalPrice * 100) / 100,
              categoryId: item.categoryId,
            }));

          setChartData(chartDataArray);
        }
      })
      .catch((err) => {
        setError(err?.message || "Failed to fetch products");
        setChartData(generateSampleData());
      })
      .finally(() => setLoading(false));
  }, []);

  const generateSampleData = () => {
    const categories = [
      "Electronics",
      "Clothing",
      "Home & Garden",
      "Books",
      "Sports",
      "Beauty",
      "Toys",
      "Food",
    ];
    return categories.map((category, index) => ({
      category,
      price: Math.random() * 200 + 50,
      count: Math.floor(Math.random() * 20) + 5,
      value: Math.random() * 5000 + 1000,
      categoryId: `cat-${index}`,
    }));
  };

  const summaryStats = React.useMemo(() => {
    if (chartData.length === 0) return null;

    const values = chartData.map((item) => item[dataType]);
    const total = values.reduce((sum, value) => sum + value, 0);
    const average = total / values.length;
    const max = Math.max(...values);
    const min = Math.min(...values);

    return { total, average, max, min, categories: chartData.length };
  }, [chartData, dataType]);

  const getChartTitle = () => {
    switch (dataType) {
      case "price":
        return "Average Price by Category";
      case "count":
        return "Products per Category";
      case "value":
        return "Total Value by Category";
      default:
        return "Product Statistics";
    }
  };

  const getYAxisLabel = () => {
    switch (dataType) {
      case "price":
        return "Price ($)";
      case "count":
        return "Number of Products";
      case "value":
        return "Total Value ($)";
      default:
        return "Value";
    }
  };

  if (loading) {
    return (
      <Card className="@container/card">
        <CardHeader>
          <CardTitle>Product Statistics</CardTitle>
          <CardDescription>Loading chart data...</CardDescription>
        </CardHeader>
        <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
          <div className="h-[250px] w-full flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error && chartData.length === 0) {
    return (
      <Card className="@container/card">
        <CardHeader>
          <CardTitle>Product Statistics</CardTitle>
          <CardDescription className="text-destructive">
            {error}
          </CardDescription>
        </CardHeader>
        <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
          <div className="h-[250px] w-full flex items-center justify-center text-muted-foreground">
            Failed to load chart data
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="@container/card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5" />
          {getChartTitle()}
        </CardTitle>
        <CardDescription>
          {summaryStats && (
            <span>
              {dataType === "price" &&
                `Avg: $${summaryStats.average.toFixed(2)} | `}
              {dataType === "count" &&
                `Total Products: ${summaryStats.total} | `}
              {dataType === "value" &&
                `Total Value: $${summaryStats.total.toFixed(2)} | `}
              {summaryStats.categories} categories
            </span>
          )}
        </CardDescription>
        <CardAction>
          <ToggleGroup
            type="single"
            value={dataType}
            onValueChange={(value) =>
              value && setDataType(value as "price" | "count" | "value")
            }
            variant="outline"
            className="*:data-[slot=toggle-group-item]:!px-4"
          >
            <ToggleGroupItem value="price" className="flex items-center gap-2">
              <DollarSign className="h-3 w-3" />
              Price
            </ToggleGroupItem>
            <ToggleGroupItem value="count" className="flex items-center gap-2">
              <Package className="h-3 w-3" />
              Count
            </ToggleGroupItem>
            <ToggleGroupItem value="value" className="flex items-center gap-2">
              <Tag className="h-3 w-3" />
              Value
            </ToggleGroupItem>
          </ToggleGroup>
        </CardAction>
      </CardHeader>
      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        <ChartContainer
          config={chartConfig}
          className="aspect-auto h-[300px] w-full"
        >
          <BarChart
            data={chartData}
            margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="category"
              angle={-45}
              textAnchor="end"
              height={80}
              tick={{ fontSize: 12 }}
              interval={0}
            />
            <YAxis
              tick={{ fontSize: 12 }}
              label={{
                value: getYAxisLabel(),
                angle: -90,
                position: "insideLeft",
                offset: -10,
                style: { textAnchor: "middle" },
              }}
            />
            <ChartTooltip
              cursor={{ fill: "rgba(0, 0, 0, 0.1)" }}
              content={
                <ChartTooltipContent
                  formatter={(value) => [
                    dataType === "price"
                      ? `$${Number(value).toFixed(2)}`
                      : dataType === "count"
                      ? `${value} products`
                      : `$${Number(value).toFixed(2)}`,
                    dataType === "price"
                      ? "Average Price"
                      : dataType === "count"
                      ? "Product Count"
                      : "Total Value",
                  ]}
                />
              }
            />
            <Bar
              dataKey={dataType}
              fill={`var(--color-${dataType})`}
              radius={[4, 4, 0, 0]}
              maxBarSize={80}
            />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
