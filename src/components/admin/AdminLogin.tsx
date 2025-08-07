import React, { useState } from 'react'
import { Eye, EyeOff, Lock, Mail, Shield } from 'lucide-react'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { useAdmin } from '../../contexts/AdminContext'

export const AdminLogin: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  })

  const { signIn } = useAdmin()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      await signIn(formData.email, formData.password)
    } catch (error) {
      // Error is handled in the context
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Branding */}
      <div className="hidden lg:block lg:w-1/2 relative bg-gradient-to-br from-primary-900 via-primary-800 to-secondary-900">
        <div className="absolute inset-0 bg-black opacity-20"></div>
        <div className="absolute inset-0 flex items-center justify-center text-white p-8">
          <div className="max-w-lg text-center">
            <div className="bg-white bg-opacity-10 p-4 rounded-full w-20 h-20 mx-auto mb-8 flex items-center justify-center">
              <Shield className="h-10 w-10 text-white" />
            </div>
            <h2 className="text-4xl font-bold font-serif mb-6">
              Admin Control Center
            </h2>
            <p className="text-xl leading-relaxed opacity-90">
              Manage your bookstore with powerful administrative tools. 
              Monitor sales, inventory, orders, and customer data from one central dashboard.
            </p>
            <div className="mt-8 grid grid-cols-2 gap-4 text-sm">
              <div className="bg-white bg-opacity-10 p-4 rounded-lg">
                <div className="font-semibold mb-1">Real-time Analytics</div>
                <div className="opacity-75">Track performance metrics</div>
              </div>
              <div className="bg-white bg-opacity-10 p-4 rounded-lg">
                <div className="font-semibold mb-1">Inventory Management</div>
                <div className="opacity-75">Monitor stock levels</div>
              </div>
              <div className="bg-white bg-opacity-10 p-4 rounded-lg">
                <div className="font-semibold mb-1">Order Processing</div>
                <div className="opacity-75">Manage customer orders</div>
              </div>
              <div className="bg-white bg-opacity-10 p-4 rounded-lg">
                <div className="font-semibold mb-1">User Management</div>
                <div className="opacity-75">Control access & permissions</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-gray-50">
        <div className="max-w-md w-full">
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="text-center mb-8">
              <div className="bg-primary-100 p-3 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <Shield className="h-8 w-8 text-primary-600" />
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Admin Login
              </h1>
              <p className="text-gray-600">
                Sign in to access the administrative dashboard
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <Input
                  type="email"
                  placeholder="Admin Email"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  className="pl-10"
                  required
                />
              </div>

              <div className="relative">
                <Lock className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <Input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Password"
                  value={formData.password}
                  onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                  className="pl-10 pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>

              <Button
                type="submit"
                size="lg"
                className="w-full"
                loading={loading}
              >
                Sign In to Admin Panel
              </Button>
            </form>

            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
              <h3 className="text-sm font-medium text-gray-900 mb-2">Demo Credentials:</h3>
              <div className="text-xs text-gray-600 space-y-1">
                <div><strong>Email:</strong> admin@nazmolbookshop.com</div>
                <div><strong>Password:</strong> admin123</div>
              </div>
            </div>

            <div className="mt-6 text-center text-xs text-gray-500">
              <p>Secure admin access with role-based permissions</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}