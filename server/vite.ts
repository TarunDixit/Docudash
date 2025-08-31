import { createServer as createViteServer } from "vite";
import type { Express } from "express";
import type { Server } from "http";

export async function setupVite(app: Express, server: Server) {
  const vite = await createViteServer({
    server: {
      middlewareMode: true,
      hmr: {
        server
      }
    },
    appType: 'custom'
  });

  // Use vite's connect instance as middleware
  app.use(vite.middlewares);

  app.use('*', async (req, res) => {
    const url = req.originalUrl;
    try {
      // Load the index.html file
      let template = await vite.transformIndexHtml(url, '');
      
      // If template is empty, try to get the default index.html
      if (!template) {
        template = await vite.transformIndexHtml(url, `
          <!DOCTYPE html>
          <html>
            <head>
              <title>DocuDash</title>
            </head>
            <body>
              <div id="root"></div>
              <script type="module" src="/client/src/main.tsx"></script>
            </body>
          </html>
        `);
      }
      
      res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
    } catch (e: any) {
      vite.ssrFixStacktrace(e);
      console.error(e);
      res.status(500).end(e.message);
    }
  });
}
