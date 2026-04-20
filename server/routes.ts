import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { upload, getImageUrl } from "./upload";
import {
  insertProfileSchema, insertHeroImageSchema, insertSkillSchema,
  insertArticleSchema, insertArticleImageSchema, insertProjectSchema,
  insertProjectImageSchema, insertEducationSchema, insertExperienceSchema
} from "@shared/schema";
import { z } from "zod";
import path from "path";
import express from "express";

// Admin password from env (simple auth for admin panel)
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin123";

function requireAdmin(req: Request, res: Response, next: Function) {
  const token = req.headers["x-admin-token"];
  if (token !== ADMIN_PASSWORD) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  next();
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Serve uploaded files
  app.use("/uploads", express.static(path.join(process.cwd(), "public", "uploads")));

  // ───── AUTH ─────
  app.post("/api/auth/login", (req: Request, res: Response) => {
    const { password } = req.body;
    if (password === ADMIN_PASSWORD) {
      res.json({ token: ADMIN_PASSWORD, success: true });
    } else {
      res.status(401).json({ message: "Invalid password" });
    }
  });

  app.get("/api/auth/check", requireAdmin, (_req: Request, res: Response) => {
    res.json({ authenticated: true });
  });

  // ───── PROFILE ─────
  app.get("/api/profile", async (_req: Request, res: Response) => {
    try {
      const profile = await storage.getProfile();
      res.json(profile || null);
    } catch (e: any) {
      res.status(500).json({ message: e.message });
    }
  });

  app.put("/api/profile", requireAdmin, upload.single("profilePhoto"), async (req: Request, res: Response) => {
    try {
      const data: Record<string, any> = { ...req.body };
      if (req.file) {
        data.profilePhotoUrl = getImageUrl(req.file.filename);
      }
      const profile = await storage.updateProfile(data);
      res.json(profile);
    } catch (e: any) {
      res.status(400).json({ message: e.message });
    }
  });

  // ───── HERO IMAGES ─────
  app.get("/api/hero-images", async (_req: Request, res: Response) => {
    try {
      const images = await storage.getHeroImages();
      res.json(images);
    } catch (e: any) {
      res.status(500).json({ message: e.message });
    }
  });

  app.post("/api/hero-images", requireAdmin, upload.array("images", 20), async (req: Request, res: Response) => {
    try {
      const files = req.files as Express.Multer.File[];
      if (!files || files.length === 0) {
        return res.status(400).json({ message: "No images uploaded" });
      }

      const existingImages = await storage.getHeroImages();
      const results = [];
      for (let i = 0; i < files.length; i++) {
        const img = await storage.createHeroImage({
          imageUrl: getImageUrl(files[i].filename),
          altText: req.body.altText || "",
          orderIndex: existingImages.length + i,
        });
        results.push(img);
      }
      res.json(results);
    } catch (e: any) {
      res.status(400).json({ message: e.message });
    }
  });

  app.delete("/api/hero-images/:id", requireAdmin, async (req: Request, res: Response) => {
    try {
      await storage.deleteHeroImage(req.params.id);
      res.json({ success: true });
    } catch (e: any) {
      res.status(400).json({ message: e.message });
    }
  });

  // ───── SKILLS ─────
  app.get("/api/skills", async (_req: Request, res: Response) => {
    try {
      const data = await storage.getSkills();
      res.json(data);
    } catch (e: any) {
      res.status(500).json({ message: e.message });
    }
  });

  app.post("/api/skills", requireAdmin, async (req: Request, res: Response) => {
    try {
      const parsed = insertSkillSchema.parse(req.body);
      const skill = await storage.createSkill(parsed);
      res.status(201).json(skill);
    } catch (e: any) {
      res.status(400).json({ message: e.message });
    }
  });

  app.put("/api/skills/:id", requireAdmin, async (req: Request, res: Response) => {
    try {
      const skill = await storage.updateSkill(req.params.id, req.body);
      res.json(skill);
    } catch (e: any) {
      res.status(400).json({ message: e.message });
    }
  });

  app.delete("/api/skills/:id", requireAdmin, async (req: Request, res: Response) => {
    try {
      await storage.deleteSkill(req.params.id);
      res.json({ success: true });
    } catch (e: any) {
      res.status(400).json({ message: e.message });
    }
  });

  // ───── ARTICLES ─────
  app.get("/api/articles", async (_req: Request, res: Response) => {
    try {
      const data = await storage.getArticles();
      res.json(data);
    } catch (e: any) {
      res.status(500).json({ message: e.message });
    }
  });

  app.get("/api/articles/:id", async (req: Request, res: Response) => {
    try {
      const article = await storage.getArticle(req.params.id);
      if (!article) return res.status(404).json({ message: "Article not found" });
      const images = await storage.getArticleImages(req.params.id);
      res.json({ ...article, images });
    } catch (e: any) {
      res.status(500).json({ message: e.message });
    }
  });

  app.post("/api/articles", requireAdmin, upload.array("images", 20), async (req: Request, res: Response) => {
    try {
      const files = req.files as Express.Multer.File[];
      const featuredImageUrl = files && files.length > 0 ? getImageUrl(files[0].filename) : undefined;

      const articleData = {
        title: req.body.title,
        excerpt: req.body.excerpt,
        content: req.body.content,
        readTime: parseInt(req.body.readTime) || 5,
        featuredImageUrl,
      };

      const parsed = insertArticleSchema.parse(articleData);
      const article = await storage.createArticle(parsed);

      // Save additional images
      for (let i = 1; i < (files?.length || 0); i++) {
        await storage.createArticleImage({
          articleId: article.id,
          imageUrl: getImageUrl(files[i].filename),
          altText: "",
          orderIndex: i,
        });
      }

      res.status(201).json(article);
    } catch (e: any) {
      res.status(400).json({ message: e.message });
    }
  });

  app.put("/api/articles/:id", requireAdmin, upload.array("images", 20), async (req: Request, res: Response) => {
    try {
      const files = req.files as Express.Multer.File[];
      const updateData: Record<string, any> = {
        title: req.body.title,
        excerpt: req.body.excerpt,
        content: req.body.content,
        readTime: parseInt(req.body.readTime) || 5,
      };

      if (files && files.length > 0) {
        updateData.featuredImageUrl = getImageUrl(files[0].filename);
        for (let i = 1; i < files.length; i++) {
          await storage.createArticleImage({
            articleId: req.params.id,
            imageUrl: getImageUrl(files[i].filename),
            altText: "",
            orderIndex: i,
          });
        }
      }

      const article = await storage.updateArticle(req.params.id, updateData);
      res.json(article);
    } catch (e: any) {
      res.status(400).json({ message: e.message });
    }
  });

  app.delete("/api/articles/:id", requireAdmin, async (req: Request, res: Response) => {
    try {
      await storage.deleteArticle(req.params.id);
      res.json({ success: true });
    } catch (e: any) {
      res.status(400).json({ message: e.message });
    }
  });

  app.delete("/api/article-images/:id", requireAdmin, async (req: Request, res: Response) => {
    try {
      await storage.deleteArticleImage(req.params.id);
      res.json({ success: true });
    } catch (e: any) {
      res.status(400).json({ message: e.message });
    }
  });

  // ───── PROJECTS ─────
  app.get("/api/projects", async (_req: Request, res: Response) => {
    try {
      const data = await storage.getProjects();
      const projectsWithImages = await Promise.all(
        data.map(async (p) => ({
          ...p,
          images: await storage.getProjectImages(p.id),
        }))
      );
      res.json(projectsWithImages);
    } catch (e: any) {
      res.status(500).json({ message: e.message });
    }
  });

  app.post("/api/projects", requireAdmin, upload.array("images", 20), async (req: Request, res: Response) => {
    try {
      const files = req.files as Express.Multer.File[];
      const techStack = req.body.techStack
        ? (typeof req.body.techStack === "string"
          ? req.body.techStack.split(",").map((t: string) => t.trim()).filter(Boolean)
          : req.body.techStack)
        : [];

      const projectData = {
        title: req.body.title,
        description: req.body.description,
        techStack,
        liveUrl: req.body.liveUrl || null,
        githubUrl: req.body.githubUrl || null,
        orderIndex: parseInt(req.body.orderIndex) || 0,
      };

      const parsed = insertProjectSchema.parse(projectData);
      const project = await storage.createProject(parsed);

      for (let i = 0; i < (files?.length || 0); i++) {
        await storage.createProjectImage({
          projectId: project.id,
          imageUrl: getImageUrl(files[i].filename),
          altText: "",
          orderIndex: i,
        });
      }

      res.status(201).json(project);
    } catch (e: any) {
      res.status(400).json({ message: e.message });
    }
  });

  app.put("/api/projects/:id", requireAdmin, upload.array("images", 20), async (req: Request, res: Response) => {
    try {
      const files = req.files as Express.Multer.File[];
      const techStack = req.body.techStack
        ? (typeof req.body.techStack === "string"
          ? req.body.techStack.split(",").map((t: string) => t.trim()).filter(Boolean)
          : req.body.techStack)
        : undefined;

      const updateData: Record<string, any> = {
        title: req.body.title,
        description: req.body.description,
        liveUrl: req.body.liveUrl || null,
        githubUrl: req.body.githubUrl || null,
      };
      if (techStack) updateData.techStack = techStack;

      const project = await storage.updateProject(req.params.id, updateData);

      if (files && files.length > 0) {
        const existingImgs = await storage.getProjectImages(req.params.id);
        for (let i = 0; i < files.length; i++) {
          await storage.createProjectImage({
            projectId: project.id,
            imageUrl: getImageUrl(files[i].filename),
            altText: "",
            orderIndex: existingImgs.length + i,
          });
        }
      }

      res.json(project);
    } catch (e: any) {
      res.status(400).json({ message: e.message });
    }
  });

  app.delete("/api/projects/:id", requireAdmin, async (req: Request, res: Response) => {
    try {
      await storage.deleteProject(req.params.id);
      res.json({ success: true });
    } catch (e: any) {
      res.status(400).json({ message: e.message });
    }
  });

  app.delete("/api/project-images/:id", requireAdmin, async (req: Request, res: Response) => {
    try {
      await storage.deleteProjectImage(req.params.id);
      res.json({ success: true });
    } catch (e: any) {
      res.status(400).json({ message: e.message });
    }
  });

  // ───── EDUCATION ─────
  app.get("/api/education", async (_req: Request, res: Response) => {
    try {
      const data = await storage.getEducation();
      res.json(data);
    } catch (e: any) {
      res.status(500).json({ message: e.message });
    }
  });

  app.post("/api/education", requireAdmin, async (req: Request, res: Response) => {
    try {
      const parsed = insertEducationSchema.parse(req.body);
      const edu = await storage.createEducation(parsed);
      res.status(201).json(edu);
    } catch (e: any) {
      res.status(400).json({ message: e.message });
    }
  });

  app.put("/api/education/:id", requireAdmin, async (req: Request, res: Response) => {
    try {
      const edu = await storage.updateEducation(req.params.id, req.body);
      res.json(edu);
    } catch (e: any) {
      res.status(400).json({ message: e.message });
    }
  });

  app.delete("/api/education/:id", requireAdmin, async (req: Request, res: Response) => {
    try {
      await storage.deleteEducation(req.params.id);
      res.json({ success: true });
    } catch (e: any) {
      res.status(400).json({ message: e.message });
    }
  });

  // ───── EXPERIENCE ─────
  app.get("/api/experience", async (_req: Request, res: Response) => {
    try {
      const data = await storage.getExperience();
      res.json(data);
    } catch (e: any) {
      res.status(500).json({ message: e.message });
    }
  });

  app.post("/api/experience", requireAdmin, async (req: Request, res: Response) => {
    try {
      const parsed = insertExperienceSchema.parse(req.body);
      const exp = await storage.createExperience(parsed);
      res.status(201).json(exp);
    } catch (e: any) {
      res.status(400).json({ message: e.message });
    }
  });

  app.put("/api/experience/:id", requireAdmin, async (req: Request, res: Response) => {
    try {
      const exp = await storage.updateExperience(req.params.id, req.body);
      res.json(exp);
    } catch (e: any) {
      res.status(400).json({ message: e.message });
    }
  });

  app.delete("/api/experience/:id", requireAdmin, async (req: Request, res: Response) => {
    try {
      await storage.deleteExperience(req.params.id);
      res.json({ success: true });
    } catch (e: any) {
      res.status(400).json({ message: e.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
