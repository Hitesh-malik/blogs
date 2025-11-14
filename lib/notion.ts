import { Client } from '@notionhq/client'

const apiKey = process.env.NOTION_API_KEY

if (!apiKey) {
  console.error('NOTION_API_KEY is not set in environment variables')
}

const notion = new Client({
  auth: apiKey,
})

console.log('Notion client initialized:', !!apiKey)

export interface Post {
  id: string
  title: string
  status?: string
  publishDate?: string
  category?: string[]
  tags?: string[]
  wordCount?: number
  featured?: boolean
  content: string
}

export async function getPosts(): Promise<Post[]> {
  console.log('getPosts() called')
  const databaseId = process.env.NOTION_DATABASE_ID
  const apiKey = process.env.NOTION_API_KEY
  
  console.log('Environment check:')
  console.log('- NOTION_API_KEY exists:', !!apiKey)
  console.log('- NOTION_DATABASE_ID:', databaseId || 'NOT SET')
  
  if (!apiKey) {
    console.error('NOTION_API_KEY is not set')
    throw new Error('NOTION_API_KEY is not configured')
  }
  
  if (!databaseId) {
    console.error('NOTION_DATABASE_ID is not set')
    throw new Error('NOTION_DATABASE_ID is not configured')
  }

  try {
    console.log('Querying Notion database:', databaseId)
    const response = await notion.databases.query({
      database_id: databaseId,
      // filter: {
      //   property: 'Status',
      //   select: {
      //     does_not_equal: 'Draft',
      //   },
      // },
      // sorts: [
      //   {
      //     property: 'Publish Date',
      //     direction: 'descending',
      //   },
      // ],
    })
    
    console.log(`Notion returned ${response.results.length} results`)

    const posts = await Promise.all(
      response.results.map(async (page: any) => {
        const title = page.properties.Title?.title?.[0]?.plain_text || 'Untitled'
        const status = page.properties.Status?.select?.name || ''
        const publishDate = page.properties['Publish Date']?.date?.start || page.properties['Publish Date']?.date || ''
        
        // Extract category (can be multi-select or select)
        let category: string[] = []
        if (page.properties.Category?.multi_select) {
          category = page.properties.Category.multi_select.map((item: any) => item.name)
        } else if (page.properties.Category?.select) {
          category = page.properties.Category.select ? [page.properties.Category.select.name] : []
        }
        
        // Extract tags (multi-select)
        const tags = page.properties.Tags?.multi_select?.map((item: any) => item.name) || []
        
        // Extract word count
        const wordCount = page.properties['Word Count']?.number || undefined
        
        // Extract featured checkbox
        const featured = page.properties.Featured?.checkbox || false
        
        const content = await getPageContent(page.id)

        return {
          id: page.id,
          title,
          status,
          publishDate,
          category,
          tags,
          wordCount,
          featured,
          content,
        }
      })
    )

    console.log(`Successfully processed ${posts.length} posts`)
    return posts
  } catch (error: any) {
    console.error('='.repeat(50))
    console.error('ERROR in getPosts():')
    console.error('Error type:', error?.constructor?.name || typeof error)
    console.error('Error message:', error?.message || 'Unknown error')
    console.error('Error code:', error?.code || 'NO_CODE')
    console.error('Error status:', error?.status || 'NO_STATUS')
    if (error?.stack) {
      console.error('Stack trace:')
      console.error(error.stack)
    }
    console.error('Full error object:', JSON.stringify(error, null, 2))
    console.error('='.repeat(50))
    throw error // Re-throw so API route can handle it
  }
}

export async function getPost(id: string): Promise<Post | null> {
  console.log('getPost() called with ID:', id)
  
  const apiKey = process.env.NOTION_API_KEY
  if (!apiKey) {
    console.error('NOTION_API_KEY is not set')
    throw new Error('NOTION_API_KEY is not configured')
  }
  
  try {
    console.log('Retrieving page from Notion:', id)
    const page = await notion.pages.retrieve({ page_id: id })
    console.log('Page retrieved:', (page as any).properties?.Title?.title?.[0]?.plain_text || 'Untitled')
    
    console.log('Fetching blocks for page:', id)
    const blocks = await notion.blocks.children.list({ block_id: id })
    console.log(`Retrieved ${blocks.results.length} blocks`)

    const title = (page as any).properties.Title?.title?.[0]?.plain_text || 'Untitled'
    const status = (page as any).properties.Status?.select?.name || ''
    const publishDate = (page as any).properties['Publish Date']?.date?.start || (page as any).properties['Publish Date']?.date || ''
    
    // Extract category (can be multi-select or select)
    let category: string[] = []
    if ((page as any).properties.Category?.multi_select) {
      category = (page as any).properties.Category.multi_select.map((item: any) => item.name)
    } else if ((page as any).properties.Category?.select) {
      category = (page as any).properties.Category.select ? [(page as any).properties.Category.select.name] : []
    }
    
    // Extract tags (multi-select)
    const tags = (page as any).properties.Tags?.multi_select?.map((item: any) => item.name) || []
    
    // Extract word count
    const wordCount = (page as any).properties['Word Count']?.number || undefined
    
    // Extract featured checkbox
    const featured = (page as any).properties.Featured?.checkbox || false
    
    const content = await getPageContent(id)

    return {
      id,
      title,
      status,
      publishDate,
      category,
      tags,
      wordCount,
      featured,
      content,
    }
  } catch (error: any) {
    console.error('='.repeat(50))
    console.error('ERROR in getPost():')
    console.error('Post ID:', id)
    console.error('Error type:', error?.constructor?.name || typeof error)
    console.error('Error message:', error?.message || 'Unknown error')
    console.error('Error code:', error?.code || 'NO_CODE')
    console.error('Error status:', error?.status || 'NO_STATUS')
    if (error?.stack) {
      console.error('Stack trace:')
      console.error(error.stack)
    }
    console.error('Full error object:', JSON.stringify(error, null, 2))
    console.error('='.repeat(50))
    throw error // Re-throw so API route can handle it
  }
}

async function getPageContent(pageId: string): Promise<string> {
  try {
    let htmlContent = ''
    let cursor: string | undefined = undefined
    let allBlocks: any[] = []
    
    // Fetch all blocks with pagination
    do {
      const blocks = await notion.blocks.children.list({
        block_id: pageId,
        start_cursor: cursor,
      })
      allBlocks = allBlocks.concat(blocks.results)
      cursor = blocks.next_cursor || undefined
    } while (cursor)

    // Process blocks with list handling
    let inBulletedList = false
    let inNumberedList = false

    for (let i = 0; i < allBlocks.length; i++) {
      const block = allBlocks[i]
      const blockType = block.type
      
      if (blockType === 'bulleted_list_item') {
        if (!inBulletedList) {
          if (inNumberedList) {
            htmlContent += '</ol>'
            inNumberedList = false
          }
          htmlContent += '<ul>'
          inBulletedList = true
        }
        htmlContent += await blockToHtml(block)
      } else if (blockType === 'numbered_list_item') {
        if (!inNumberedList) {
          if (inBulletedList) {
            htmlContent += '</ul>'
            inBulletedList = false
          }
          htmlContent += '<ol>'
          inNumberedList = true
        }
        htmlContent += await blockToHtml(block)
      } else {
        // Close any open lists before processing other block types
        if (inBulletedList) {
          htmlContent += '</ul>'
          inBulletedList = false
        }
        if (inNumberedList) {
          htmlContent += '</ol>'
          inNumberedList = false
        }
        htmlContent += await blockToHtml(block)
      }
    }

    // Close any remaining open lists
    if (inBulletedList) htmlContent += '</ul>'
    if (inNumberedList) htmlContent += '</ol>'

    console.log(`Successfully converted ${allBlocks.length} blocks to HTML`)
    return htmlContent
  } catch (error: any) {
    console.error('='.repeat(50))
    console.error('ERROR in getPageContent():')
    console.error('Page ID:', pageId)
    console.error('Error type:', error?.constructor?.name || typeof error)
    console.error('Error message:', error?.message || 'Unknown error')
    console.error('Error code:', error?.code || 'NO_CODE')
    console.error('Error status:', error?.status || 'NO_STATUS')
    if (error?.stack) {
      console.error('Stack trace:')
      console.error(error.stack)
    }
    console.error('='.repeat(50))
    throw error // Re-throw so caller can handle it
  }
}

async function blockToHtml(block: any): Promise<string> {
  const type = block.type

  switch (type) {
    case 'paragraph':
      const text = block.paragraph.rich_text.map((t: any) => {
        let content = t.plain_text
        if (t.annotations.bold) content = `<strong>${content}</strong>`
        if (t.annotations.italic) content = `<em>${content}</em>`
        if (t.annotations.code) content = `<code>${content}</code>`
        if (t.href) content = `<a href="${t.href}">${content}</a>`
        return content
      }).join('')
      return `<p>${text}</p>`

    case 'heading_1':
      return `<h1>${block.heading_1.rich_text.map((t: any) => t.plain_text).join('')}</h1>`

    case 'heading_2':
      return `<h2>${block.heading_2.rich_text.map((t: any) => t.plain_text).join('')}</h2>`

    case 'heading_3':
      return `<h3>${block.heading_3.rich_text.map((t: any) => t.plain_text).join('')}</h3>`

    case 'bulleted_list_item':
      return `<li>${block.bulleted_list_item.rich_text.map((t: any) => t.plain_text).join('')}</li>`

    case 'numbered_list_item':
      return `<li>${block.numbered_list_item.rich_text.map((t: any) => t.plain_text).join('')}</li>`

    case 'to_do':
      const checked = block.to_do.checked ? 'checked' : ''
      return `<div><input type="checkbox" ${checked} disabled /> ${block.to_do.rich_text.map((t: any) => t.plain_text).join('')}</div>`

    case 'code':
      return `<pre><code>${block.code.rich_text.map((t: any) => t.plain_text).join('')}</code></pre>`

    case 'quote':
      return `<blockquote>${block.quote.rich_text.map((t: any) => t.plain_text).join('')}</blockquote>`

    case 'divider':
      return '<hr />'

    case 'image':
      const imageUrl = block.image.type === 'external' 
        ? block.image.external.url 
        : block.image.file?.url || ''
      const caption = block.image.caption?.map((t: any) => t.plain_text).join('') || ''
      return `<img src="${imageUrl}" alt="${caption}" class="max-w-full h-auto rounded-lg my-4" />`

    default:
      return ''
  }
}
