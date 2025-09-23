import * as React from "react"
import axios from "axios"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"

type User = {
  id: number
  name: string
  email: string
  website?: string
  phone?: string
}

export function UsersPage() {
  const [users, setUsers] = React.useState<User[]>([])
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const fetchUsers = React.useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await axios.get("https://jsonplaceholder.typicode.com/users")
      
      console.log("API Response:", res.data)
      
      let usersData: any[] = []
      
      if (Array.isArray(res.data)) {
        usersData = res.data
      } else if (res.data && typeof res.data === 'object') {
        if (Array.isArray(res.data.users)) {
          usersData = res.data.users
        } else if (Array.isArray(res.data.data)) {
          usersData = res.data.data
        } else {
          usersData = Object.values(res.data).filter(item => 
            Array.isArray(item)
          ).flat()
        }
      }
      
      const normalizedUsers = usersData
        .filter(user => user && (user.id || user.name || user.email))
        .map(user => ({
          id: user.id || 0,
          name: user.name || 'Unknown',
          email: user.email || 'No email',
          website: user.website || '',
          phone: user.phone || ''
        }))
      
      console.log("Normalized users:", normalizedUsers)
      setUsers(normalizedUsers)
      
    } catch (err: any) {
      console.error("Fetch error:", err)
      setError(err?.message || "Failed to fetch users")
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => {
    fetchUsers()
  }, [fetchUsers])

  if (loading) {
    return (
      <div className="p-6">
        <Skeleton className="h-8 w-48 mb-6" />
        <Card className="p-6">
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex space-x-4">
                <Skeleton className="h-6 w-6 rounded-full" />
                <Skeleton className="h-6 flex-1" />
                <Skeleton className="h-6 w-32" />
                <Skeleton className="h-6 w-48" />
              </div>
            ))}
          </div>
        </Card>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-6">
        <Card className="p-6 text-center">
          <div className="mb-4 text-red-500">{error}</div>
          <Button onClick={fetchUsers}>تلاش مجدد</Button>
        </Card>
      </div>
    )
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">لیست کاربران</h2>
        <div className="flex items-center space-x-2">
          <Badge variant="secondary" className="px-3 py-1">
            {users.length} کاربر
          </Badge>
          <Button onClick={fetchUsers} variant="outline" size="sm">
            بروزرسانی
          </Button>
        </div>
      </div>

      <Card>
        <Table>
          <TableCaption>لیست تمام کاربران سیستم</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[80px]">ID</TableHead>
              <TableHead>نام کاربر</TableHead>
              <TableHead>ایمیل</TableHead>
              <TableHead>وبسایت</TableHead>
              <TableHead>تلفن</TableHead>
              <TableHead className="text-right">وضعیت</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.length > 0 ? (
              users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="font-medium">{user.id}</TableCell>
                  <TableCell>
                    <div className="font-medium">{user.name}</div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm text-muted-foreground">
                      {user.email}
                    </div>
                  </TableCell>
                  <TableCell>
                    {user.website ? (
                      <a 
                        href={`http://${user.website}`} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline text-sm"
                      >
                        {user.website}
                      </a>
                    ) : (
                      <span className="text-muted-foreground text-sm">ندارد</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">{user.phone || 'ندارد'}</div>
                  </TableCell>
                  <TableCell className="text-right">
                    <Badge variant="outline" className="bg-green-50 text-green-700">
                      فعال
                    </Badge>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8">
                  <div className="text-muted-foreground">
                    هیچ کاربری پیدا نشد.
                    <Button 
                      onClick={fetchUsers} 
                      variant="ghost" 
                      className="mt-2 mr-2"
                    >
                      تلاش مجدد
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  )
}

export default UsersPage