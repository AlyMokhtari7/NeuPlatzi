import * as React from "react"
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type UniqueIdentifier,
} from "@dnd-kit/core"
import { restrictToVerticalAxis } from "@dnd-kit/modifiers"
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import {
  IconChevronDown,
  IconChevronLeft,
  IconChevronRight,
  IconChevronsLeft,
  IconChevronsRight,
  IconCircleCheckFilled,
  IconDotsVertical,
  IconGripVertical,
  IconLayoutColumns,
  IconLoader,
  IconPlus,
  IconTrendingUp,
} from "@tabler/icons-react"
import type {
  ColumnDef,
  ColumnFiltersState,
  Row,
  SortingState,
  VisibilityState,
} from "@tanstack/react-table"
import {
  flexRender,
  getCoreRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table"
import { toast } from "sonner"
import { z } from "zod"
import axios from "axios"

import { useIsMobile } from "@/hooks/use-mobile"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"

// Updated schema to match API data structure
export const schema = z.object({
  id: z.number(),
  title: z.string(),
  price: z.number(),
  description: z.string(),
  category: z.object({
    id: z.number(),
    name: z.string(),
  }),
  images: z.array(z.string()),
  creationAt: z.string(),
  updatedAt: z.string(),
})

// Create a separate component for the drag handle
function DragHandle({ id }: { id: number }) {
  const { attributes, listeners } = useSortable({
    id,
  })

  return (
    <Button
      {...attributes}
      {...listeners}
      variant="ghost"
      size="icon"
      className="text-muted-foreground size-7 hover:bg-transparent"
    >
      <IconGripVertical className="text-muted-foreground size-3" />
      <span className="sr-only">برای جابجایی درگ کنید</span>
    </Button>
  )
}

const columns = (
  onRemoveProduct: (productId: number) => void,
  onEditProduct: (product: z.infer<typeof schema>) => void
): ColumnDef<z.infer<typeof schema>>[] => [
  {
    id: "drag",
    header: () => null,
    cell: ({ row }) => <DragHandle id={row.original.id} />,
  },
  {
    id: "select",
    header: ({ table }) => (
      <div className="flex items-center justify-center">
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && "indeterminate")
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
        />
      </div>
    ),
    cell: ({ row }) => (
      <div className="flex items-center justify-center">
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
        />
      </div>
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: "title",
    header: "نام محصول",
    cell: ({ row }) => {
      return <TableCellViewer item={row.original} onEdit={onEditProduct} />
    },
    enableHiding: false,
  },
  {
    accessorKey: "category.name",
    header: "دسته‌بندی",
    cell: ({ row }) => (
      <div className="w-32">
        <Badge variant="outline" className="text-muted-foreground px-1.5">
          {row.original.category.name}
        </Badge>
      </div>
    ),
  },
  {
    accessorKey: "price",
    header: "قیمت",
    cell: ({ row }) => (
      <div className="w-20 text-right font-medium">
        ${row.original.price}
      </div>
    ),
  },
  {
    accessorKey: "description",
    header: "توضیحات",
    cell: ({ row }) => (
      <div className="max-w-64">
        <p className="text-sm text-muted-foreground line-clamp-2">
          {row.original.description}
        </p>
      </div>
    ),
  },
  {
    accessorKey: "creationAt",
    header: "ایجاد‌شده در",
    cell: ({ row }) => (
      <div className="w-24 text-sm text-muted-foreground">
        {new Date(row.original.creationAt).toLocaleDateString()}
      </div>
    ),
  },
  {
    id: "actions",
    cell: ({ row }) => (
      <ProductActions 
        item={row.original} 
        onRemove={() => onRemoveProduct(row.original.id)}
        onEdit={() => onEditProduct(row.original)}
      />
    ),
  },
]

// Product actions component with remove functionality
function ProductActions({ item, onRemove, onEdit }: { 
  item: z.infer<typeof schema>, 
  onRemove: () => void,
  onEdit: () => void
}) {
  const handleRemove = async () => {
    try {
      await toast.promise(
        axios.delete(`https://api.escuelajs.co/api/v1/products/${item.id}`),
        {
          loading: `Removing ${item.title}...`,
          success: `${item.title} has been removed from the store`,
          error: "Failed to remove product",
        }
      )
      onRemove() // This will refresh the data
    } catch (error) {
      console.error("Error removing product:", error)
      toast.error("Failed to remove product")
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="data-[state=open]:bg-muted text-muted-foreground flex size-8"
          size="icon"
        >
          <IconDotsVertical />
          <span className="sr-only">بازکردن منو</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem onClick={onEdit}>
          ویرایش محصول
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem 
          variant="destructive"
          onClick={handleRemove}
          className="text-red-600 focus:text-red-600"
        >
          حذف
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function DraggableRow({ row }: { row: Row<z.infer<typeof schema>> }) {
  const { transform, transition, setNodeRef, isDragging } = useSortable({
    id: row.original.id,
  })

  return (
    <TableRow
      data-state={row.getIsSelected() && "selected"}
      data-dragging={isDragging}
      ref={setNodeRef}
      className="relative z-0 data-[dragging=true]:z-10 data-[dragging=true]:opacity-80"
      style={{
        transform: CSS.Transform.toString(transform),
        transition: transition,
      }}
    >
      {row.getVisibleCells().map((cell) => (
        <TableCell key={cell.id}>
          {flexRender(cell.column.columnDef.cell, cell.getContext())}
        </TableCell>
      ))}
    </TableRow>
  )
}

// Product Form Component
function ProductForm({ 
  product, 
  onSave, 
  onCancel,
  categories 
}: { 
  product?: z.infer<typeof schema> | null;
  onSave: (data: any) => void;
  onCancel: () => void;
  categories: Array<{ id: number; name: string }>;
}) {
  const [formData, setFormData] = React.useState({
    title: product?.title || "",
    price: product?.price || 0,
    description: product?.description || "",
    categoryId: product?.category.id.toString() || "",
    images: product?.images.join(", ") || ""
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate required fields
    if (!formData.title.trim() || !formData.description.trim() || !formData.images.trim()) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (formData.price <= 0) {
      toast.error("Price must be greater than 0");
      return;
    }

    if (!formData.categoryId) {
      toast.error("Please select a category");
      return;
    }

    const submitData = {
      title: formData.title.trim(),
      price: Number(formData.price),
      description: formData.description.trim(),
      categoryId: Number(formData.categoryId),
      images: formData.images.split(",").map(img => img.trim()).filter(img => img)
    };

    // Validate images array
    if (submitData.images.length === 0) {
      toast.error("Please provide at least one valid image URL");
      return;
    }

    console.log("Form submitted with data:", submitData);
    onSave(submitData);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor="title">نام محصول</Label>
          <Input
            id="title"
            value={formData.title}
            onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
            placeholder="Enter product title"
            required
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="price">قیمت ($)</Label>
          <Input
            id="price"
            type="number"
            value={formData.price}
            onChange={(e) => setFormData(prev => ({ ...prev, price: Number(e.target.value) }))}
            placeholder="0.00"
            min="0"
            step="0.01"
            required
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="category">دسته‌بندی</Label>
          <Select 
            value={formData.categoryId} 
            onValueChange={(value) => setFormData(prev => ({ ...prev, categoryId: value }))}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select a category" />
            </SelectTrigger>
            <SelectContent>
              {categories.map(category => (
                <SelectItem key={category.id} value={category.id.toString()}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="description">توضیحات</Label>
          <Textarea
            id="description"
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            placeholder="Enter product description"
            required
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="images">ادرس عکس ها (جدا‌شده با کاما)</Label>
          <Input
            id="images"
            value={formData.images}
            onChange={(e) => setFormData(prev => ({ ...prev, images: e.target.value }))}
            placeholder="https://example.com/image1.jpg, https://example.com/image2.jpg"
            required
          />
        </div>
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          لغو
        </Button>
        <Button type="submit">
          {product ? "Update Product" : "Create Product"}
        </Button>
      </DialogFooter>
    </form>
  )
}

// Fixed TableCellViewer component with proper drawer side
function TableCellViewer({ item, onEdit }: { 
  item: z.infer<typeof schema>, 
  onEdit: (product: z.infer<typeof schema>) => void 
}) {
  const isMobile = useIsMobile()

  return (
    <Drawer>
      <DrawerTrigger asChild>
        <Button variant="link" className="text-foreground w-fit px-0 text-left h-auto font-normal">
          {item.title}
        </Button>
      </DrawerTrigger>
      <DrawerContent side={isMobile ? "bottom" : "right"} className={isMobile ? "" : "max-w-md ml-auto h-full"}>
        <DrawerHeader className="gap-1 text-left">
          <DrawerTitle>{item.title}</DrawerTitle>
          <DrawerDescription>
            اطلاعات کامل محصول و جزئیات
          </DrawerDescription>
        </DrawerHeader>
        <div className="flex flex-col gap-4 overflow-y-auto px-4 text-sm flex-1">
          {item.images && item.images.length > 0 && (
            <img 
              src={item.images[0]} 
              alt={item.title}
              className="w-full h-48 object-cover rounded-lg"
            />
          )}
          
          <div className="grid gap-4">
            <div className="flex justify-between items-center">
              <span className="font-medium">قیمت:</span>
              <Badge variant="secondary">${item.price}</Badge>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="font-medium">دسته‌بندی:</span>
              <Badge variant="outline">{item.category.name}</Badge>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="font-medium">تولید شده در:</span>
              <span className="text-muted-foreground">
                {new Date(item.creationAt).toLocaleDateString()}
              </span>
            </div>
          </div>
          
          <Separator />
          
          <div>
            <h4 className="font-medium mb-2">توضیحات</h4>
            <p className="text-muted-foreground">{item.description}</p>
          </div>
        </div>
        <DrawerFooter>
          <Button onClick={() => onEdit(item)}>ویرایش محصول</Button>
          <DrawerClose asChild>
            <Button variant="outline">بستن</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}

export function DataTable() {
  const [data, setData] = React.useState<z.infer<typeof schema>[]>([])
  const [categories, setCategories] = React.useState<Array<{ id: number; name: string }>>([])
  const [loading, setLoading] = React.useState(true)
  const [rowSelection, setRowSelection] = React.useState({})
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({})
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [pagination, setPagination] = React.useState({
    pageIndex: 0,
    pageSize: 10,
  })
  const [isAddDialogOpen, setIsAddDialogOpen] = React.useState(false)
  const [editingProduct, setEditingProduct] = React.useState<z.infer<typeof schema> | null>(null)
  const sortableId = React.useId()
  const sensors = useSensors(
    useSensor(MouseSensor, {}),
    useSensor(TouchSensor, {}),
    useSensor(KeyboardSensor, {})
  )

  // Fetch data from API
  const fetchData = async () => {
    try {
      setLoading(true)
      const [productsResponse, categoriesResponse] = await Promise.all([
        axios.get("https://api.escuelajs.co/api/v1/products"),
        axios.get("https://api.escuelajs.co/api/v1/categories")
      ])
      
      if (Array.isArray(productsResponse.data)) {
        setData(productsResponse.data.slice(0, 50))
      } else {
        throw new Error("Invalid products data format")
      }
      
      if (Array.isArray(categoriesResponse.data)) {
        setCategories(categoriesResponse.data)
      } else {
        throw new Error("Invalid categories data format")
      }
    } catch (error) {
      console.error("Error fetching data:", error)
      toast.error("Failed to fetch data from API")
    } finally {
      setLoading(false)
    }
  }

  React.useEffect(() => {
    fetchData()
  }, [])

  // Function to remove a product from the API
  const handleRemoveProduct = async (productId: number) => {
    try {
      // Remove from local state immediately for better UX
      setData(prev => prev.filter(product => product.id !== productId))
      
      // Then call the API
      await axios.delete(`https://api.escuelajs.co/api/v1/products/${productId}`)
      
      toast.success("Product removed successfully")
    } catch (error) {
      // If API call fails, revert the local state
      fetchData()
      console.error("Error removing product:", error)
      toast.error("Failed to remove product")
    }
  }

  // Function to add a new product - FIXED VERSION
  const handleAddProduct = async (productData: any) => {
    try {
      console.log("Creating product with data:", productData);
      
      // The API expects specific field names and structure
      const createData = {
        title: productData.title,
        price: productData.price,
        description: productData.description,
        categoryId: productData.categoryId,
        images: productData.images
      };

      console.log("Sending to API:", createData);

      const response = await axios.post("https://api.escuelajs.co/api/v1/products", createData, {
        headers: {
          'Content-Type': 'application/json',
        },
        timeout: 10000, // 10 second timeout
      });
      
      console.log("API Response:", response);
      
      if (response.data && response.data.id) {
        setIsAddDialogOpen(false);
        fetchData(); // Refresh the data
        toast.success("Product created successfully");
      } else {
        throw new Error("Invalid response from server");
      }
    } catch (error: any) {
      console.error("Error adding product:", error);
      console.error("Error response:", error.response);
      
      // More detailed error message
      if (error.response) {
        // Try to get detailed error message from API response
        const errorMessage = error.response.data?.message || 
                            error.response.data?.errors?.join(', ') || 
                            `HTTP ${error.response.status}`;
        toast.error(`Failed to create product: ${errorMessage}`);
      } else if (error.request) {
        toast.error("Failed to create product: No response from server - check your internet connection");
      } else if (error.code === 'ECONNABORTED') {
        toast.error("Request timeout - server is not responding");
      } else {
        toast.error(`Failed to create product: ${error.message}`);
      }

      // Fallback: Add to local state for demo purposes if API fails
      if (error.response?.status === 400 || error.response?.status === 401) {
        toast.info("Adding product locally for demo purposes");
        const mockProduct = {
          ...createData,
          id: Date.now(), // Temporary ID
          category: categories.find(cat => cat.id === productData.categoryId) || { id: productData.categoryId, name: "Category" },
          creationAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        
        // Add to local state for demo
        setData(prev => [mockProduct, ...prev]);
        setIsAddDialogOpen(false);
        toast.success("Product created successfully (demo mode)");
      }
    }
  }

  // Function to edit a product
  const handleEditProduct = async (productData: any) => {
    if (!editingProduct) return

    try {
      // Ensure we're sending the complete product data structure the API expects
      const updateData = {
        title: productData.title,
        price: Number(productData.price),
        description: productData.description,
        categoryId: Number(productData.categoryId),
        images: productData.images
      }

      await axios.put(`https://api.escuelajs.co/api/v1/products/${editingProduct.id}`, updateData)
      setEditingProduct(null)
      // Refresh data after successful update
      fetchData()
      toast.success("Product updated successfully")
    } catch (error: any) {
      console.error("Error updating product:", error)
      toast.error(`Failed to update product: ${error.response?.data?.message || error.message}`)
    }
  }

  const dataIds = React.useMemo<UniqueIdentifier[]>(
    () => data?.map(({ id }) => id) || [],
    [data]
  )

  const table = useReactTable({
    data,
    columns: columns(handleRemoveProduct, (product) => setEditingProduct(product)),
    state: {
      sorting,
      columnVisibility,
      rowSelection,
      columnFilters,
      pagination,
    },
    getRowId: (row) => row.id.toString(),
    enableRowSelection: true,
    onRowSelectionChange: setRowSelection,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
  })

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (active && over && active.id !== over.id) {
      setData((data) => {
        const oldIndex = dataIds.indexOf(active.id)
        const newIndex = dataIds.indexOf(over.id)
        return arrayMove(data, oldIndex, newIndex)
      })
    }
  }

  // Add debug logging
  React.useEffect(() => {
    console.log("Current categories:", categories);
    console.log("Current data length:", data.length);
  }, [categories, data.length]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-2">
          <IconLoader className="h-8 w-8 animate-spin" />
          <p className="text-muted-foreground">بارگیری محصولات...</p>
        </div>
      </div>
    )
  }

  return (
    <>
      <Tabs defaultValue="products" className="w-full flex-col justify-start gap-6">
        <div className="flex items-center justify-between px-4 lg:px-6">
          <TabsList className="**:data-[slot=badge]:bg-muted-foreground/30 **:data-[slot=badge]:size-5 **:data-[slot=badge]:rounded-full **:data-[slot=badge]:px-1 flex">
            <TabsTrigger value="products">
              محصولات <Badge variant="secondary">{data.length}</Badge>
            </TabsTrigger>
            <TabsTrigger value="analytics">آمار</TabsTrigger>
            <TabsTrigger value="categories">دسته‌بندی‌ها</TabsTrigger>
          </TabsList>
          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  <IconLayoutColumns />
                  <span className="hidden lg:inline">سطون ها</span>
                  <IconChevronDown />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                {table
                  .getAllColumns()
                  .filter(
                    (column) =>
                      typeof column.accessorFn !== "undefined" &&
                      column.getCanHide()
                  )
                  .map((column) => {
                    return (
                      <DropdownMenuCheckboxItem
                        key={column.id}
                        className="capitalize"
                        checked={column.getIsVisible()}
                        onCheckedChange={(value) =>
                          column.toggleVisibility(!!value)
                        }
                      >
                        {column.id}
                      </DropdownMenuCheckboxItem>
                    )
                  })}
              </DropdownMenuContent>
            </DropdownMenu>

            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <IconPlus />
                  <span className="hidden lg:inline">افزودن محصول</span>
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>افزودن محصول</DialogTitle>
                  <DialogDescription>
                    محصولی اضافه کنید
                  </DialogDescription>
                </DialogHeader>
                <ProductForm
                  onSave={handleAddProduct}
                  onCancel={() => setIsAddDialogOpen(false)}
                  categories={categories}
                />
              </DialogContent>
            </Dialog>
          </div>
        </div>
        
        <TabsContent value="products" className="relative flex flex-col gap-4 overflow-auto px-4 lg:px-6">
          <div className="overflow-hidden rounded-lg border">
            <DndContext
              collisionDetection={closestCenter}
              modifiers={[restrictToVerticalAxis]}
              onDragEnd={handleDragEnd}
              sensors={sensors}
              id={sortableId}
            >
              <Table>
                <TableHeader className="bg-muted sticky top-0 z-10">
                  {table.getHeaderGroups().map((headerGroup) => (
                    <TableRow key={headerGroup.id}>
                      {headerGroup.headers.map((header) => {
                        return (
                          <TableHead key={header.id} colSpan={header.colSpan}>
                            {header.isPlaceholder
                              ? null
                              : flexRender(
                                  header.column.columnDef.header,
                                  header.getContext()
                                )}
                          </TableHead>
                        )
                      })}
                    </TableRow>
                  ))}
                </TableHeader>
                <TableBody className="**:data-[slot=table-cell]:first:w-8">
                  {table.getRowModel().rows?.length ? (
                    <SortableContext
                      items={dataIds}
                      strategy={verticalListSortingStrategy}
                    >
                      {table.getRowModel().rows.map((row) => (
                        <DraggableRow key={row.id} row={row} />
                      ))}
                    </SortableContext>
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={columns.length}
                        className="h-24 text-center"
                      >
                        محصولی یافت نشد.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </DndContext>
          </div>
          
          {/* Pagination */}
          <div className="flex items-center justify-between px-4">
            <div className="text-muted-foreground hidden flex-1 text-sm lg:flex">
              {table.getFilteredSelectedRowModel().rows.length} of{" "}
              {table.getFilteredRowModel().rows.length} سطر(ها) انتخاب شده.
            </div>
            <div className="flex w-full items-center gap-8 lg:w-fit">
              <div className="hidden items-center gap-2 lg:flex">
                <Label htmlFor="rows-per-page" className="text-sm font-medium">
                  سطر در صفحه
                </Label>
                <Select
                  value={`${table.getState().pagination.pageSize}`}
                  onValueChange={(value) => {
                    table.setPageSize(Number(value))
                  }}
                >
                  <SelectTrigger size="sm" className="w-20" id="rows-per-page">
                    <SelectValue
                      placeholder={table.getState().pagination.pageSize}
                    />
                  </SelectTrigger>
                  <SelectContent side="top">
                    {[10, 20, 30, 40, 50].map((pageSize) => (
                      <SelectItem key={pageSize} value={`${pageSize}`}>
                        {pageSize}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex w-fit items-center justify-center text-sm font-medium">
                صفحه {table.getState().pagination.pageIndex + 1} از{" "}
                {table.getPageCount()}
              </div>
              <div className="ml-auto flex items-center gap-2 lg:ml-0">
                <Button
                  variant="outline"
                  className="hidden h-8 w-8 p-0 lg:flex"
                  onClick={() => table.setPageIndex(0)}
                  disabled={!table.getCanPreviousPage()}
                >
                  <span className="sr-only">صفحه اول</span>
                  <IconChevronsLeft />
                </Button>
                <Button
                  variant="outline"
                  className="size-8"
                  size="icon"
                  onClick={() => table.previousPage()}
                  disabled={!table.getCanPreviousPage()}
                >
                  <span className="sr-only">صفحه قبل</span>
                  <IconChevronLeft />
                </Button>
                <Button
                  variant="outline"
                  className="size-8"
                  size="icon"
                  onClick={() => table.nextPage()}
                  disabled={!table.getCanNextPage()}
                >
                  <span className="sr-only">صفحه بعد</span>
                  <IconChevronRight />
                </Button>
                <Button
                  variant="outline"
                  className="hidden size-8 lg:flex"
                  size="icon"
                  onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                  disabled={!table.getCanNextPage()}
                >
                  <span className="sr-only">صفحه آخر</span>
                  <IconChevronsRight />
                </Button>
              </div>
            </div>
          </div>
        </TabsContent>
        
        <TabsContent value="analytics" className="flex flex-col px-4 lg:px-6">
          <div className="aspect-video w-full flex-1 rounded-lg border border-dashed flex items-center justify-center">
            <p className="text-muted-foreground">گزارش گیری از محصولات به زودی میرسد ...</p>
          </div>
        </TabsContent>
        
        <TabsContent value="categories" className="flex flex-col px-4 lg:px-6">
          <div className="aspect-video w-full flex-1 rounded-lg border border-dashed flex items-center justify-center">
            <p className="text-muted-foreground">مدیریت دسته‌بندی ها به زودی ...</p>
          </div>
        </TabsContent>
      </Tabs>

      {/* Edit Product Dialog */}
      <Dialog open={!!editingProduct} onOpenChange={(open) => !open && setEditingProduct(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>ویرایش محصول</DialogTitle>
            <DialogDescription>
              اپذیت جزییات محصول و اطلاعات آن
            </DialogDescription>
          </DialogHeader>
          {editingProduct && (
            <ProductForm
              product={editingProduct}
              onSave={handleEditProduct}
              onCancel={() => setEditingProduct(null)}
              categories={categories}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}