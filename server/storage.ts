import { db } from "./db";
import { eq, desc, asc } from "drizzle-orm";
import {
  type User, type InsertUser,
  type Profile, type InsertProfile,
  type HeroImage, type InsertHeroImage,
  type Skill, type InsertSkill,
  type Article, type InsertArticle,
  type ArticleImage, type InsertArticleImage,
  type Project, type InsertProject,
  type ProjectImage, type InsertProjectImage,
  type Education, type InsertEducation,
  type Experience, type InsertExperience,
  users, profiles, heroImages, skills, articles, articleImages, projects, projectImages, education, experience
} from "@shared/schema";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Profile methods
  getProfile(): Promise<Profile | undefined>;
  updateProfile(data: Partial<InsertProfile>): Promise<Profile>;

  // Hero Images methods
  getHeroImages(): Promise<HeroImage[]>;
  createHeroImage(image: InsertHeroImage): Promise<HeroImage>;
  deleteHeroImage(id: string): Promise<void>;
  updateHeroImageOrder(id: string, orderIndex: number): Promise<void>;

  // Skills methods
  getSkills(): Promise<Skill[]>;
  createSkill(skill: InsertSkill): Promise<Skill>;
  updateSkill(id: string, skill: Partial<InsertSkill>): Promise<Skill>;
  deleteSkill(id: string): Promise<void>;

  // Articles methods
  getArticles(): Promise<Article[]>;
  getArticle(id: string): Promise<Article | undefined>;
  createArticle(article: InsertArticle): Promise<Article>;
  updateArticle(id: string, article: Partial<InsertArticle>): Promise<Article>;
  deleteArticle(id: string): Promise<void>;

  // Article Images methods
  getArticleImages(articleId: string): Promise<ArticleImage[]>;
  createArticleImage(image: InsertArticleImage): Promise<ArticleImage>;
  deleteArticleImage(id: string): Promise<void>;

  // Projects methods
  getProjects(): Promise<Project[]>;
  getProject(id: string): Promise<Project | undefined>;
  createProject(project: InsertProject): Promise<Project>;
  updateProject(id: string, project: Partial<InsertProject>): Promise<Project>;
  deleteProject(id: string): Promise<void>;

  // Project Images methods
  getProjectImages(projectId: string): Promise<ProjectImage[]>;
  createProjectImage(image: InsertProjectImage): Promise<ProjectImage>;
  deleteProjectImage(id: string): Promise<void>;

  // Education methods
  getEducation(): Promise<Education[]>;
  createEducation(edu: InsertEducation): Promise<Education>;
  updateEducation(id: string, edu: Partial<InsertEducation>): Promise<Education>;
  deleteEducation(id: string): Promise<void>;

  // Experience methods
  getExperience(): Promise<Experience[]>;
  createExperience(exp: InsertExperience): Promise<Experience>;
  updateExperience(id: string, exp: Partial<InsertExperience>): Promise<Experience>;
  deleteExperience(id: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User methods
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username)).limit(1);
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await db.insert(users).values(insertUser).returning();
    return result[0];
  }

  // Profile methods
  async getProfile(): Promise<Profile | undefined> {
    const result = await db.select().from(profiles).limit(1);
    return result[0];
  }

  async updateProfile(data: Partial<InsertProfile>): Promise<Profile> {
    const existing = await this.getProfile();
    
    if (existing) {
      const result = await db
        .update(profiles)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(profiles.id, existing.id))
        .returning();
      
      if (!result[0]) {
        throw new Error("Failed to update profile");
      }
      return result[0];
    } else {
      // For initial creation, ensure all required fields are present
      if (!data.name || !data.intro || !data.email) {
        throw new Error("Profile creation requires name, intro, and email");
      }
      
      const result = await db
        .insert(profiles)
        .values(data as InsertProfile)
        .returning();
      return result[0];
    }
  }

  // Hero Images methods
  async getHeroImages(): Promise<HeroImage[]> {
    return await db.select().from(heroImages).orderBy(asc(heroImages.orderIndex));
  }

  async createHeroImage(image: InsertHeroImage): Promise<HeroImage> {
    const result = await db.insert(heroImages).values(image).returning();
    return result[0];
  }

  async deleteHeroImage(id: string): Promise<void> {
    await db.delete(heroImages).where(eq(heroImages.id, id));
  }

  async updateHeroImageOrder(id: string, orderIndex: number): Promise<void> {
    const result = await db.update(heroImages).set({ orderIndex }).where(eq(heroImages.id, id)).returning();
    if (!result[0]) {
      throw new Error(`Hero image with id ${id} not found`);
    }
  }

  // Skills methods
  async getSkills(): Promise<Skill[]> {
    return await db.select().from(skills);
  }

  async createSkill(skill: InsertSkill): Promise<Skill> {
    const result = await db.insert(skills).values(skill).returning();
    return result[0];
  }

  async updateSkill(id: string, skill: Partial<InsertSkill>): Promise<Skill> {
    const result = await db.update(skills).set(skill).where(eq(skills.id, id)).returning();
    if (!result[0]) {
      throw new Error(`Skill with id ${id} not found`);
    }
    return result[0];
  }

  async deleteSkill(id: string): Promise<void> {
    await db.delete(skills).where(eq(skills.id, id));
  }

  // Articles methods
  async getArticles(): Promise<Article[]> {
    return await db.select().from(articles).orderBy(desc(articles.publishedAt));
  }

  async getArticle(id: string): Promise<Article | undefined> {
    const result = await db.select().from(articles).where(eq(articles.id, id)).limit(1);
    return result[0];
  }

  async createArticle(article: InsertArticle): Promise<Article> {
    const result = await db.insert(articles).values(article).returning();
    return result[0];
  }

  async updateArticle(id: string, article: Partial<InsertArticle>): Promise<Article> {
    const result = await db.update(articles).set(article).where(eq(articles.id, id)).returning();
    if (!result[0]) {
      throw new Error(`Article with id ${id} not found`);
    }
    return result[0];
  }

  async deleteArticle(id: string): Promise<void> {
    await db.delete(articles).where(eq(articles.id, id));
  }

  // Article Images methods
  async getArticleImages(articleId: string): Promise<ArticleImage[]> {
    return await db.select().from(articleImages)
      .where(eq(articleImages.articleId, articleId))
      .orderBy(asc(articleImages.orderIndex));
  }

  async createArticleImage(image: InsertArticleImage): Promise<ArticleImage> {
    const result = await db.insert(articleImages).values(image).returning();
    return result[0];
  }

  async deleteArticleImage(id: string): Promise<void> {
    await db.delete(articleImages).where(eq(articleImages.id, id));
  }

  // Projects methods
  async getProjects(): Promise<Project[]> {
    return await db.select().from(projects).orderBy(asc(projects.orderIndex));
  }

  async getProject(id: string): Promise<Project | undefined> {
    const result = await db.select().from(projects).where(eq(projects.id, id)).limit(1);
    return result[0];
  }

  async createProject(project: InsertProject): Promise<Project> {
    const result = await db.insert(projects).values(project).returning();
    return result[0];
  }

  async updateProject(id: string, project: Partial<InsertProject>): Promise<Project> {
    const result = await db.update(projects).set(project).where(eq(projects.id, id)).returning();
    if (!result[0]) {
      throw new Error(`Project with id ${id} not found`);
    }
    return result[0];
  }

  async deleteProject(id: string): Promise<void> {
    await db.delete(projects).where(eq(projects.id, id));
  }

  // Project Images methods
  async getProjectImages(projectId: string): Promise<ProjectImage[]> {
    return await db.select().from(projectImages)
      .where(eq(projectImages.projectId, projectId))
      .orderBy(asc(projectImages.orderIndex));
  }

  async createProjectImage(image: InsertProjectImage): Promise<ProjectImage> {
    const result = await db.insert(projectImages).values(image).returning();
    return result[0];
  }

  async deleteProjectImage(id: string): Promise<void> {
    await db.delete(projectImages).where(eq(projectImages.id, id));
  }

  // Education methods
  async getEducation(): Promise<Education[]> {
    return await db.select().from(education).orderBy(asc(education.orderIndex));
  }

  async createEducation(edu: InsertEducation): Promise<Education> {
    const result = await db.insert(education).values(edu).returning();
    return result[0];
  }

  async updateEducation(id: string, edu: Partial<InsertEducation>): Promise<Education> {
    const result = await db.update(education).set(edu).where(eq(education.id, id)).returning();
    if (!result[0]) {
      throw new Error(`Education with id ${id} not found`);
    }
    return result[0];
  }

  async deleteEducation(id: string): Promise<void> {
    await db.delete(education).where(eq(education.id, id));
  }

  // Experience methods
  async getExperience(): Promise<Experience[]> {
    return await db.select().from(experience).orderBy(asc(experience.orderIndex));
  }

  async createExperience(exp: InsertExperience): Promise<Experience> {
    const result = await db.insert(experience).values(exp).returning();
    return result[0];
  }

  async updateExperience(id: string, exp: Partial<InsertExperience>): Promise<Experience> {
    const result = await db.update(experience).set(exp).where(eq(experience.id, id)).returning();
    if (!result[0]) {
      throw new Error(`Experience with id ${id} not found`);
    }
    return result[0];
  }

  async deleteExperience(id: string): Promise<void> {
    await db.delete(experience).where(eq(experience.id, id));
  }
}

export const storage = new DatabaseStorage();
