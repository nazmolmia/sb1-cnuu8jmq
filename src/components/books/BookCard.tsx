import React from 'react'
import { Link } from 'react-router-dom'
import { Star, ShoppingCart, Heart, Eye } from 'lucide-react'
import { Button } from '../ui/Button'
import { useCart } from '../../contexts/CartContext'
import { Database } from '../../lib/supabase'

type Book = Database['public']['Tables']['books']['Row']

interface BookCardProps {
  book: Book
  onQuickView?: (book: Book) => void
}

export const BookCard: React.FC<BookCardProps> = ({ book, onQuickView }) => {
  const { addToCart } = useCart()

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    addToCart(book.id)
  }

  const handleQuickView = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    onQuickView?.(book)
  }

  return (
    <div className="group relative bg-white rounded-lg shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 overflow-hidden">
      <Link to={`/book/${book.id}`}>
        {/* Book Cover */}
        <div className="relative overflow-hidden bg-gray-100">
          <img
            src={book.cover_image || 'https://images.pexels.com/photos/159866/books-book-pages-read-literature-159866.jpeg'}
            alt={book.title}
            className="w-full h-64 object-cover group-hover:scale-110 transition-transform duration-500"
          />
          
          {/* Overlay with actions */}
          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-300 flex items-center justify-center space-x-2">
            <Button
              size="sm"
              variant="primary"
              onClick={handleQuickView}
              className="opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-4 group-hover:translate-y-0"
            >
              <Eye className="h-4 w-4 mr-1" />
              Quick View
            </Button>
          </div>

          {/* Badges */}
          <div className="absolute top-2 left-2">
            {book.is_featured && (
              <span className="bg-accent-500 text-white px-2 py-1 rounded-full text-xs font-medium">
                Featured
              </span>
            )}
            {book.is_ebook && (
              <span className="bg-primary-500 text-white px-2 py-1 rounded-full text-xs font-medium mt-1 block w-fit">
                E-book
              </span>
            )}
          </div>

          {/* Wishlist Button */}
          <button className="absolute top-2 right-2 p-2 bg-white rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-gray-50">
            <Heart className="h-4 w-4 text-gray-600 hover:text-red-500" />
          </button>
        </div>

        {/* Book Info */}
        <div className="p-4">
          <h3 className="font-semibold text-gray-900 mb-1 line-clamp-2 group-hover:text-primary-600 transition-colors">
            {book.title}
          </h3>
          <p className="text-sm text-gray-600 mb-2">by {book.author}</p>
          
          {/* Rating */}
          <div className="flex items-center mb-2">
            <div className="flex items-center space-x-1">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`h-4 w-4 ${
                    i < Math.floor(book.rating)
                      ? 'text-yellow-400 fill-current'
                      : 'text-gray-300'
                  }`}
                />
              ))}
            </div>
            <span className="text-sm text-gray-500 ml-2">({book.rating})</span>
          </div>

          {/* Price and Stock */}
          <div className="flex items-center justify-between mb-3">
            <div>
              <span className="text-lg font-bold text-gray-900">${book.price}</span>
              {book.stock_quantity > 0 ? (
                <span className="text-xs text-success-600 block">In Stock ({book.stock_quantity})</span>
              ) : (
                <span className="text-xs text-error-600 block">Out of Stock</span>
              )}
            </div>
          </div>

          {/* Add to Cart Button */}
          <Button
            variant="primary"
            size="sm"
            className="w-full"
            onClick={handleAddToCart}
            disabled={book.stock_quantity === 0}
          >
            <ShoppingCart className="h-4 w-4 mr-2" />
            Add to Cart
          </Button>
        </div>
      </Link>
    </div>
  )
}