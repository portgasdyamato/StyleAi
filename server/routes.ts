import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import { storage } from "./storage";
import { analyzeGarmentImage, generateOutfitSuggestions, generateNaturalLanguageStyling } from "./gemini";
import { insertGarmentSchema, insertOutfitSchema } from "@shared/schema";
import type { StylingQuery } from "@shared/types/styling";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Garment routes
  app.post("/api/garments/upload", upload.single("image"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No image file provided" });
      }

  const imageBase64 = req.file.buffer.toString("base64");
  const imageDataUrl = `data:${req.file.mimetype};base64,${imageBase64}`;

  // pass through the file mime type so the analyzer knows the correct format
  const analysis = await analyzeGarmentImage(imageBase64, req.file.mimetype);

      const userId = (req as any).user?.id ?? "demo-user";

      const garment = await storage.createGarment({
        userId, // In production, use authenticated user ID
        imageUrl: imageDataUrl,
        type: analysis.type,
        color: analysis.color,
        pattern: analysis.pattern,
        formality: analysis.formality,
        season: analysis.season,
        brand: null,
        notes: null,
        lastWornDate: null,
      });

      res.json({ garment, analysis });
    } catch (error: any) {
      console.error("Upload error:", error);
      res.status(500).json({ error: error.message || "Failed to process image" });
    }
  });

  app.get("/api/garments", async (req, res) => {
    try {
      const userId = (req as any).user?.id ?? "demo-user";
      const garments = await storage.getGarmentsByUserId(userId);
      res.json({ garments });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/garments/:id", async (req, res) => {
    try {
      const garment = await storage.getGarment(req.params.id);
      if (!garment) {
        return res.status(404).json({ error: "Garment not found" });
      }
      res.json({ garment });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.patch("/api/garments/:id", async (req, res) => {
    try {
      const updates = insertGarmentSchema.partial().parse(req.body);
      const garment = await storage.updateGarment(req.params.id, updates);
      if (!garment) {
        return res.status(404).json({ error: "Garment not found" });
      }
      res.json({ garment });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.delete("/api/garments/:id", async (req, res) => {
    try {
      const success = await storage.deleteGarment(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Garment not found" });
      }
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/garments/:id/favorite", async (req, res) => {
    try {
      const garment = await storage.toggleGarmentFavorite(req.params.id);
      if (!garment) {
        return res.status(404).json({ error: "Garment not found" });
      }
      res.json({ garment });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Outfit routes
  app.post("/api/outfits/generate", async (req, res) => {
    try {
      const { count = 3 } = req.body;
      const userId = (req as any).user?.id ?? "demo-user";
      const garments = await storage.getGarmentsByUserId(userId);

      if (garments.length < 2) {
        return res.status(400).json({ 
          error: "You need at least 2 garments in your wardrobe to generate outfits" 
        });
      }

      const garmentData = garments.map(g => ({
        id: g.id,
        type: g.type,
        color: g.color,
        pattern: g.pattern,
        formality: g.formality,
      }));

      const suggestions = await generateOutfitSuggestions(garmentData, count);

      const outfits = await Promise.all(
        suggestions.map(suggestion =>
          storage.createOutfit({
            userId,
            title: suggestion.title,
            occasion: suggestion.occasion,
            reasoning: suggestion.reasoning,
            garmentIds: suggestion.garmentIds,
          })
        )
      );

      res.json({ outfits });
    } catch (error: any) {
      console.error("Generate outfits error:", error);
      res.status(500).json({ error: error.message || "Failed to generate outfits" });
    }
  });

  app.get("/api/outfits", async (req, res) => {
    try {
      const userId = (req as any).user?.id ?? "demo-user";
      const outfits = await storage.getOutfitsByUserId(userId);
      res.json({ outfits });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/outfits/:id", async (req, res) => {
    try {
      const success = await storage.deleteOutfit(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Outfit not found" });
      }
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/outfits/:id/favorite", async (req, res) => {
    try {
      const outfit = await storage.toggleOutfitFavorite(req.params.id);
      if (!outfit) {
        return res.status(404).json({ error: "Outfit not found" });
      }
      res.json({ outfit });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Stats route
  app.post("/api/styling/natural-language", async (req, res) => {
    try {
      const userId = (req as any).user?.id ?? "demo-user";
      const query: StylingQuery = req.body;

      // Validate query
      if (!query || !query.query || typeof query.query !== 'string') {
        return res.status(400).json({
          error: "Valid query string is required"
        });
      }

      // Get and validate garments
      const garments = await storage.getGarmentsByUserId(userId);
      if (!Array.isArray(garments) || garments.length < 2) {
        return res.status(400).json({
          error: "You need at least 2 garments in your wardrobe to get outfit suggestions. Please add more items to your wardrobe."
        });
      }

      const garmentData = garments.map(g => ({
        id: g.id,
        type: g.type,
        color: g.color,
        pattern: g.pattern,
        formality: g.formality,
      }));

      const result = await generateNaturalLanguageStyling(query.query, garmentData, {
        temperature: query.temperature,
        humidity: query.humidity,
        timeOfDay: query.timeOfDay,
        chat: {
          history: query.chatHistory || []
        }
      });

      // Save generated outfits
      const savedOutfits = await Promise.all(
        result.outfits.map((outfit: { title: string; occasion: string; reasoning: string; garmentIds: string[] }) =>
          storage.createOutfit({
            userId,
            title: outfit.title,
            occasion: outfit.occasion,
            reasoning: outfit.reasoning,
            garmentIds: outfit.garmentIds,
          })
        )
      );

      res.json({
        ...result,
        outfits: savedOutfits
      });
    } catch (error: any) {
      console.error("Natural language styling error:", error);
      res.status(500).json({ error: error.message || "Failed to generate outfit suggestions" });
    }
  });

  app.get("/api/stats", async (req, res) => {
    try {
      const userId = (req as any).user?.id ?? "demo-user";
      const garments = await storage.getGarmentsByUserId(userId);
      const outfits = await storage.getOutfitsByUserId(userId);
      
      res.json({
        stats: {
          totalGarments: garments.length,
          totalOutfits: outfits.length,
          favoriteGarments: garments.filter(g => g.favorite).length,
          favoriteOutfits: outfits.filter(o => o.favorite).length,
        }
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
