import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

export interface DashboardStats {
  totalBooks: number
  totalOrders: number
  totalUsers: number
  totalRevenue: number
  lowStockBooks: number
  pendingOrders: number
  todayOrders: number
  todayRevenue: number
}

export interface BookWithCategory {
  id: string
  title: string
  author: string
  isbn: string
  description: string
  price: number
  category: string
  cover_image: string
  publisher: string
  publication_date: string
  pages: number
  language: string
  rating: number
  stock_quantity: number
  is_ebook: boolean
  is_featured: boolean
  tags: string[]
  admin_notes?: string
  cost_price?: number
  profit_margin?: number
  reorder_level: number
  supplier_info?: Record<string, any>
  created_at: string
  updated_at: string
}

export interface Category {
  id: string
  name: string
  slug: string
  description?: string
  parent_id?: string
  image_url?: string
  sort_order: number
  is_active: boolean
  meta_title?: string
  meta_description?: string
  created_at: string
  updated_at: string
}

export interface OrderWithDetails {
  id: string
  user_id: string
  total_amount: number
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled'
  shipping_address: any
  payment_method: string
  payment_status: 'pending' | 'completed' | 'failed'
  admin_notes?: string
  processed_by?: string
  processed_at?: string
  created_at: string
  updated_at: string
  user?: {
    email: string
    full_name: string
  }
  order_items?: Array<{
    id: string
    book_id: string
    quantity: number
    price: number
    book: {
      title: string
      author: string
      cover_image: string
    }
  }>
}

export interface InventoryAlert {
  id: string
  book_id: string
  alert_type: 'low_stock' | 'out_of_stock' | 'reorder'
  threshold_value?: number
  current_stock: number
  message: string
  is_resolved: boolean
  resolved_at?: string
  resolved_by?: string
  created_at: string
  book: {
    title: string
    author: string
    cover_image: string
  }
}

export const useDashboardStats = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchDashboardStats()
  }, [])

  const fetchDashboardStats = async () => {
    try {
      setLoading(true)
      setError(null)

      // Fetch all stats in parallel
      const [
        booksResult,
        ordersResult,
        usersResult,
        revenueResult,
        lowStockResult,
        pendingOrdersResult,
        todayOrdersResult,
        todayRevenueResult
      ] = await Promise.all([
        supabase.from('books').select('id', { count: 'exact', head: true }),
        supabase.from('orders').select('id', { count: 'exact', head: true }),
        supabase.from('profiles').select('id', { count: 'exact', head: true }),
        supabase.from('orders').select('total_amount').eq('payment_status', 'completed'),
        supabase.from('books').select('id', { count: 'exact', head: true }).lte('stock_quantity', 10),
        supabase.from('orders').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
        supabase.from('orders').select('id', { count: 'exact', head: true }).gte('created_at', new Date().toISOString().split('T')[0]),
        supabase.from('orders').select('total_amount').eq('payment_status', 'completed').gte('created_at', new Date().toISOString().split('T')[0])
      ])

      const totalRevenue = revenueResult.data?.reduce((sum, order) => sum + order.total_amount, 0) || 0
      const todayRevenue = todayRevenueResult.data?.reduce((sum, order) => sum + order.total_amount, 0) || 0

      setStats({
        totalBooks: booksResult.count || 0,
        totalOrders: ordersResult.count || 0,
        totalUsers: usersResult.count || 0,
        totalRevenue,
        lowStockBooks: lowStockResult.count || 0,
        pendingOrders: pendingOrdersResult.count || 0,
        todayOrders: todayOrdersResult.count || 0,
        todayRevenue
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch dashboard stats')
    } finally {
      setLoading(false)
    }
  }

  return { stats, loading, error, refetch: fetchDashboardStats }
}

export const useBooks = (filters: { category?: string; search?: string } = {}) => {
  const [books, setBooks] = useState<BookWithCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchBooks()
  }, [filters.category, filters.search])

  const fetchBooks = async () => {
    try {
      setLoading(true)
      setError(null)

      let query = supabase.from('books').select('*')

      if (filters.category) {
        query = query.eq('category', filters.category)
      }

      if (filters.search) {
        query = query.or(`title.ilike.%${filters.search}%,author.ilike.%${filters.search}%,isbn.ilike.%${filters.search}%`)
      }

      const { data, error } = await query.order('created_at', { ascending: false })

      if (error) throw error

      setBooks(data || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch books')
    } finally {
      setLoading(false)
    }
  }

  const addBook = async (bookData: Partial<BookWithCategory>) => {
    try {
      const { data, error } = await supabase
        .from('books')
        .insert([bookData])
        .select()
        .single()

      if (error) throw error

      setBooks(prev => [data, ...prev])
      return data
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to add book')
    }
  }

  const updateBook = async (id: string, bookData: Partial<BookWithCategory>) => {
    try {
      const { data, error } = await supabase
        .from('books')
        .update({ ...bookData, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single()

      if (error) throw error

      setBooks(prev => prev.map(book => book.id === id ? data : book))
      return data
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to update book')
    }
  }

  const deleteBook = async (id: string) => {
    try {
      const { error } = await supabase
        .from('books')
        .delete()
        .eq('id', id)

      if (error) throw error

      setBooks(prev => prev.filter(book => book.id !== id))
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to delete book')
    }
  }

  return { books, loading, error, refetch: fetchBooks, addBook, updateBook, deleteBook }
}

export const useCategories = () => {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchCategories()
  }, [])

  const fetchCategories = async () => {
    try {
      setLoading(true)
      setError(null)

      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('sort_order', { ascending: true })

      if (error) throw error

      setCategories(data || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch categories')
    } finally {
      setLoading(false)
    }
  }

  const addCategory = async (categoryData: Partial<Category>) => {
    try {
      const { data, error } = await supabase
        .from('categories')
        .insert([categoryData])
        .select()
        .single()

      if (error) throw error

      setCategories(prev => [...prev, data])
      return data
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to add category')
    }
  }

  const updateCategory = async (id: string, categoryData: Partial<Category>) => {
    try {
      const { data, error } = await supabase
        .from('categories')
        .update({ ...categoryData, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single()

      if (error) throw error

      setCategories(prev => prev.map(cat => cat.id === id ? data : cat))
      return data
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to update category')
    }
  }

  const deleteCategory = async (id: string) => {
    try {
      const { error } = await supabase
        .from('categories')
        .delete()
        .eq('id', id)

      if (error) throw error

      setCategories(prev => prev.filter(cat => cat.id !== id))
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to delete category')
    }
  }

  return { categories, loading, error, refetch: fetchCategories, addCategory, updateCategory, deleteCategory }
}

export const useOrders = (filters: { status?: string; search?: string } = {}) => {
  const [orders, setOrders] = useState<OrderWithDetails[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchOrders()
  }, [filters.status, filters.search])

  const fetchOrders = async () => {
    try {
      setLoading(true)
      setError(null)

      let query = supabase
        .from('orders')
        .select(`
          *,
          user:profiles(email, full_name),
          order_items(
            id,
            book_id,
            quantity,
            price,
            book:books(title, author, cover_image)
          )
        `)

      if (filters.status) {
        query = query.eq('status', filters.status)
      }

      const { data, error } = await query.order('created_at', { ascending: false })

      if (error) throw error

      setOrders(data || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch orders')
    } finally {
      setLoading(false)
    }
  }

  const updateOrderStatus = async (id: string, status: string, adminNotes?: string) => {
    try {
      const { data, error } = await supabase
        .from('orders')
        .update({
          status,
          admin_notes: adminNotes,
          processed_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single()

      if (error) throw error

      setOrders(prev => prev.map(order => order.id === id ? { ...order, ...data } : order))
      return data
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to update order')
    }
  }

  return { orders, loading, error, refetch: fetchOrders, updateOrderStatus }
}

export const useInventoryAlerts = () => {
  const [alerts, setAlerts] = useState<InventoryAlert[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchAlerts()
  }, [])

  const fetchAlerts = async () => {
    try {
      setLoading(true)
      setError(null)

      const { data, error } = await supabase
        .from('inventory_alerts')
        .select(`
          *,
          book:books(title, author, cover_image)
        `)
        .eq('is_resolved', false)
        .order('created_at', { ascending: false })

      if (error) throw error

      setAlerts(data || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch inventory alerts')
    } finally {
      setLoading(false)
    }
  }

  const resolveAlert = async (id: string) => {
    try {
      const { data, error } = await supabase
        .from('inventory_alerts')
        .update({
          is_resolved: true,
          resolved_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single()

      if (error) throw error

      setAlerts(prev => prev.filter(alert => alert.id !== id))
      return data
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to resolve alert')
    }
  }

  const checkInventoryLevels = async () => {
    try {
      const { error } = await supabase.rpc('check_inventory_levels')
      if (error) throw error
      
      await fetchAlerts()
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to check inventory levels')
    }
  }

  return { alerts, loading, error, refetch: fetchAlerts, resolveAlert, checkInventoryLevels }
}