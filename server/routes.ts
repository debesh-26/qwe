import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer } from "ws";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { urlService } from "./services/urlService";
import { analyticsService } from "./services/analyticsService";
import { insertUrlSchema } from "@shared/schema";
import rateLimit from "express-rate-limit";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Rate limiting
  const createUrlLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 50, // limit each IP to 50 requests per windowMs
    message: 'Too many URLs created, please try again later.',
  });

  const redirectLimiter = rateLimit({
    windowMs: 1 * 60 * 1000, // 1 minute
    max: 100, // limit each IP to 100 redirects per minute
  });

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // URL routes
  app.post('/api/urls', isAuthenticated, createUrlLimiter, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertUrlSchema.parse(req.body);
      
      const url = await urlService.createUrl({
        ...validatedData,
        userId,
        password: validatedData.password || undefined,
      });
      
      res.status(201).json(url);
    } catch (error: any) {
      console.error("Error creating URL:", error);
      if (error.message === "Custom alias already exists") {
        return res.status(400).json({ message: error.message });
      }
      res.status(500).json({ message: "Failed to create URL" });
    }
  });

  app.get('/api/urls', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;
      
      const urls = await storage.getUserUrls(userId, limit, offset);
      res.json(urls);
    } catch (error) {
      console.error("Error fetching URLs:", error);
      res.status(500).json({ message: "Failed to fetch URLs" });
    }
  });

  app.get('/api/urls/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      
      const url = await storage.getUrl(id);
      if (!url) {
        return res.status(404).json({ message: "URL not found" });
      }
      
      // Check ownership
      if (url.userId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      res.json(url);
    } catch (error) {
      console.error("Error fetching URL:", error);
      res.status(500).json({ message: "Failed to fetch URL" });
    }
  });

  app.put('/api/urls/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      
      const url = await storage.getUrl(id);
      if (!url) {
        return res.status(404).json({ message: "URL not found" });
      }
      
      if (url.userId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const validatedData = insertUrlSchema.partial().parse(req.body);
      const updatedUrl = await storage.updateUrl(id, validatedData);
      
      res.json(updatedUrl);
    } catch (error) {
      console.error("Error updating URL:", error);
      res.status(500).json({ message: "Failed to update URL" });
    }
  });

  app.delete('/api/urls/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      
      const url = await storage.getUrl(id);
      if (!url) {
        return res.status(404).json({ message: "URL not found" });
      }
      
      if (url.userId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      await storage.deleteUrl(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting URL:", error);
      res.status(500).json({ message: "Failed to delete URL" });
    }
  });

  // Analytics routes
  app.get('/api/stats/dashboard', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const stats = await storage.getDashboardStats(userId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  app.get('/api/urls/:id/analytics', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      const days = parseInt(req.query.days as string) || 7;
      
      const url = await storage.getUrl(id);
      if (!url) {
        return res.status(404).json({ message: "URL not found" });
      }
      
      if (url.userId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const analytics = await storage.getUrlAnalytics(id, days);
      res.json(analytics);
    } catch (error) {
      console.error("Error fetching analytics:", error);
      res.status(500).json({ message: "Failed to fetch analytics" });
    }
  });

  // Public redirect route
  app.get('/:shortCode', redirectLimiter, async (req, res) => {
    try {
      const { shortCode } = req.params;
      
      const url = await storage.getUrlByShortCode(shortCode);
      if (!url) {
        return res.status(404).send('URL not found');
      }
      
      // Check if expired
      if (url.expiresAt && new Date() > url.expiresAt) {
        return res.status(410).send('URL has expired');
      }
      
      // Check if password protected
      if (url.password) {
        const password = req.query.p as string;
        if (!password) {
          return res.redirect(`/redirect/${shortCode}`);
        }
        
        const isValid = await urlService.validatePassword(url.id, password);
        if (!isValid) {
          return res.status(401).send('Invalid password');
        }
      }
      
      // Record visit
      await analyticsService.recordVisit(url.id, req);
      
      // Redirect
      res.redirect(url.originalUrl);
    } catch (error) {
      console.error("Error handling redirect:", error);
      res.status(500).send('Internal server error');
    }
  });

  // Password verification route
  app.post('/api/verify-password/:shortCode', async (req, res) => {
    try {
      const { shortCode } = req.params;
      const { password } = req.body;
      
      const url = await storage.getUrlByShortCode(shortCode);
      if (!url) {
        return res.status(404).json({ message: "URL not found" });
      }
      
      const isValid = await urlService.validatePassword(url.id, password);
      if (!isValid) {
        return res.status(401).json({ message: "Invalid password" });
      }
      
      // Record visit and redirect
      await analyticsService.recordVisit(url.id, req);
      res.json({ originalUrl: url.originalUrl });
    } catch (error) {
      console.error("Error verifying password:", error);
      res.status(500).json({ message: "Failed to verify password" });
    }
  });

  // Get URL info for redirect page
  app.get('/api/url-info/:shortCode', async (req, res) => {
    try {
      const { shortCode } = req.params;
      const urlData = await urlService.getPublicUrlData(shortCode);
      
      if (!urlData) {
        return res.status(404).json({ message: "URL not found" });
      }
      
      res.json(urlData);
    } catch (error) {
      console.error("Error fetching URL info:", error);
      res.status(500).json({ message: "Failed to fetch URL info" });
    }
  });

  // API key routes
  app.post('/api/api-key', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const apiKey = await storage.generateApiKey(userId);
      res.json({ apiKey });
    } catch (error) {
      console.error("Error generating API key:", error);
      res.status(500).json({ message: "Failed to generate API key" });
    }
  });

  // Create HTTP server and WebSocket server for real-time updates
  const httpServer = createServer(app);
  const wss = new WebSocketServer({ server: httpServer });

  wss.on('connection', (ws) => {
    console.log('Client connected to WebSocket');
    
    ws.on('message', (message) => {
      try {
        const data = JSON.parse(message.toString());
        if (data.type === 'subscribe' && data.userId) {
          (ws as any).userId = data.userId;
        }
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    });

    ws.on('close', () => {
      console.log('Client disconnected from WebSocket');
    });
  });

  // Broadcast real-time updates
  setInterval(async () => {
    wss.clients.forEach(async (ws) => {
      if (ws.readyState === ws.OPEN && (ws as any).userId) {
        try {
          const stats = await analyticsService.getRealTimeStats((ws as any).userId);
          ws.send(JSON.stringify({
            type: 'stats-update',
            data: stats
          }));
        } catch (error) {
          console.error('Error sending real-time update:', error);
        }
      }
    });
  }, 30000); // Update every 30 seconds

  return httpServer;
}
