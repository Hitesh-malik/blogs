import { getPosts } from '@/lib/notion'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET() {
  console.log('API Route: /api/posts - GET request received')
  
  // Check environment variables
  const apiKey = process.env.NOTION_API_KEY
  const databaseId = process.env.NOTION_DATABASE_ID

  
  if (!apiKey) {
    console.error('NOTION_API_KEY is missing')
    return NextResponse.json(
      { error: 'NOTION_API_KEY is not configured' },
      { status: 500 }
    )
  }
  
  if (!databaseId) {
    console.error('NOTION_DATABASE_ID is missing')
    return NextResponse.json(
      { error: 'NOTION_DATABASE_ID is not configured' },
      { status: 500 }
    )
  }
  
  try {
    console.log('Calling getPosts()...')
    const posts = await getPosts()
    console.log(`Successfully fetched ${posts.length} posts`)
    return NextResponse.json(posts)
  } catch (error: any) {
    console.error('\n' + '='.repeat(60))
    console.error('API ROUTE ERROR: /api/posts')
    console.error('='.repeat(60))
    console.error('Error type:', error?.constructor?.name || typeof error)
    console.error('Error message:', error?.message || 'Unknown error')
    console.error('Error code:', error?.code || 'NO_CODE')
    console.error('Error status:', error?.status || 'NO_STATUS')
    
    // Check for Notion-specific errors
    if (error?.code) {
      console.error('\nNotion API Error Detected:')
      console.error('- Code:', error.code)
      
      if (error.code === 'object_not_found') {
        console.error('⚠️  Database not found! Check your NOTION_DATABASE_ID')
      } else if (error.code === 'unauthorized') {
        console.error('⚠️  Unauthorized! Check your NOTION_API_KEY')
      } else if (error.code === 'validation_error') {
        console.error('⚠️  Validation error! Check your database properties')
        console.error('   Required properties: Title, Summary, Date, Published')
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
        error: 'Failed to fetch posts from Notion',
        message: errorMessage,
        code: error?.code || undefined,
        status: error?.status || undefined,
        details: process.env.NODE_ENV === 'development' ? errorDetails : undefined
      },
      { status: 500 }
    )
  }
}
