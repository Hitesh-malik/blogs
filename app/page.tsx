'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { format } from 'date-fns'
import type { Post } from '@/lib/notion'

export default function Home() {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    
    async function fetchPosts() {
      try {
        const response = await fetch('/api/posts')
        
        console.log('Response status:', response.status, response.statusText)
        
        const data = await response.json()
        console.log('Response data:', data)
        
        if (!response.ok) {
          // If the API returned an error object
          const errorMessage = data.error || data.message || 'Failed to fetch posts'
          const errorDetails = data.details || ''
          console.error('API Error:', errorMessage, errorDetails)
          throw new Error(errorMessage)
        }
        
        console.log('Posts fetched successfully:', data)
        setPosts(Array.isArray(data) ? data : [])
      } catch (err) {
        console.error('Error fetching posts:', err)
        const errorMessage = err instanceof Error ? err.message : 'Failed to fetch posts'
        setError(errorMessage)
      } finally {
        setLoading(false)
      }
    }

    fetchPosts()
  }, [])

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center py-12">
          <p className="text-gray-600 dark:text-gray-400">Loading posts...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center py-12">
          <p className="text-red-600 dark:text-red-400 mb-4">Error: {error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-12">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
          Welcome to My Blog
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-400">
          Discover articles and insights powered by Notion
        </p>
      </div>

      {posts.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            No posts found. Make sure your Notion database is configured correctly.
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-500">
            Check your .env.local file and ensure NOTION_DATABASE_ID is set.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {posts.map((post) => (
            <article
              key={post.id}
              className="border border-gray-200 dark:border-gray-800 rounded-lg p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
                  {post.publishDate && (
                    <time dateTime={post.publishDate}>
                      {format(new Date(post.publishDate), 'MMMM dd, yyyy')}
                    </time>
                  )}
                  {post.category && post.category.length > 0 && (
                    <span className="flex items-center gap-1">
                      {post.category.map((cat, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-1 bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300 rounded text-xs"
                        >
                          {cat}
                        </span>
                      ))}
                    </span>
                  )}
                  {post.wordCount && (
                    <span>• {post.wordCount.toLocaleString()} words</span>
                  )}
                </div>
                {post.featured && (
                  <span className="px-2 py-1 bg-yellow-100 dark:bg-yellow-900 text-yellow-700 dark:text-yellow-300 rounded text-xs font-semibold">
                    ⭐ Featured
                  </span>
                )}
              </div>
              <Link href={`/posts/${post.id}`}>
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3 hover:text-blue-600 dark:hover:text-blue-400">
                  {post.title}
                </h2>
              </Link>
              {post.tags && post.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {post.tags.map((tag, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-1 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded text-xs"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
              <Link
                href={`/posts/${post.id}`}
                className="text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center"
              >
                Read more →
              </Link>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
