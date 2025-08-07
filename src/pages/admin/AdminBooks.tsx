import React, { useState } from 'react'
import { Plus, Search, Filter, Edit, Trash2, Eye, AlertTriangle } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'
import { useBooks, useCategories } from '../../hooks/useAdminData'
import toast from 'react-hot-toast'

export const AdminBooks: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [selectedBook, setSelectedBook] = useState<any>(null)
  
  const { books, loading, addBook, updateBook, deleteBook } = useBooks({
    search: searchTerm,
    category: selectedCategory
  })
  const { categories } = useCategories()

  const [bookForm, setBookForm] = useState({
    title: '',
    author: '',
    isbn: '',
    description: '',
    price: '',
    cost_price: '',
    category: '',
    cover_image: '',
    publisher: '',
    publication_date: '',
    pages: '',
    language: 'English',
    stock_quantity: '',
    reorder_level: '10',
    is_ebook: false,
    is_featured: false,
    tags: '',
    admin_notes: '',
    supplier_info: ''
  })

  const resetForm = () => {
    setBookForm({
      title: '',
      author: '',
      isbn: '',
      description: '',
      price: '',
      cost_price: '',
      category: '',
      cover_image: '',
      publisher: '',
      publication_date: '',
      pages: '',
      language: 'English',
      stock_quantity: '',
      reorder_level: '10',
      is_ebook: false,
      is_featured: false,
      tags: '',
      admin_notes: '',
      supplier_info: ''
    })
  }

  const handleAddBook = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const bookData = {
        ...bookForm,
        price: parseFloat(bookForm.price),
        cost_price: bookForm.cost_price ? parseFloat(bookForm.cost_price) : null,
        pages: parseInt(bookForm.pages),
        stock_quantity: parseInt(bookForm.stock_quantity),
        reorder_level: parseInt(bookForm.reorder_level),
        tags: bookForm.tags ? bookForm.tags.split(',').map(tag => tag.trim()) : [],
        supplier_info: bookForm.supplier_info ? JSON.parse(bookForm.supplier_info) : {},
        rating: 0
      }

      await addBook(bookData)
      toast.success('Book added successfully!')
      setIsAddModalOpen(false)
      resetForm()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to add book')
    }
  }

  const handleEditBook = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedBook) return

    try {
      const bookData = {
        ...bookForm,
        price: parseFloat(bookForm.price),
        cost_price: bookForm.cost_price ? parseFloat(bookForm.cost_price) : null,
        pages: parseInt(bookForm.pages),
        stock_quantity: parseInt(bookForm.stock_quantity),
        reorder_level: parseInt(bookForm.reorder_level),
        tags: bookForm.tags ? bookForm.tags.split(',').map(tag => tag.trim()) : [],
        supplier_info: bookForm.supplier_info ? JSON.parse(bookForm.supplier_info) : {}
      }

      await updateBook(selectedBook.id, bookData)
      toast.success('Book updated successfully!')
      setIsEditModalOpen(false)
      setSelectedBook(null)
      resetForm()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to update book')
    }
  }

  const handleDeleteBook = async (book: any) => {
    if (window.confirm(`Are you sure you want to delete "${book.title}"?`)) {
      try {
        await deleteBook(book.id)
        toast.success('Book deleted successfully!')
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'Failed to delete book')
      }
    }
  }

  const openEditModal = (book: any) => {
    setSelectedBook(book)
    setBookForm({
      title: book.title,
      author: book.author,
      isbn: book.isbn,
      description: book.description,
      price: book.price.toString(),
      cost_price: book.cost_price?.toString() || '',
      category: book.category,
      cover_image: book.cover_image,
      publisher: book.publisher,
      publication_date: book.publication_date,
      pages: book.pages.toString(),
      language: book.language,
      stock_quantity: book.stock_quantity.toString(),
      reorder_level: book.reorder_level.toString(),
      is_ebook: book.is_ebook,
      is_featured: book.is_featured,
      tags: book.tags?.join(', ') || '',
      admin_notes: book.admin_notes || '',
      supplier_info: book.supplier_info ? JSON.stringify(book.supplier_info, null, 2) : ''
    })
    setIsEditModalOpen(true)
  }

  const BookForm = ({ onSubmit, submitText }: { onSubmit: (e: React.FormEvent) => void, submitText: string }) => (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Title *"
          value={bookForm.title}
          onChange={(e) => setBookForm(prev => ({ ...prev, title: e.target.value }))}
          required
        />
        <Input
          label="Author *"
          value={bookForm.author}
          onChange={(e) => setBookForm(prev => ({ ...prev, author: e.target.value }))}
          required
        />
        <Input
          label="ISBN *"
          value={bookForm.isbn}
          onChange={(e) => setBookForm(prev => ({ ...prev, isbn: e.target.value }))}
          required
        />
        <select
          value={bookForm.category}
          onChange={(e) => setBookForm(prev => ({ ...prev, category: e.target.value }))}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
          required
        >
          <option value="">Select Category *</option>
          {categories.map(cat => (
            <option key={cat.id} value={cat.name}>{cat.name}</option>
          ))}
        </select>
        <Input
          label="Price *"
          type="number"
          step="0.01"
          value={bookForm.price}
          onChange={(e) => setBookForm(prev => ({ ...prev, price: e.target.value }))}
          required
        />
        <Input
          label="Cost Price"
          type="number"
          step="0.01"
          value={bookForm.cost_price}
          onChange={(e) => setBookForm(prev => ({ ...prev, cost_price: e.target.value }))}
        />
        <Input
          label="Stock Quantity *"
          type="number"
          value={bookForm.stock_quantity}
          onChange={(e) => setBookForm(prev => ({ ...prev, stock_quantity: e.target.value }))}
          required
        />
        <Input
          label="Reorder Level"
          type="number"
          value={bookForm.reorder_level}
          onChange={(e) => setBookForm(prev => ({ ...prev, reorder_level: e.target.value }))}
        />
        <Input
          label="Publisher"
          value={bookForm.publisher}
          onChange={(e) => setBookForm(prev => ({ ...prev, publisher: e.target.value }))}
        />
        <Input
          label="Publication Date"
          type="date"
          value={bookForm.publication_date}
          onChange={(e) => setBookForm(prev => ({ ...prev, publication_date: e.target.value }))}
        />
        <Input
          label="Pages"
          type="number"
          value={bookForm.pages}
          onChange={(e) => setBookForm(prev => ({ ...prev, pages: e.target.value }))}
        />
        <Input
          label="Language"
          value={bookForm.language}
          onChange={(e) => setBookForm(prev => ({ ...prev, language: e.target.value }))}
        />
      </div>
      
      <Input
        label="Cover Image URL"
        value={bookForm.cover_image}
        onChange={(e) => setBookForm(prev => ({ ...prev, cover_image: e.target.value }))}
      />
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
        <textarea
          value={bookForm.description}
          onChange={(e) => setBookForm(prev => ({ ...prev, description: e.target.value }))}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
      </div>
      
      <Input
        label="Tags (comma separated)"
        value={bookForm.tags}
        onChange={(e) => setBookForm(prev => ({ ...prev, tags: e.target.value }))}
        placeholder="fiction, bestseller, award-winning"
      />
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Admin Notes</label>
        <textarea
          value={bookForm.admin_notes}
          onChange={(e) => setBookForm(prev => ({ ...prev, admin_notes: e.target.value }))}
          rows={2}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
          placeholder="Internal notes for admin use"
        />
      </div>
      
      <div className="flex items-center space-x-6">
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={bookForm.is_ebook}
            onChange={(e) => setBookForm(prev => ({ ...prev, is_ebook: e.target.checked }))}
            className="mr-2"
          />
          <span className="text-sm text-gray-700">E-book</span>
        </label>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={bookForm.is_featured}
            onChange={(e) => setBookForm(prev => ({ ...prev, is_featured: e.target.checked }))}
            className="mr-2"
          />
          <span className="text-sm text-gray-700">Featured</span>
        </label>
      </div>
      
      <div className="flex justify-end space-x-3 pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            setIsAddModalOpen(false)
            setIsEditModalOpen(false)
            resetForm()
          }}
        >
          Cancel
        </Button>
        <Button type="submit">
          {submitText}
        </Button>
      </div>
    </form>
  )

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-300 rounded mb-4 w-1/4"></div>
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex items-center space-x-4">
                  <div className="w-16 h-20 bg-gray-300 rounded"></div>
                  <div className="flex-1">
                    <div className="h-4 bg-gray-300 rounded mb-2"></div>
                    <div className="h-3 bg-gray-300 rounded w-1/2"></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 font-serif">Books Management</h1>
          <p className="text-gray-600 mt-1">Manage your book inventory and catalog</p>
        </div>
        <Button onClick={() => setIsAddModalOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add New Book
        </Button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search books by title, author, or ISBN..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>
          <div className="sm:w-48">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">All Categories</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.name}>{cat.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Books Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Book
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Category
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Price
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Stock
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {books.map((book) => (
                <tr key={book.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <img
                        src={book.cover_image || 'https://images.pexels.com/photos/159866/books-book-pages-read-literature-159866.jpeg'}
                        alt={book.title}
                        className="w-12 h-16 object-cover rounded"
                      />
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{book.title}</div>
                        <div className="text-sm text-gray-500">by {book.author}</div>
                        <div className="text-xs text-gray-400">ISBN: {book.isbn}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2 py-1 text-xs font-medium bg-gray-100 text-gray-800 rounded-full">
                      {book.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">${book.price}</div>
                    {book.cost_price && (
                      <div className="text-xs text-gray-500">Cost: ${book.cost_price}</div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <span className="text-sm font-medium text-gray-900">{book.stock_quantity}</span>
                      {book.stock_quantity <= book.reorder_level && (
                        <AlertTriangle className="h-4 w-4 text-red-500 ml-2" />
                      )}
                    </div>
                    <div className="text-xs text-gray-500">Reorder at: {book.reorder_level}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex flex-col space-y-1">
                      {book.is_featured && (
                        <span className="px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 rounded-full">
                          Featured
                        </span>
                      )}
                      {book.is_ebook && (
                        <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
                          E-book
                        </span>
                      )}
                      {book.stock_quantity === 0 && (
                        <span className="px-2 py-1 text-xs font-medium bg-red-100 text-red-800 rounded-full">
                          Out of Stock
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end space-x-2">
                      <button
                        onClick={() => openEditModal(book)}
                        className="text-primary-600 hover:text-primary-900"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteBook(book)}
                        className="text-red-600 hover:text-red-900"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Book Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add New Book"
        size="xl"
      >
        <BookForm onSubmit={handleAddBook} submitText="Add Book" />
      </Modal>

      {/* Edit Book Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Book"
        size="xl"
      >
        <BookForm onSubmit={handleEditBook} submitText="Update Book" />
      </Modal>
    </div>
  )
}