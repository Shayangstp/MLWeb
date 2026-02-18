import { Controller, Get, Header } from '@nestjs/common';

const openApiDoc = {
  openapi: '3.0.0',
  info: {
    title: 'MLWeb Backend API',
    version: '1.0.0'
  },
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT'
      }
    }
  },
  paths: {
    '/api/auth/register': { post: { summary: 'Register user' } },
    '/api/auth/login': { post: { summary: 'Login user' } },
    '/api/auth/me': { get: { summary: 'Get current user', security: [{ bearerAuth: [] }] } },
    '/api/jobs/upload': {
      post: {
        summary: 'Upload file and create queued job',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                properties: {
                  file: { type: 'string', format: 'binary' }
                }
              }
            }
          }
        }
      }
    },
    '/api/jobs': { get: { summary: 'List current user jobs', security: [{ bearerAuth: [] }] } },
    '/api/jobs/{id}': {
      get: {
        summary: 'Get current user job by id',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }]
      }
    }
  }
};

@Controller('api')
export class DocsController {
  @Get('docs-json')
  getJson() {
    return openApiDoc;
  }

  @Get('docs')
  @Header('Content-Type', 'text/html')
  getDocsPage() {
    return `<!doctype html>
<html>
  <head>
    <meta charset="UTF-8" />
    <title>MLWeb API Docs</title>
    <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css" />
  </head>
  <body>
    <div id="swagger-ui"></div>
    <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
    <script>
      window.onload = function () {
        window.ui = SwaggerUIBundle({
          url: '/api/docs-json',
          dom_id: '#swagger-ui'
        });
      };
    </script>
  </body>
</html>`;
  }
}
