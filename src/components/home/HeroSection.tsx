import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Star, Users, BookOpen } from 'lucide-react'
import { Button } from '../ui/Button'

export const HeroSection: React.FC = () => {
  return (
    <section className="relative bg-gradient-to-br from-primary-900 via-primary-800 to-secondary-900 text-white overflow-hidden">
      <div className="absolute inset-0 bg-black opacity-20"></div>
      <div className="absolute inset-0">
        <img
          src="https://images.pexels.com/photos/1370295/pexels-photo-1370295.jpeg?auto=compress&cs=tinysrgb&w=1920"
          alt="Library background"
          className="w-full h-full object-cover opacity-30"
        />
      </div>
      
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="text-center lg:text-left">
            <h1 className="text-4xl lg:text-6xl font-bold font-serif mb-6 animate-fade-in">
              Discover Your Next
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-300 to-secondary-300 block">
                Great Read
              </span>
            </h1>
            
            <p className="text-xl lg:text-2xl text-gray-200 mb-8 leading-relaxed animate-slide-up">
              Explore our premium collection of over 100,000 books, e-books, and audiobooks. 
              From bestsellers to hidden gems, find your perfect match today.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 mb-12 animate-slide-up">
              <Link to="/books">
                <Button size="lg" className="bg-white text-primary-900 hover:bg-gray-100 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300">
                  Explore Books
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link to="/deals">
                <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-primary-900 transition-all duration-300">
                  Special Offers
                </Button>
              </Link>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-8 animate-fade-in">
              <div className="text-center">
                <div className="flex items-center justify-center mb-2">
                  <BookOpen className="h-8 w-8 text-primary-300" />
                </div>
                <div className="text-2xl font-bold">100K+</div>
                <div className="text-sm text-gray-300">Books Available</div>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center mb-2">
                  <Users className="h-8 w-8 text-primary-300" />
                </div>
                <div className="text-2xl font-bold">50K+</div>
                <div className="text-sm text-gray-300">Happy Readers</div>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center mb-2">
                  <Star className="h-8 w-8 text-yellow-400 fill-current" />
                </div>
                <div className="text-2xl font-bold">4.9</div>
                <div className="text-sm text-gray-300">Average Rating</div>
              </div>
            </div>
          </div>

          {/* Featured Books Preview */}
          <div className="hidden lg:block">
            <div className="relative">
              <div className="grid grid-cols-2 gap-4 transform rotate-3 hover:rotate-0 transition-transform duration-500">
                <div className="space-y-4">
                  <img
                    src="https://images.pexels.com/photos/46274/pexels-photo-46274.jpeg?auto=compress&cs=tinysrgb&w=300"
                    alt="Featured book"
                    className="w-full h-48 object-cover rounded-lg shadow-2xl hover:shadow-3xl transition-shadow duration-300"
                  />
                  <img
                    src="https://images.pexels.com/photos/159711/books-bookstore-book-reading-159711.jpeg?auto=compress&cs=tinysrgb&w=300"
                    alt="Featured book"
                    className="w-full h-32 object-cover rounded-lg shadow-2xl hover:shadow-3xl transition-shadow duration-300"
                  />
                </div>
                <div className="space-y-4 mt-8">
                  <img
                    src="https://images.pexels.com/photos/256541/pexels-photo-256541.jpeg?auto=compress&cs=tinysrgb&w=300"
                    alt="Featured book"
                    className="w-full h-32 object-cover rounded-lg shadow-2xl hover:shadow-3xl transition-shadow duration-300"
                  />
                  <img
                    src="https://images.pexels.com/photos/1834406/pexels-photo-1834406.jpeg?auto=compress&cs=tinysrgb&w=300"
                    alt="Featured book"
                    className="w-full h-48 object-cover rounded-lg shadow-2xl hover:shadow-3xl transition-shadow duration-300"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Decorative Elements */}
      <div className="absolute bottom-0 left-0 w-full overflow-hidden">
        <svg
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
          className="relative block w-full h-12 text-white"
        >
          <path
            d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V0H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z"
            fill="currentColor"
          ></path>
        </svg>
      </div>
    </section>
  )
}