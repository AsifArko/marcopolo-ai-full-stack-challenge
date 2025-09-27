/**
 * PROPRIETARY SOFTWARE - CODING CHALLENGE SUBMISSION
 * 
 * Copyright (c) 2025 Asif Imtiyaz Chowdhury. All rights reserved.
 * 
 * This software is proprietary and confidential. It is provided solely for 
 * evaluation purposes in connection with a coding challenge/technical assessment.
 * 
 * RESTRICTIONS:
 * - NO COMMERCIAL USE
 * - NO COPYING, MODIFICATION, OR DISTRIBUTION
 * - NO DERIVATIVE WORKS
 * - NO REVERSE ENGINEERING
 * 
 * By accessing this file, you agree to be bound by the terms of the LICENSE file.
 * Any unauthorized use is strictly prohibited and may result in legal action.
 */


import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";
import { NextRequest, NextResponse } from "next/server";

// Swagger configuration
const swaggerOptions = {
  definition: {
    openapi: "3.0.3",
    info: {
      title: "MarcoPolo Challenge API",
      version: "1.0.0",
      description:
        "Comprehensive API for multi-channel marketing campaign management",
    },
    servers: [
      {
        url:
          process.env.NODE_ENV === "production"
            ? "https://api.marcopolo-challenge.com/v1"
            : process.env.NODE_ENV === "staging"
            ? "https://staging-api.marcopolo-challenge.com/v1"
            : "http://localhost:3000/api",
        description:
          process.env.NODE_ENV === "production"
            ? "Production server"
            : process.env.NODE_ENV === "staging"
            ? "Staging server"
            : "Development server",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: [
    "./src/app/api/**/*.ts",
    "./src/app/api/**/*.js",
    "./documentation/api/openapi.yaml",
  ],
};

// Generate Swagger specification
const swaggerSpec = swaggerJsdoc(swaggerOptions);

// Swagger UI configuration
const swaggerUiOptions = {
  customCss: `
    .swagger-ui .topbar { display: none }
    .swagger-ui .info .title { color: #2563eb; }
    .swagger-ui .scheme-container { background: #f8fafc; padding: 20px; border-radius: 8px; }
  `,
  customSiteTitle: "MarcoPolo Challenge API Documentation",
  customfavIcon: "/favicon.ico",
  swaggerOptions: {
    persistAuthorization: true,
    displayRequestDuration: true,
    filter: true,
    showExtensions: true,
    showCommonExtensions: true,
    tryItOutEnabled: true,
  },
};

// API Documentation handler
export async function GET(request: NextRequest) {
  try {
    // Return Swagger JSON specification
    if (request.nextUrl.searchParams.get("format") === "json") {
      return NextResponse.json(swaggerSpec);
    }

    // Return Swagger UI HTML
    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>MarcoPolo Challenge API Documentation</title>
  <link rel="stylesheet" type="text/css" href="https://unpkg.com/swagger-ui-dist@5.9.0/swagger-ui.css" />
  <link rel="icon" type="image/png" href="/favicon.ico" sizes="32x32" />
  <style>
    html {
      box-sizing: border-box;
      overflow: -moz-scrollbars-vertical;
      overflow-y: scroll;
    }
    *, *:before, *:after {
      box-sizing: inherit;
    }
    body {
      margin:0;
      background: #fafafa;
    }
    .swagger-ui .topbar { display: none; }
    .swagger-ui .info .title { color: #2563eb; font-size: 2.5rem; }
    .swagger-ui .info .description { font-size: 1.1rem; line-height: 1.6; }
    .swagger-ui .scheme-container { 
      background: #f8fafc; 
      padding: 20px; 
      border-radius: 8px; 
      margin: 20px 0;
      border: 1px solid #e2e8f0;
    }
    .swagger-ui .btn.authorize {
      background-color: #2563eb;
      border-color: #2563eb;
    }
    .swagger-ui .btn.authorize:hover {
      background-color: #1d4ed8;
      border-color: #1d4ed8;
    }
    .swagger-ui .btn.execute {
      background-color: #059669;
      border-color: #059669;
    }
    .swagger-ui .btn.execute:hover {
      background-color: #047857;
      border-color: #047857;
    }
    .swagger-ui .opblock.opblock-post {
      border-color: #059669;
    }
    .swagger-ui .opblock.opblock-post .opblock-summary {
      border-color: #059669;
    }
    .swagger-ui .opblock.opblock-get {
      border-color: #2563eb;
    }
    .swagger-ui .opblock.opblock-get .opblock-summary {
      border-color: #2563eb;
    }
    .swagger-ui .opblock.opblock-put {
      border-color: #d97706;
    }
    .swagger-ui .opblock.opblock-put .opblock-summary {
      border-color: #d97706;
    }
    .swagger-ui .opblock.opblock-delete {
      border-color: #dc2626;
    }
    .swagger-ui .opblock.opblock-delete .opblock-summary {
      border-color: #dc2626;
    }
  </style>
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="https://unpkg.com/swagger-ui-dist@5.9.0/swagger-ui-bundle.js"></script>
  <script src="https://unpkg.com/swagger-ui-dist@5.9.0/swagger-ui-standalone-preset.js"></script>
  <script>
    window.onload = function() {
      const ui = SwaggerUIBundle({
        url: '/api/docs?format=json',
        dom_id: '#swagger-ui',
        deepLinking: true,
        presets: [
          SwaggerUIBundle.presets.apis,
          SwaggerUIStandalonePreset
        ],
        plugins: [
          SwaggerUIBundle.plugins.DownloadUrl
        ],
        layout: "StandaloneLayout",
        tryItOutEnabled: true,
        requestInterceptor: (req) => {
          // Add authentication header if available
          const token = localStorage.getItem('auth_token');
          if (token) {
            req.headers.Authorization = \`Bearer \${token}\`;
          }
          return req;
        },
        onComplete: () => {
          console.log('Swagger UI loaded successfully');
        },
        onFailure: (error) => {
          console.error('Swagger UI failed to load:', error);
        }
      });
      
      window.ui = ui;
    };
  </script>
</body>
</html>
    `;

    return new NextResponse(html, {
      headers: {
        "Content-Type": "text/html",
      },
    });
  } catch (error) {
    console.error("Error generating API documentation:", error);
    return NextResponse.json(
      { error: "Failed to generate API documentation" },
      { status: 500 }
    );
  }
}

// Export Swagger specification for use in other parts of the application
export { swaggerSpec, swaggerUiOptions };
