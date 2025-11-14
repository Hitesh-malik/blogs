'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { format } from 'date-fns'
import type { Post } from '@/lib/notion'

export default function PostPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string
  
  const [post, setPost] = useState<Post | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    console.log('PostPage - Client Component (check browser console!)')
    console.log('Post ID:', id)

    async function fetchPost() {
      try {
        console.log('Fetching post...')
        const response = await fetch(`/api/posts/${id}`)
        
        if (response.status === 404) {
          router.push('/404')
          return
        }
        
        if (!response.ok) {
          throw new Error('Failed to fetch post')
        }
        
        const data = await response.json()
        console.log('Post fetched:', data)
        setPost(data)
      } catch (err) {
        console.error('Error fetching post:', err)
        setError(err instanceof Error ? err.message : 'Failed to fetch post')
      } finally {
        setLoading(false)
      }
    }

    if (id) {
      fetchPost()
    }
  }, [id, router])

  if (loading) {
    return (
      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center py-12">
          <p className="text-gray-600 dark:text-gray-400">Loading post...</p>
        </div>
      </article>
    )
  }

  if (error || !post) {
    return (
      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Link
          href="/"
          className="inline-flex items-center text-blue-600 dark:text-blue-400 hover:underline mb-8"
        >
          ← Back to posts
        </Link>
        <div className="text-center py-12">
          <p className="text-red-600 dark:text-red-400 mb-4">
            {error || 'Post not found'}
          </p>
        </div>
      </article>
    )
  }

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Link
        href="/"
        className="inline-flex items-center text-blue-600 dark:text-blue-400 hover:underline mb-8"
      >
        ← Back to posts
      </Link>

      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
            {post.publishDate && (
              <time dateTime={post.publishDate}>
                {format(new Date(post.publishDate), 'MMMM dd, yyyy')}
              </time>
            )}
            {post.status && (
              <span className="px-2 py-1 bg-orange-100 dark:bg-orange-900 text-orange-700 dark:text-orange-300 rounded">
                {post.status}
              </span>
            )}
            {post.wordCount && (
              <span>• {post.wordCount.toLocaleString()} words</span>
            )}
          </div>
          {post.featured && (
            <span className="px-3 py-1 bg-yellow-100 dark:bg-yellow-900 text-yellow-700 dark:text-yellow-300 rounded font-semibold">
              ⭐ Featured
            </span>
          )}
        </div>
        
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
          {post.title}
        </h1>
        
        {(post.category || post.tags) && (
          <div className="flex flex-wrap gap-2 mb-6">
            {post.category && post.category.map((cat, idx) => (
              <span
                key={idx}
                className="px-3 py-1 bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300 rounded text-sm font-medium"
              >
                {cat}
              </span>
            ))}
            {post.tags && post.tags.map((tag, idx) => (
              <span
                key={idx}
                className="px-3 py-1 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded text-sm"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="prose prose-lg dark:prose-invert max-w-none">
        <div
          className="notion-content"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />
      </div>
    </article>
  )
}
