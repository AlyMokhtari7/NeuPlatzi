import * as React from "react"
import axios from "axios"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Package, Tags, DollarSign, TrendingUp, TrendingDown, Layers } from "lucide-react"

export default function StatsPage() {
  const [stats, setStats] = React.useState({
    productsCount: 0,
    totalPrice: 0,
    averagePrice: 0,
    categoriesCount: 0,
    highestPrice: 0,
    lowestPrice: 0
  })
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    setLoading(true)
    axios
      .get("https://api.escuelajs.co/api/v1/products")
      .then((res) => {
        if (Array.isArray(res.data)) {
          const products = res.data
          
          // Calculate statistics
          const productsCount = products.length
          const totalPrice = products.reduce((sum, product) => sum + product.price, 0)
          const averagePrice = productsCount > 0 ? totalPrice / productsCount : 0
          
          // Get unique categories
          const uniqueCategories = new Set(products.map(product => product.category.id))
          const categoriesCount = uniqueCategories.size
          
          // Find highest and lowest prices
          const prices = products.map(product => product.price)
          const highestPrice = Math.max(...prices)
          const lowestPrice = Math.min(...prices)
          
          setStats({
            productsCount,
            totalPrice,
            averagePrice,
            categoriesCount,
            highestPrice,
            lowestPrice
          })
        }
      })
      .catch((err) => setError(err?.message || "Failed to fetch products"))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-900 to-black">
      <div className="flex flex-col items-center gap-4">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
        <p className="text-lg text-gray-300">در حال بارگذاری آمار...</p>
      </div>
    </div>
  )

  if (error) return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-900 to-black">
      <Card className="max-w-md bg-gray-800 border-gray-700">
        <CardContent className="pt-6">
          <div className="flex flex-col items-center gap-4 text-center">
            <div className="rounded-full bg-red-500/20 p-3">
              <TrendingDown className="h-8 w-8 text-red-400" />
            </div>
            <h3 className="font-semibold text-white text-lg">خطا در دریافت اطلاعات</h3>
            <p className="text-gray-400">{error}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )

  const statCards = [
    {
      title: "تعداد محصولات",
      value: stats.productsCount,
      icon: Package,
      description: "کل محصولات موجود",
      color: "text-blue-400",
      bgColor: "bg-blue-500/20"
    },
    {
      title: "تعداد دسته‌بندی‌ها",
      value: stats.categoriesCount,
      icon: Tags,
      description: "دسته‌بندی‌های مختلف",
      color: "text-green-400",
      bgColor: "bg-green-500/20"
    },
    {
      title: "میانگین قیمت",
      value: `$${stats.averagePrice.toFixed(2)}`,
      icon: DollarSign,
      description: "میانگین قیمت محصولات",
      color: "text-amber-400",
      bgColor: "bg-amber-500/20"
    },
    {
      title: "مجموع قیمت‌ها",
      value: `$${stats.totalPrice.toFixed(2)}`,
      icon: Layers,
      description: "جمع کل قیمت‌ها",
      color: "text-purple-400",
      bgColor: "bg-purple-500/20"
    },
    {
      title: "بالاترین قیمت",
      value: `$${stats.highestPrice.toFixed(2)}`,
      icon: TrendingUp,
      description: "گران‌ترین محصول",
      color: "text-red-400",
      bgColor: "bg-red-500/20"
    },
    {
      title: "پایین‌ترین قیمت",
      value: `$${stats.lowestPrice.toFixed(2)}`,
      icon: TrendingDown,
      description: "ارزان‌ترین محصول",
      color: "text-emerald-400",
      bgColor: "bg-emerald-500/20"
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-white mb-4">آمار فروشگاه</h1>
          <p className="text-xl text-gray-300">بررسی جامع آمار و اطلاعات محصولات</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {statCards.map((stat, index) => (
            <Card key={index} className="relative overflow-hidden bg-gray-800 border-gray-700 transition-all duration-300 hover:shadow-2xl hover:scale-105">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                <CardTitle className="text-lg font-semibold text-white">{stat.title}</CardTitle>
                <div className={`p-3 rounded-full ${stat.bgColor}`}>
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-white mb-2">{stat.value}</div>
                <p className="text-sm text-gray-400">{stat.description}</p>
                
                {/* Decorative background element */}
                <div className={`absolute -right-6 -top-6 h-16 w-16 rounded-full ${stat.bgColor} opacity-30`} />
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Summary Card */}
        <Card className="mt-12 bg-gradient-to-r from-blue-600 to-purple-700 border-0">
          <CardContent className="p-8">
            <div className="flex flex-col lg:flex-row items-center justify-between">
              <div className="text-center lg:text-right mb-6 lg:mb-0">
                <h3 className="text-2xl font-bold text-white mb-3">خلاصه عملکرد</h3>
                <p className="text-blue-100 text-lg">
                  {stats.productsCount} محصول در {stats.categoriesCount} دسته‌بندی مختلف
                </p>
              </div>
              <div className="flex items-center gap-8">
                <div className="text-center">
                  <div className="text-3xl font-bold text-white">${stats.averagePrice.toFixed(2)}</div>
                  <div className="text-blue-200 text-sm">میانگین قیمت</div>
                </div>
                <div className="h-12 w-px bg-white opacity-30"></div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-white">${stats.highestPrice.toFixed(2)}</div>
                  <div className="text-blue-200 text-sm">بالاترین قیمت</div>
                </div>
                <div className="h-12 w-px bg-white opacity-30"></div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-white">${stats.lowestPrice.toFixed(2)}</div>
                  <div className="text-blue-200 text-sm">پایین‌ترین قیمت</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Additional Info */}
        <div className="mt-8 text-center">
          <p className="text-gray-500 text-sm">
            آخرین بروزرسانی: {new Date().toLocaleDateString('fa-IR')}
          </p>
        </div>
      </div>
    </div>
  )
}