import { NextResponse } from 'next/server'
import { Client } from '@notionhq/client'

export const dynamic = 'force-dynamic'

export async function GET() {
  console.log('=== Notion Connection Test ===')
  
  const apiKey = process.env.NOTION_API_KEY
  const databaseId = process.env.NOTION_DATABASE_ID
  
  const results = {
    apiKeyExists: !!apiKey,
    apiKeyLength: apiKey ? apiKey.length : 0,
    apiKeyPrefix: apiKey ? apiKey.substring(0, 7) : 'N/A',
    databaseIdExists: !!databaseId,
    databaseId: databaseId || 'NOT SET',
    errors: [] as string[],
  }
  
  if (!apiKey) {
    results.errors.push('NOTION_API_KEY is missing')
    return NextResponse.json(results, { status: 500 })
  }
  
  if (!databaseId) {
    results.errors.push('NOTION_DATABASE_ID is missing')
    return NextResponse.json(results, { status: 500 })
  }
  
  try {
    console.log('Initializing Notion client...')
    const notion = new Client({ auth: apiKey })
    
    console.log('Attempting to query database...')
    const response = await notion.databases.query({
      database_id: databaseId,
      page_size: 1,
    })
    
    console.log('Success! Database query worked')
    
    const firstResult = response.results[0] as any
    
    return NextResponse.json({
      ...results,
      success: true,
      databaseName: (response as any).database?.title?.[0]?.plain_text || 'Unknown',
      resultsCount: response.results.length,
      properties: firstResult?.properties ? Object.keys(firstResult.properties) : [],
      samplePage: firstResult ? {
        id: firstResult.id,
        properties: firstResult.properties ? Object.keys(firstResult.properties) : [],
      } : null,
    })
  } catch (error: any) {
    console.error('Error testing Notion connection:', error)
    
    results.errors.push(
      error.message || 'Unknown error',
      error.code || 'NO_CODE',
      error.status || 'NO_STATUS'
    )
    
    return NextResponse.json({
      ...results,
      success: false,
      error: error.message,
      errorCode: error.code,
      errorStatus: error.status,
    }, { status: 500 })
  }
}
