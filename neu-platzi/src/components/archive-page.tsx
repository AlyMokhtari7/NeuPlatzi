import * as React from "react"
import axios from "axios"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { 
  Archive, 
  Search, 
  Filter, 
  Download, 
  Eye, 
  Trash2, 
  Edit3,
  Calendar,
  Tag,
  DollarSign,
  Package
} from "lucide-react"

export default function ArchivePage() {
  const [products, setProducts] = React.useState<any[] | null>(null)
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [searchTerm, setSearchTerm] = React.useState("")
  const [selectedCategory, setSelectedCategory] = React.useState("all")

  React.useEffect(() => {
    setLoading(true)
    axios
      .get("https://api.escuelajs.co/api/v1/products")
      .then((res) => setProducts(Array.isArray(res.data) ? res.data.slice(0, 20) : []))
      .catch((err) => setError(err?.message || "Failed to fetch products"))
      .finally(() => setLoading(false))
  }, [])

  // Filter products based on search term and category
  const filteredProducts = products?.filter(product => {
    const matchesSearch = product.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.description?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === "all" || product.category?.name === selectedCategory
    
    return matchesSearch && matchesCategory
  })

  // Get unique categories for filter
  const categories = React.useMemo(() => {
    if (!products) return []
    const uniqueCategories = Array.from(new Set(products.map(p => p.category?.name).filter(Boolean)))
    return ["all", ...uniqueCategories]
  }, [products])

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-900 to-black">
      <div className="flex flex-col items-center gap-4">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
        <p className="text-lg text-gray-300">در حال بارگذاری محصولات...</p>
      </div>
    </div>
  )

  if (error) return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-900 to-black">
      <Card className="max-w-md bg-gray-800 border-gray-700">
        <CardContent className="pt-6">
          <div className="flex flex-col items-center gap-4 text-center">
            <div className="rounded-full bg-red-500/20 p-3">
              <Archive className="h-8 w-8 text-red-400" />
            </div>
            <h3 className="font-semibold text-white text-lg">خطا در دریافت اطلاعات</h3>
            <p className="text-gray-400">{error}</p>
            <Button onClick={() => window.location.reload()} className="mt-2">
              تلاش مجدد
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8">
          <div className="mb-4 lg:mb-0">
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <Archive className="h-8 w-8 text-blue-400" />
              بایگانی محصولات
            </h1>
            <p className="text-gray-400 mt-2">مدیریت و مشاهده محصولات بایگانی شده</p>
          </div>
          
          <div className="flex gap-3">
            <Button variant="outline" className="bg-gray-800 border-gray-700 text-white">
              <Download className="h-4 w-4 ml-2" />
              خروجی
            </Button>
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Filter className="h-4 w-4 ml-2" />
              فیلتر پیشرفته
            </Button>
          </div>
        </div>

        {/* Search and Filter Bar */}
        <Card className="bg-gray-800 border-gray-700 mb-6">
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="جستجو در محصولات..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="bg-gray-700 border-gray-600 text-white pr-10"
                />
              </div>
              
              <select 
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="bg-gray-700 border-gray-600 text-white rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {categories.map(category => (
                  <option key={category} value={category}>
                    {category === "all" ? "همه دسته‌بندی‌ها" : category}
                  </option>
                ))}
              </select>
            </div>
          </CardContent>
        </Card>

        {/* Stats Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card className="bg-gray-800 border-gray-700">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">کل محصولات</p>
                  <p className="text-2xl font-bold text-white">{products?.length || 0}</p>
                </div>
                <Package className="h-8 w-8 text-blue-400" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-gray-800 border-gray-700">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">نمایش داده شده</p>
                  <p className="text-2xl font-bold text-white">{filteredProducts?.length || 0}</p>
                </div>
                <Eye className="h-8 w-8 text-green-400" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-gray-800 border-gray-700">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">دسته‌بندی‌ها</p>
                  <p className="text-2xl font-bold text-white">{categories.length - 1}</p>
                </div>
                <Tag className="h-8 w-8 text-purple-400" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-gray-800 border-gray-700">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">میانگین قیمت</p>
                  <p className="text-2xl font-bold text-white">
                    ${products ? (products.reduce((sum, p) => sum + p.price, 0) / products.length).toFixed(2) : "0.00"}
                  </p>
                </div>
                <DollarSign className="h-8 w-8 text-amber-400" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 gap-4">
          {filteredProducts && filteredProducts.length > 0 ? (
            filteredProducts.map((product) => (
              <Card key={product.id} className="bg-gray-800 border-gray-700 hover:border-gray-600 transition-all duration-300">
                <CardContent className="p-4">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    {/* Product Info */}
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold text-white line-clamp-1">
                          {product.title}
                        </h3>
                        <Badge variant="secondary" className="bg-blue-500/20 text-blue-300">
                          {product.category?.name || "بدون دسته‌بندی"}
                        </Badge>
                      </div>
                      
                      <p className="text-gray-400 text-sm mb-3 line-clamp-2">
                        {product.description || "بدون توضیحات"}
                      </p>
                      
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <div className="flex items-center gap-1">
                          <DollarSign className="h-3 w-3" />
                          قیمت: <span className="text-green-400 font-medium">${product.price}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(product.creationAt).toLocaleDateString('fa-IR')}
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" className="bg-gray-700 border-gray-600 text-white">
                        <Eye className="h-4 w-4 ml-1" />
                        مشاهده
                      </Button>
                      <Button size="sm" variant="outline" className="bg-gray-700 border-gray-600 text-white">
                        <Edit3 className="h-4 w-4 ml-1" />
                        ویرایش
                      </Button>
                      <Button size="sm" variant="destructive">
                        <Trash2 className="h-4 w-4 ml-1" />
                        حذف
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card className="bg-gray-800 border-gray-700">
              <CardContent className="p-8 text-center">
                <Archive className="h-16 w-16 text-gray-500 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-white mb-2">محصولی یافت نشد</h3>
                <p className="text-gray-400">
                  {searchTerm || selectedCategory !== "all" 
                    ? "هیچ محصولی با فیلترهای انتخاب شده مطابقت ندارد." 
                    : "هیچ موردی در بایگانی وجود ندارد."}
                </p>
                {(searchTerm || selectedCategory !== "all") && (
                  <Button 
                    variant="outline" 
                    className="mt-4 bg-gray-700 border-gray-600 text-white"
                    onClick={() => {
                      setSearchTerm("")
                      setSelectedCategory("all")
                    }}
                  >
                    حذف فیلترها
                  </Button>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Pagination */}
        {filteredProducts && filteredProducts.length > 0 && (
          <div className="flex justify-center mt-8">
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="bg-gray-800 border-gray-700 text-white">
                قبلی
              </Button>
              <Button size="sm" className="bg-blue-600 text-white">1</Button>
              <Button variant="outline" size="sm" className="bg-gray-800 border-gray-700 text-white">2</Button>
              <Button variant="outline" size="sm" className="bg-gray-800 border-gray-700 text-white">3</Button>
              <Button variant="outline" size="sm" className="bg-gray-800 border-gray-700 text-white">
                بعدی
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}