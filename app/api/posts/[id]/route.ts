import { getPost } from '@/lib/notion'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  const postId = params.id
  console.log('API Route: /api/posts/[id] - GET request received')
  console.log('Post ID:', postId)
  
  // Check environment variables
  const apiKey = process.env.NOTION_API_KEY
  const databaseId = process.env.NOTION_DATABASE_ID
  
  console.log('NOTION_API_KEY exists:', !!apiKey)
  console.log('NOTION_DATABASE_ID exists:', !!databaseId)
  
  if (!apiKey) {
    console.error('NOTION_API_KEY is missing')
    return NextResponse.json(
      { error: 'NOTION_API_KEY is not configured' },
      { status: 500 }
    )
  }
  
  if (!postId) {
    return NextResponse.json(
      { error: 'Post ID is required' },
      { status: 400 }
    )
  }
  
  try {
    console.log('Calling getPost()...')
    const post = await getPost(postId)
    
    if (!post) {
      console.log('Post not found:', postId)
      return NextResponse.json(
        { error: 'Post not found' },
        { status: 404 }
      )
    }
    
    console.log('Successfully fetched post:', post.title)
    return NextResponse.json(post)
  } catch (error: any) {
    console.error('\n' + '='.repeat(60))
    console.error('API ROUTE ERROR: /api/posts/[id]')
    console.error('='.repeat(60))
    console.error('Post ID:', postId)
    console.error('Error type:', error?.constructor?.name || typeof error)
    console.error('Error message:', error?.message || 'Unknown error')
    console.error('Error code:', error?.code || 'NO_CODE')
    console.error('Error status:', error?.status || 'NO_STATUS')
    
    // Check for Notion-specific errors
    if (error?.code) {
      console.error('\nNotion API Error Detected:')
      console.error('- Code:', error.code)
      
      if (error.code === 'object_not_found') {
        console.error('⚠️  Page not found! Check the post ID')
      } else if (error.code === 'unauthorized') {
        console.error('⚠️  Unauthorized! Check your NOTION_API_KEY')
      }
    }
    
    if (error?.stack) {
      console.error('\nStack trace:')
      console.error(error.stack)
    }
    
    console.error('='.repeat(60) + '\n')
    
    // Provide more detailed error information
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    const errorDetails = error instanceof Error ? error.stack : String(error)
    
    return NextResponse.json(
      { 
        error: 'Failed to fetch post from Notion',
        message: errorMessage,
        code: error?.code || undefined,
        status: error?.status || undefined,
        details: process.env.NODE_ENV === 'development' ? errorDetails : undefined
      },
      { status: 500 }
    )
  }
}
