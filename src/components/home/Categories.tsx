import React from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, Heart, Zap, Briefcase, Palette, Cpu } from 'lucide-react'

export const Categories: React.FC = () => {
  const categories = [
    {
      name: 'Fiction',
      icon: BookOpen,
      color: 'from-purple-500 to-pink-500',
      description: 'Immerse yourself in captivating stories',
      count: '15,000+'
    },
    {
      name: 'Romance',
      icon: Heart,
      color: 'from-pink-500 to-red-500',
      description: 'Love stories that touch the heart',
      count: '8,500+'
    },
    {
      name: 'Thriller',
      icon: Zap,
      color: 'from-yellow-500 to-orange-500',
      description: 'Edge-of-your-seat excitement',
      count: '6,200+'
    },
    {
      name: 'Business',
      icon: Briefcase,
      color: 'from-blue-500 to-indigo-500',
      description: 'Professional development and success',
      count: '4,800+'
    },
    {
      name: 'Art & Design',
      icon: Palette,
      color: 'from-green-500 to-teal-500',
      description: 'Creative inspiration and techniques',
      count: '3,400+'
    },
    {
      name: 'Technology',
      icon: Cpu,
      color: 'from-indigo-500 to-purple-500',
      description: 'Latest in tech and innovation',
      count: '5,100+'
    }
  ]

  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4 font-serif">
            Browse by Category
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Find exactly what you're looking for in our carefully organized categories
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((category) => {
            const IconComponent = category.icon
            return (
              <Link
                key={category.name}
                to={`/books?category=${encodeURIComponent(category.name)}`}
                className="group relative overflow-hidden bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2"
              >
                <div className={`absolute inset-0 bg-gradient-to-r ${category.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300`}></div>
                
                <div className="relative p-6">
                  <div className={`inline-flex items-center justify-center w-12 h-12 bg-gradient-to-r ${category.color} rounded-lg mb-4 group-hover:scale-110 transition-transform duration-300`}>
                    <IconComponent className="h-6 w-6 text-white" />
                  </div>
                  
                  <h3 className="text-xl font-semibold text-gray-900 mb-2 group-hover:text-gray-800">
                    {category.name}
                  </h3>
                  <p className="text-gray-600 mb-3 leading-relaxed">
                    {category.description}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-primary-600">
                      {category.count} books
                    </span>
                    <div className="w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center group-hover:bg-primary-100 transition-colors">
                      <div className="w-2 h-2 bg-gray-400 rounded-full group-hover:bg-primary-500 transition-colors"></div>
                    </div>
                  </div>
                </div>

                <div className={`h-1 bg-gradient-to-r ${category.color} transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left`}></div>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}