import { useState, useEffect } from 'react'
import { supabase, Database } from '../lib/supabase'

type Book = Database['public']['Tables']['books']['Row']

interface UseBooksProps {
  category?: string
  search?: string
  featured?: boolean
  limit?: number
}

export const useBooks = ({ category, search, featured, limit }: UseBooksProps = {}) => {
  const [books, setBooks] = useState<Book[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchBooks = async () => {
      setLoading(true)
      setError(null)

      try {
        let query = supabase.from('books').select('*')

        if (category) {
          query = query.eq('category', category)
        }

        if (search) {
          query = query.or(`title.ilike.%${search}%,author.ilike.%${search}%,description.ilike.%${search}%`)
        }

        if (featured !== undefined) {
          query = query.eq('is_featured', featured)
        }

        if (limit) {
          query = query.limit(limit)
        }

        query = query.order('created_at', { ascending: false })

        const { data, error } = await query

        if (error) throw error

        setBooks(data || [])
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch books')
        console.error('Error fetching books:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchBooks()
  }, [category, search, featured, limit])

  return { books, loading, error, refetch: () => window.location.reload() }
}

export const useBook = (id: string) => {
  const [book, setBook] = useState<Book | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchBook = async () => {
      setLoading(true)
      setError(null)

      try {
        const { data, error } = await supabase
          .from('books')
          .select('*')
          .eq('id', id)
          .single()

        if (error) throw error

        setBook(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch book')
        console.error('Error fetching book:', err)
      } finally {
        setLoading(false)
      }
    }

    if (id) {
      fetchBook()
    }
  }, [id])

  return { book, loading, error }
}