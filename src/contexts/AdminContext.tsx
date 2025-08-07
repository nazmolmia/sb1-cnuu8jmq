import React, { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import toast from 'react-hot-toast'

interface AdminUser {
  id: string
  email: string
  full_name: string
  role: 'super_admin' | 'admin' | 'manager' | 'staff'
  permissions: Record<string, boolean>
  is_active: boolean
  last_login?: string
  created_at: string
}

interface AdminContextType {
  adminUser: AdminUser | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
  hasPermission: (permission: string) => boolean
  refreshAdminUser: () => Promise<void>
}

const AdminContext = createContext<AdminContextType | undefined>(undefined)

export const useAdmin = () => {
  const context = useContext(AdminContext)
  if (context === undefined) {
    throw new Error('useAdmin must be used within an AdminProvider')
  }
  return context
}

interface AdminProviderProps {
  children: React.ReactNode
}

export const AdminProvider: React.FC<AdminProviderProps> = ({ children }) => {
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    checkAdminSession()
  }, [])

  const checkAdminSession = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession()
      
      if (session?.user) {
        await loadAdminUser(session.user.id)
      }
    } catch (error) {
      console.error('Error checking admin session:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadAdminUser = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('admin_users')
        .select('*')
        .eq('id', userId)
        .eq('is_active', true)
        .single()

      if (error) throw error

      setAdminUser(data)
    } catch (error) {
      console.error('Error loading admin user:', error)
      setAdminUser(null)
    }
  }

  const signIn = async (email: string, password: string) => {
    try {
      // First check if user exists in admin_users table
      const { data: adminData, error: adminError } = await supabase
        .from('admin_users')
        .select('*')
        .eq('email', email)
        .eq('is_active', true)
        .single()

      if (adminError || !adminData) {
        throw new Error('Invalid admin credentials')
      }

      // Sign in with Supabase Auth
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) throw error

      // Update last login
      await supabase
        .from('admin_users')
        .update({ last_login: new Date().toISOString() })
        .eq('id', data.user.id)

      setAdminUser(adminData)
      toast.success('Welcome to Admin Panel!')
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to sign in'
      toast.error(message)
      throw error
    }
  }

  const signOut = async () => {
    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw error

      setAdminUser(null)
      toast.success('Signed out successfully')
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to sign out'
      toast.error(message)
      throw error
    }
  }

  const hasPermission = (permission: string): boolean => {
    if (!adminUser) return false
    
    // Super admin has all permissions
    if (adminUser.role === 'super_admin') return true
    
    // Check specific permissions
    return adminUser.permissions[permission] === true
  }

  const refreshAdminUser = async () => {
    if (adminUser) {
      await loadAdminUser(adminUser.id)
    }
  }

  const value: AdminContextType = {
    adminUser,
    loading,
    signIn,
    signOut,
    hasPermission,
    refreshAdminUser,
  }

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>
}