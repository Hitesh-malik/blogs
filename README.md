# Notion Blog

A beautiful blog website powered by Notion, built with Next.js 14, TypeScript, and Tailwind CSS.

## Features

- ✨ Modern and responsive design
- 📝 Content managed in Notion
- 🚀 Fast static site generation with Next.js
- 🎨 Beautiful UI with Tailwind CSS
- 🔍 SEO-friendly
- 🌙 Dark mode support

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Create a Notion Integration

1. Go to [https://www.notion.so/my-integrations](https://www.notion.so/my-integrations)
2. Click "New integration"
3. Give it a name (e.g., "Blog Integration")
4. Select your workspace
5. Click "Submit"
6. Copy the "Internal Integration Token" - you'll need this for `NOTION_API_KEY`

### 3. Create a Notion Database

1. Create a new page in Notion
2. Create a database with the following properties:
   - **Title** (Title type) - The blog post title
   - **Summary** (Text type) - A short summary/description
   - **Date** (Date type) - Publication date
   - **Published** (Checkbox type) - Whether the post is published

3. Share your database with the integration:
   - Click the "..." menu in the top right of your database
   - Click "Connections"
   - Select your integration

4. Copy the database ID from the URL:
   - The URL will look like: `https://www.notion.so/workspace/XXXXXXXXXXXXXX?v=...`
   - The part between `/workspace/` and `?v=` is your database ID

### 4. Configure Environment Variables

Create a `.env.local` file in the root directory:

```env
NOTION_API_KEY=secret_xxxxxxxxxxxxx
NOTION_DATABASE_ID=xxxxxxxxxxxxx
```

### 5. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Building for Production

```bash
npm run build
npm start
```

## Project Structure

```
.
├── app/                  # Next.js app directory
│   ├── globals.css      # Global styles
│   ├── layout.tsx       # Root layout
│   ├── page.tsx         # Home page (blog listing)
│   └── posts/[id]/      # Individual post pages
├── lib/
│   └── notion.ts        # Notion API integration
└── package.json
```

## Customization

### Styling

Modify `app/globals.css` and use Tailwind utility classes throughout the components.

### Metadata

Update the metadata in `app/layout.tsx` to customize your site's title and description.

### Notion Database Schema

You can customize the database properties in `lib/notion.ts` to match your Notion database structure.

## License

MIT
