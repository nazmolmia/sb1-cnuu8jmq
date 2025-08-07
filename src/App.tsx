import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './contexts/AuthContext'
import { AdminProvider } from './contexts/AdminContext'
import { CartProvider } from './contexts/CartContext'
import { Header } from './components/layout/Header'
import { Footer } from './components/layout/Footer'
import { AdminLayout } from './components/admin/AdminLayout'
import { AdminLogin } from './components/admin/AdminLogin'
import { Home } from './pages/Home'
import { Books } from './pages/Books'
import { Cart } from './pages/Cart'
import { AuthForm } from './components/auth/AuthForm'
import { AdminDashboard } from './pages/admin/AdminDashboard'
import { AdminBooks } from './pages/admin/AdminBooks'
import { useAdmin } from './contexts/AdminContext'

const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { adminUser, loading } = useAdmin()
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    )
  }
  
  return adminUser ? <>{children}</> : <Navigate to="/admin/login" replace />
}

function App() {
  return (
    <AuthProvider>
      <AdminProvider>
        <CartProvider>
          <Router>
            <div className="min-h-screen flex flex-col">
              <Toaster
                position="top-right"
                toastOptions={{
                  duration: 4000,
                  style: {
                    background: '#363636',
                    color: '#fff',
                  },
                }}
              />
              
              <Routes>
                {/* Admin Routes */}
                <Route path="/admin/login" element={<AdminLogin />} />
                <Route path="/admin/*" element={
                  <AdminRoute>
                    <AdminLayout>
                      <Routes>
                        <Route path="/" element={<AdminDashboard />} />
                        <Route path="/books" element={<AdminBooks />} />
                        <Route path="/categories" element={<div className="text-center py-12"><h1 className="text-2xl">Categories Management - Coming Soon</h1></div>} />
                        <Route path="/orders" element={<div className="text-center py-12"><h1 className="text-2xl">Orders Management - Coming Soon</h1></div>} />
                        <Route path="/users" element={<div className="text-center py-12"><h1 className="text-2xl">Users Management - Coming Soon</h1></div>} />
                        <Route path="/reports" element={<div className="text-center py-12"><h1 className="text-2xl">Reports - Coming Soon</h1></div>} />
                        <Route path="/settings" element={<div className="text-center py-12"><h1 className="text-2xl">Settings - Coming Soon</h1></div>} />
                      </Routes>
                    </AdminLayout>
                  </AdminRoute>
                } />
                
                {/* Public Routes */}
                <Route path="/auth" element={<AuthForm />} />
                <Route
                  path="/*"
                  element={
                    <>
                      <Header />
                      <main className="flex-1">
                        <Routes>
                          <Route path="/" element={<Home />} />
                          <Route path="/books" element={<Books />} />
                          <Route path="/cart" element={<Cart />} />
                          {/* Placeholder routes for navigation links */}
                          <Route path="/categories" element={<Books />} />
                          <Route path="/about" element={<div className="min-h-screen flex items-center justify-center"><h1 className="text-2xl">About Page</h1></div>} />
                          <Route path="/contact" element={<div className="min-h-screen flex items-center justify-center"><h1 className="text-2xl">Contact Page</h1></div>} />
                          <Route path="/wishlist" element={<div className="min-h-screen flex items-center justify-center"><h1 className="text-2xl">Wishlist Page</h1></div>} />
                          <Route path="/profile" element={<div className="min-h-screen flex items-center justify-center"><h1 className="text-2xl">Profile Page</h1></div>} />
                          <Route path="/orders" element={<div className="min-h-screen flex items-center justify-center"><h1 className="text-2xl">Orders Page</h1></div>} />
                          <Route path="/library" element={<div className="min-h-screen flex items-center justify-center"><h1 className="text-2xl">Library Page</h1></div>} />
                        </Routes>
                      </main>
                      <Footer />
                    </>
                  }
                />
              </Routes>
            </div>
          </Router>
        </CartProvider>
      </AdminProvider>
    </AuthProvider>
  )
}

export default App