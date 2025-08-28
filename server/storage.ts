import {
  users,
  urls,
  visits,
  type User,
  type UpsertUser,
  type InsertUrl,
  type Url,
  type InsertVisit,
  type Visit,
  type UrlWithStats,
  type DashboardStats,
  type AnalyticsData,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, sql, and, gte, count } from "drizzle-orm";
import { nanoid } from "nanoid";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // URL operations
  createUrl(data: InsertUrl): Promise<Url>;
  getUserUrls(userId: string, limit?: number, offset?: number): Promise<UrlWithStats[]>;
  getUrl(id: string): Promise<Url | undefined>;
  getUrlByShortCode(shortCode: string): Promise<Url | undefined>;
  updateUrl(id: string, data: Partial<Url>): Promise<Url>;
  deleteUrl(id: string): Promise<void>;
  checkCustomAlias(alias: string): Promise<boolean>;
  
  // Visit operations
  recordVisit(data: InsertVisit): Promise<Visit>;
  getUrlVisits(urlId: string, limit?: number): Promise<Visit[]>;
  
  // Analytics operations
  getDashboardStats(userId: string): Promise<DashboardStats>;
  getUrlAnalytics(urlId: string, days?: number): Promise<AnalyticsData>;
  
  // API key operations
  generateApiKey(userId: string): Promise<string>;
  getUserByApiKey(apiKey: string): Promise<User | undefined>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async createUrl(data: InsertUrl): Promise<Url> {
    const shortCode = data.customAlias || nanoid(8);
    
    const [url] = await db
      .insert(urls)
      .values({
        ...data,
        shortCode,
        customAlias: data.customAlias || null,
      })
      .returning();
    
    return url;
  }

  async getUserUrls(userId: string, limit = 50, offset = 0): Promise<UrlWithStats[]> {
    const result = await db
      .select({
        id: urls.id,
        userId: urls.userId,
        originalUrl: urls.originalUrl,
        shortCode: urls.shortCode,
        customAlias: urls.customAlias,
        title: urls.title,
        description: urls.description,
        password: urls.password,
        expiresAt: urls.expiresAt,
        tags: urls.tags,
        isActive: urls.isActive,
        qrCode: urls.qrCode,
        createdAt: urls.createdAt,
        updatedAt: urls.updatedAt,
        totalClicks: sql<number>`COALESCE(${count(visits.id)}, 0)`,
        clicksToday: sql<number>`COALESCE(COUNT(CASE WHEN ${visits.visitedAt} >= CURRENT_DATE THEN 1 END), 0)`,
      })
      .from(urls)
      .leftJoin(visits, eq(urls.id, visits.urlId))
      .where(eq(urls.userId, userId))
      .groupBy(urls.id)
      .orderBy(desc(urls.createdAt))
      .limit(limit)
      .offset(offset);

    return result.map(row => ({
      ...row,
      isExpired: row.expiresAt ? new Date() > row.expiresAt : false,
    }));
  }

  async getUrl(id: string): Promise<Url | undefined> {
    const [url] = await db.select().from(urls).where(eq(urls.id, id));
    return url;
  }

  async getUrlByShortCode(shortCode: string): Promise<Url | undefined> {
    const [url] = await db
      .select()
      .from(urls)
      .where(
        and(
          eq(urls.shortCode, shortCode),
          eq(urls.isActive, true)
        )
      );
    return url;
  }

  async updateUrl(id: string, data: Partial<Url>): Promise<Url> {
    const [url] = await db
      .update(urls)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(urls.id, id))
      .returning();
    return url;
  }

  async deleteUrl(id: string): Promise<void> {
    await db.delete(urls).where(eq(urls.id, id));
  }

  async checkCustomAlias(alias: string): Promise<boolean> {
    const [existing] = await db
      .select({ id: urls.id })
      .from(urls)
      .where(eq(urls.shortCode, alias));
    return !!existing;
  }

  async recordVisit(data: InsertVisit): Promise<Visit> {
    const [visit] = await db.insert(visits).values(data).returning();
    return visit;
  }

  async getUrlVisits(urlId: string, limit = 100): Promise<Visit[]> {
    return await db
      .select()
      .from(visits)
      .where(eq(visits.urlId, urlId))
      .orderBy(desc(visits.visitedAt))
      .limit(limit);
  }

  async getDashboardStats(userId: string): Promise<DashboardStats> {
    const [stats] = await db
      .select({
        totalLinks: sql<number>`COUNT(DISTINCT ${urls.id})`,
        totalClicks: sql<number>`COUNT(${visits.id})`,
        activeLinks: sql<number>`COUNT(DISTINCT CASE WHEN ${urls.isActive} = true AND (${urls.expiresAt} IS NULL OR ${urls.expiresAt} > NOW()) THEN ${urls.id} END)`,
      })
      .from(urls)
      .leftJoin(visits, eq(urls.id, visits.urlId))
      .where(eq(urls.userId, userId));

    return {
      ...stats,
      avgCtr: stats.totalClicks > 0 ? (stats.totalClicks / stats.totalLinks) : 0,
    };
  }

  async getUrlAnalytics(urlId: string, days = 7): Promise<AnalyticsData> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const [clicksByDay, topCountries, topDevices, topReferrers] = await Promise.all([
      db
        .select({
          date: sql<string>`DATE(${visits.visitedAt})`,
          clicks: sql<number>`COUNT(*)`,
        })
        .from(visits)
        .where(
          and(
            eq(visits.urlId, urlId),
            gte(visits.visitedAt, startDate)
          )
        )
        .groupBy(sql`DATE(${visits.visitedAt})`)
        .orderBy(sql`DATE(${visits.visitedAt})`),

      db
        .select({
          country: visits.country,
          clicks: sql<number>`COUNT(*)`,
        })
        .from(visits)
        .where(eq(visits.urlId, urlId))
        .groupBy(visits.country)
        .orderBy(desc(sql`COUNT(*)`))
        .limit(10),

      db
        .select({
          device: visits.device,
          clicks: sql<number>`COUNT(*)`,
        })
        .from(visits)
        .where(eq(visits.urlId, urlId))
        .groupBy(visits.device)
        .orderBy(desc(sql`COUNT(*)`))
        .limit(10),

      db
        .select({
          referrer: visits.referrer,
          clicks: sql<number>`COUNT(*)`,
        })
        .from(visits)
        .where(eq(visits.urlId, urlId))
        .groupBy(visits.referrer)
        .orderBy(desc(sql`COUNT(*)`))
        .limit(10),
    ]);

    return {
      clicksByDay: clicksByDay.map(row => ({ 
        date: row.date, 
        clicks: row.clicks 
      })),
      topCountries: topCountries.map(row => ({ 
        country: row.country || 'Unknown', 
        clicks: row.clicks 
      })),
      topDevices: topDevices.map(row => ({ 
        device: row.device || 'Unknown', 
        clicks: row.clicks 
      })),
      topReferrers: topReferrers.map(row => ({ 
        referrer: row.referrer || 'Direct', 
        clicks: row.clicks 
      })),
    };
  }

  async generateApiKey(userId: string): Promise<string> {
    const apiKey = `ls_${nanoid(32)}`;
    await db
      .update(users)
      .set({ apiKey, updatedAt: new Date() })
      .where(eq(users.id, userId));
    return apiKey;
  }

  async getUserByApiKey(apiKey: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.apiKey, apiKey));
    return user;
  }
}

export const storage = new DatabaseStorage();
