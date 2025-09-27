# PROPRIETARY SOFTWARE - CODING CHALLENGE SUBMISSION
# 
# Copyright (c) 2025 Asif Imtiyaz Chowdhury. All rights reserved.
# 
# This software is proprietary and confidential. It is provided solely for 
# evaluation purposes in connection with a coding challenge/technical assessment.
# 
# RESTRICTIONS:
# - NO COMMERCIAL USE
# - NO COPYING, MODIFICATION, OR DISTRIBUTION
# - NO DERIVATIVE WORKS
# - NO REVERSE ENGINEERING
# 
# By accessing this file, you agree to be bound by the terms of the LICENSE file.
# Any unauthorized use is strictly prohibited and may result in legal action.
#


# MarcoPolo Challenge - Documentation Site Setup

## Overview

This guide explains how to set up and maintain the MarcoPolo Challenge documentation site. The documentation is organized in a structured format and can be deployed as a static site or integrated into the main application.

## Table of Contents

1. [Documentation Structure](#documentation-structure)
2. [Site Setup Options](#site-setup-options)
3. [Static Site Generation](#static-site-generation)
4. [Integration with Main App](#integration-with-main-app)
5. [Navigation Setup](#navigation-setup)
6. [Search Implementation](#search-implementation)
7. [Deployment](#deployment)
8. [Maintenance](#maintenance)

## Documentation Structure

The documentation is organized in the following structure:

```
documentation/
├── api/                    # API documentation
│   ├── openapi.yaml       # OpenAPI specification
│   └── README.md          # API documentation guide
├── user/                   # User documentation
│   └── README.md          # User guide
├── developer/              # Developer documentation
│   └── README.md          # Developer guide
├── deployment/             # Deployment documentation
│   └── README.md          # Deployment guide
├── troubleshooting/        # Troubleshooting guides
│   └── README.md          # Troubleshooting guide
├── faq/                    # Frequently Asked Questions
│   └── README.md          # FAQ
├── site/                   # Documentation site setup
│   └── README.md          # This file
├── tutorials/              # Video tutorial scripts
│   └── README.md          # Tutorial scripts
├── examples/               # Code examples
│   └── README.md          # Code examples
└── best-practices/         # Best practices guide
    └── README.md          # Best practices
```

## Site Setup Options

### Option 1: Static Site Generator (Recommended)

Use a static site generator like Docusaurus, GitBook, or MkDocs for a professional documentation site.

#### Docusaurus Setup

1. **Install Docusaurus**

   ```bash
   npx create-docusaurus@latest marcopolo-docs classic
   cd marcopolo-docs
   ```

2. **Configure Docusaurus**

   ```javascript
   // docusaurus.config.js
   module.exports = {
     title: "MarcoPolo Challenge Documentation",
     tagline: "Comprehensive marketing automation platform",
     url: "https://docs.marcopolo.com",
     baseUrl: "/",
     onBrokenLinks: "throw",
     onBrokenMarkdownLinks: "warn",
     favicon: "img/favicon.ico",
     organizationName: "marcopolo",
     projectName: "marcopolo-docs",
     themeConfig: {
       navbar: {
         title: "MarcoPolo Docs",
         logo: {
           alt: "MarcoPolo Logo",
           src: "img/logo.svg",
         },
         items: [
           {
             to: "docs/",
             activeBasePath: "docs",
             label: "Docs",
             position: "left",
           },
           {
             to: "api/",
             activeBasePath: "api",
             label: "API",
             position: "left",
           },
           {
             to: "tutorials/",
             activeBasePath: "tutorials",
             label: "Tutorials",
             position: "left",
           },
           {
             href: "https://github.com/marcopolo/marcopolo-challenge",
             label: "GitHub",
             position: "right",
           },
         ],
       },
       footer: {
         style: "dark",
         links: [
           {
             title: "Docs",
             items: [
               {
                 label: "Getting Started",
                 to: "docs/",
               },
               {
                 label: "User Guide",
                 to: "docs/user/",
               },
               {
                 label: "Developer Guide",
                 to: "docs/developer/",
               },
             ],
           },
           {
             title: "Community",
             items: [
               {
                 label: "Stack Overflow",
                 href: "https://stackoverflow.com/questions/tagged/marcopolo",
               },
               {
                 label: "Discord",
                 href: "https://discord.gg/marcopolo",
               },
               {
                 label: "Twitter",
                 href: "https://twitter.com/marcopolo",
               },
             ],
           },
           {
             title: "More",
             items: [
               {
                 label: "Blog",
                 to: "blog",
               },
               {
                 label: "GitHub",
                 href: "https://github.com/marcopolo/marcopolo-challenge",
               },
             ],
           },
         ],
         copyright: `Copyright © ${new Date().getFullYear()} MarcoPolo Challenge. Built with Docusaurus.`,
       },
     },
     presets: [
       [
         "@docusaurus/preset-classic",
         {
           docs: {
             sidebarPath: require.resolve("./sidebars.js"),
             editUrl:
               "https://github.com/marcopolo/marcopolo-challenge/edit/main/documentation/",
           },
           blog: {
             showReadingTime: true,
             editUrl:
               "https://github.com/marcopolo/marcopolo-challenge/edit/main/documentation/",
           },
           theme: {
             customCss: require.resolve("./src/css/custom.css"),
           },
         },
       ],
     ],
   };
   ```

3. **Create Sidebar Configuration**
   ```javascript
   // sidebars.js
   module.exports = {
     docs: [
       "introduction",
       {
         type: "category",
         label: "User Guide",
         items: [
           "user/getting-started",
           "user/campaigns",
           "user/analytics",
           "user/data-sources",
           "user/ai-chat",
         ],
       },
       {
         type: "category",
         label: "Developer Guide",
         items: [
           "developer/setup",
           "developer/architecture",
           "developer/api",
           "developer/database",
           "developer/testing",
           "developer/security",
           "developer/deployment",
         ],
       },
       {
         type: "category",
         label: "Deployment",
         items: [
           "deployment/overview",
           "deployment/vercel",
           "deployment/database",
           "deployment/monitoring",
         ],
       },
       {
         type: "category",
         label: "Troubleshooting",
         items: [
           "troubleshooting/common-issues",
           "troubleshooting/api-errors",
           "troubleshooting/performance",
         ],
       },
       {
         type: "category",
         label: "FAQ",
         items: ["faq/general", "faq/technical", "faq/billing"],
       },
     ],
     api: [
       "api/overview",
       "api/authentication",
       "api/endpoints",
       "api/schemas",
       "api/errors",
     ],
     tutorials: [
       "tutorials/getting-started",
       "tutorials/campaign-creation",
       "tutorials/analytics",
       "tutorials/integrations",
     ],
   };
   ```

### Option 2: Next.js Documentation Pages

Integrate documentation directly into the main Next.js application.

1. **Create Documentation Pages**

   ```typescript
   // app/docs/page.tsx
   import { Metadata } from "next";
   import DocumentationLayout from "@/components/docs/DocumentationLayout";
   import { getDocumentationContent } from "@/lib/docs";

   export const metadata: Metadata = {
     title: "Documentation | MarcoPolo Challenge",
     description: "Comprehensive documentation for MarcoPolo Challenge",
   };

   export default function DocumentationPage() {
     const content = getDocumentationContent("overview");

     return (
       <DocumentationLayout>
         <div className="prose max-w-none">
           <h1>MarcoPolo Challenge Documentation</h1>
           <div dangerouslySetInnerHTML={{ __html: content }} />
         </div>
       </DocumentationLayout>
     );
   }
   ```

2. **Create Documentation Layout Component**

   ```typescript
   // components/docs/DocumentationLayout.tsx
   import { ReactNode } from "react";
   import DocumentationSidebar from "./DocumentationSidebar";
   import DocumentationHeader from "./DocumentationHeader";

   interface DocumentationLayoutProps {
     children: ReactNode;
   }

   export default function DocumentationLayout({
     children,
   }: DocumentationLayoutProps) {
     return (
       <div className="min-h-screen bg-gray-50">
         <DocumentationHeader />
         <div className="flex">
           <DocumentationSidebar />
           <main className="flex-1 p-8">{children}</main>
         </div>
       </div>
     );
   }
   ```

3. **Create Documentation Sidebar**

   ```typescript
   // components/docs/DocumentationSidebar.tsx
   import Link from "next/link";
   import { usePathname } from "next/navigation";

   const documentationSections = [
     {
       title: "Getting Started",
       items: [
         { title: "Overview", href: "/docs" },
         { title: "Quick Start", href: "/docs/quick-start" },
         { title: "Installation", href: "/docs/installation" },
       ],
     },
     {
       title: "User Guide",
       items: [
         { title: "Campaigns", href: "/docs/user/campaigns" },
         { title: "Analytics", href: "/docs/user/analytics" },
         { title: "Data Sources", href: "/docs/user/data-sources" },
         { title: "AI Chat", href: "/docs/user/ai-chat" },
       ],
     },
     {
       title: "Developer Guide",
       items: [
         { title: "Setup", href: "/docs/developer/setup" },
         { title: "Architecture", href: "/docs/developer/architecture" },
         { title: "API Reference", href: "/docs/developer/api" },
         { title: "Database", href: "/docs/developer/database" },
         { title: "Testing", href: "/docs/developer/testing" },
         { title: "Security", href: "/docs/developer/security" },
         { title: "Deployment", href: "/docs/developer/deployment" },
       ],
     },
     {
       title: "Troubleshooting",
       items: [
         {
           title: "Common Issues",
           href: "/docs/troubleshooting/common-issues",
         },
         { title: "API Errors", href: "/docs/troubleshooting/api-errors" },
         { title: "Performance", href: "/docs/troubleshooting/performance" },
       ],
     },
     {
       title: "FAQ",
       items: [
         { title: "General Questions", href: "/docs/faq/general" },
         { title: "Technical Questions", href: "/docs/faq/technical" },
         { title: "Billing Questions", href: "/docs/faq/billing" },
       ],
     },
   ];

   export default function DocumentationSidebar() {
     const pathname = usePathname();

     return (
       <aside className="w-64 bg-white shadow-lg">
         <div className="p-4">
           <h2 className="text-lg font-semibold text-gray-900">
             Documentation
           </h2>
         </div>
         <nav className="px-4 pb-4">
           {documentationSections.map((section) => (
             <div key={section.title} className="mb-6">
               <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-2">
                 {section.title}
               </h3>
               <ul className="space-y-1">
                 {section.items.map((item) => (
                   <li key={item.href}>
                     <Link
                       href={item.href}
                       className={`block px-3 py-2 rounded-md text-sm transition-colors ${
                         pathname === item.href
                           ? "bg-blue-100 text-blue-700"
                           : "text-gray-700 hover:bg-gray-100"
                       }`}
                     >
                       {item.title}
                     </Link>
                   </li>
                 ))}
               </ul>
             </div>
           ))}
         </nav>
       </aside>
     );
   }
   ```

## Static Site Generation

### Markdown Processing

Create a utility to process markdown files and convert them to HTML:

```typescript
// lib/docs.ts
import { readFileSync } from "fs";
import { join } from "path";
import { remark } from "remark";
import html from "remark-html";
import matter from "gray-matter";

export interface DocumentationContent {
  title: string;
  content: string;
  metadata: Record<string, any>;
}

export function getDocumentationContent(slug: string): string {
  const filePath = join(process.cwd(), "documentation", `${slug}.md`);
  const fileContents = readFileSync(filePath, "utf8");
  const { content } = matter(fileContents);

  const processedContent = remark().use(html).processSync(content);

  return processedContent.toString();
}

export function getAllDocumentationSlugs(): string[] {
  // Return array of all documentation slugs
  return [
    "overview",
    "user/campaigns",
    "user/analytics",
    "developer/setup",
    "developer/api",
    "troubleshooting/common-issues",
    "faq/general",
  ];
}
```

## Integration with Main App

### API Documentation Integration

Integrate the OpenAPI documentation with the main application:

```typescript
// app/api/docs/route.ts
import { NextResponse } from "next/server";
import { readFileSync } from "fs";
import { join } from "path";

export async function GET() {
  try {
    const openApiPath = join(
      process.cwd(),
      "documentation",
      "api",
      "openapi.yaml"
    );
    const openApiSpec = readFileSync(openApiPath, "utf8");

    return new NextResponse(openApiSpec, {
      status: 200,
      headers: {
        "Content-Type": "text/yaml",
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to load API documentation" },
      { status: 500 }
    );
  }
}
```

### Documentation Search

Implement search functionality for the documentation:

```typescript
// lib/search.ts
import { readFileSync } from "fs";
import { join } from "path";
import { remark } from "remark";
import html from "remark-html";
import matter from "gray-matter";

export interface SearchResult {
  title: string;
  content: string;
  slug: string;
  section: string;
}

export function searchDocumentation(query: string): SearchResult[] {
  const results: SearchResult[] = [];
  const slugs = getAllDocumentationSlugs();

  for (const slug of slugs) {
    try {
      const filePath = join(process.cwd(), "documentation", `${slug}.md`);
      const fileContents = readFileSync(filePath, "utf8");
      const { content, data } = matter(fileContents);

      if (
        content.toLowerCase().includes(query.toLowerCase()) ||
        data.title?.toLowerCase().includes(query.toLowerCase())
      ) {
        results.push({
          title: data.title || slug,
          content: content.substring(0, 200) + "...",
          slug,
          section: slug.split("/")[0],
        });
      }
    } catch (error) {
      console.error(`Error processing ${slug}:`, error);
    }
  }

  return results;
}
```

## Navigation Setup

### Breadcrumb Navigation

Create breadcrumb navigation for better user experience:

```typescript
// components/docs/Breadcrumbs.tsx
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Breadcrumbs() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);

  return (
    <nav className="flex items-center space-x-2 text-sm text-gray-500 mb-4">
      <Link href="/" className="hover:text-gray-700">
        Home
      </Link>
      {segments.map((segment, index) => {
        const href = "/" + segments.slice(0, index + 1).join("/");
        const isLast = index === segments.length - 1;

        return (
          <div key={segment} className="flex items-center space-x-2">
            <span>/</span>
            {isLast ? (
              <span className="text-gray-900 font-medium">{segment}</span>
            ) : (
              <Link href={href} className="hover:text-gray-700">
                {segment}
              </Link>
            )}
          </div>
        );
      })}
    </nav>
  );
}
```

### Table of Contents

Generate table of contents from markdown headings:

```typescript
// components/docs/TableOfContents.tsx
import { useEffect, useState } from "react";

interface TocItem {
  id: string;
  text: string;
  level: number;
}

export default function TableOfContents() {
  const [toc, setToc] = useState<TocItem[]>([]);

  useEffect(() => {
    const headings = document.querySelectorAll("h1, h2, h3, h4, h5, h6");
    const tocItems: TocItem[] = [];

    headings.forEach((heading) => {
      const id =
        heading.id || heading.textContent?.toLowerCase().replace(/\s+/g, "-");
      if (id) {
        tocItems.push({
          id,
          text: heading.textContent || "",
          level: parseInt(heading.tagName.charAt(1)),
        });
      }
    });

    setToc(tocItems);
  }, []);

  return (
    <div className="sticky top-8">
      <h3 className="text-sm font-medium text-gray-900 mb-3">
        Table of Contents
      </h3>
      <nav className="space-y-1">
        {toc.map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            className={`block text-sm text-gray-600 hover:text-gray-900 transition-colors ${
              item.level === 1
                ? "pl-0"
                : item.level === 2
                ? "pl-2"
                : item.level === 3
                ? "pl-4"
                : "pl-6"
            }`}
          >
            {item.text}
          </a>
        ))}
      </nav>
    </div>
  );
}
```

## Search Implementation

### Full-Text Search

Implement full-text search using a search library:

```bash
npm install fuse.js
```

```typescript
// lib/search.ts
import Fuse from "fuse.js";
import { readFileSync } from "fs";
import { join } from "path";
import matter from "gray-matter";

export interface SearchDocument {
  title: string;
  content: string;
  slug: string;
  section: string;
}

export class DocumentationSearch {
  private fuse: Fuse<SearchDocument>;

  constructor() {
    const documents = this.loadAllDocuments();

    this.fuse = new Fuse(documents, {
      keys: ["title", "content", "section"],
      threshold: 0.3,
      includeScore: true,
      includeMatches: true,
    });
  }

  private loadAllDocuments(): SearchDocument[] {
    const documents: SearchDocument[] = [];
    const slugs = getAllDocumentationSlugs();

    for (const slug of slugs) {
      try {
        const filePath = join(process.cwd(), "documentation", `${slug}.md`);
        const fileContents = readFileSync(filePath, "utf8");
        const { content, data } = matter(fileContents);

        documents.push({
          title: data.title || slug,
          content,
          slug,
          section: slug.split("/")[0],
        });
      } catch (error) {
        console.error(`Error loading ${slug}:`, error);
      }
    }

    return documents;
  }

  search(query: string): Fuse.FuseResult<SearchDocument>[] {
    return this.fuse.search(query);
  }
}
```

### Search Component

Create a search component for the documentation:

```typescript
// components/docs/Search.tsx
import { useState, useMemo } from "react";
import { DocumentationSearch } from "@/lib/search";

export default function Search() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  const searchEngine = useMemo(() => new DocumentationSearch(), []);

  const handleSearch = (searchQuery: string) => {
    setQuery(searchQuery);
    if (searchQuery.length > 2) {
      const searchResults = searchEngine.search(searchQuery);
      setResults(searchResults);
      setIsOpen(true);
    } else {
      setResults([]);
      setIsOpen(false);
    }
  };

  return (
    <div className="relative">
      <div className="relative">
        <input
          type="text"
          placeholder="Search documentation..."
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        <div className="absolute inset-y-0 right-0 flex items-center pr-3">
          <svg
            className="w-5 h-5 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>
      </div>

      {isOpen && results.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-96 overflow-y-auto">
          {results.map((result, index) => (
            <a
              key={index}
              href={`/docs/${result.item.slug}`}
              className="block px-4 py-3 hover:bg-gray-50 border-b border-gray-100 last:border-b-0"
              onClick={() => setIsOpen(false)}
            >
              <div className="font-medium text-gray-900">
                {result.item.title}
              </div>
              <div className="text-sm text-gray-600">{result.item.section}</div>
              <div className="text-sm text-gray-500 mt-1">
                {result.item.content.substring(0, 100)}...
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
```

## Deployment

### Vercel Deployment

Deploy the documentation site to Vercel:

1. **Create vercel.json**

   ```json
   {
     "builds": [
       {
         "src": "package.json",
         "use": "@vercel/next"
       }
     ],
     "routes": [
       {
         "src": "/docs/(.*)",
         "dest": "/docs/$1"
       },
       {
         "src": "/api/docs",
         "dest": "/api/docs"
       }
     ]
   }
   ```

2. **Deploy to Vercel**
   ```bash
   vercel --prod
   ```

### GitHub Pages Deployment

Deploy to GitHub Pages using GitHub Actions:

```yaml
# .github/workflows/docs.yml
name: Deploy Documentation

on:
  push:
    branches: [main]
    paths: ["documentation/**"]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2

      - name: Setup Node.js
        uses: actions/setup-node@v2
        with:
          node-version: "18"

      - name: Install dependencies
        run: npm install

      - name: Build documentation
        run: npm run build:docs

      - name: Deploy to GitHub Pages
        uses: peaceiris/actions-gh-pages@v3
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./docs-dist
```

## Maintenance

### Content Updates

1. **Regular Review Schedule**

   - Monthly content review
   - Quarterly architecture updates
   - Annual comprehensive review

2. **Version Control**

   - Use Git for documentation versioning
   - Tag releases for documentation
   - Maintain changelog

3. **Quality Assurance**
   - Regular link checking
   - Content accuracy verification
   - User feedback integration

### Performance Monitoring

1. **Site Performance**

   - Monitor page load times
   - Track search performance
   - Analyze user engagement

2. **Content Analytics**
   - Track popular pages
   - Monitor search queries
   - Analyze user paths

### Backup Strategy

1. **Content Backup**

   - Regular Git backups
   - External documentation copies
   - Version history preservation

2. **Disaster Recovery**
   - Documentation restoration procedures
   - Content recovery plans
   - Emergency documentation access

---

_This documentation site setup guide is regularly updated. For the latest information, visit our documentation website or contact support._
