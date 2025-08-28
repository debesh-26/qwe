import { sql } from "drizzle-orm";
import { relations } from "drizzle-orm";
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (required for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table (required for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  plan: varchar("plan").default("free").notNull(), // free, pro, team
  urlLimit: integer("url_limit").default(10).notNull(),
  apiKey: varchar("api_key"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// URLs table
export const urls = pgTable("urls", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  originalUrl: text("original_url").notNull(),
  shortCode: varchar("short_code", { length: 10 }).notNull().unique(),
  customAlias: varchar("custom_alias", { length: 50 }),
  title: text("title"),
  description: text("description"),
  password: varchar("password"),
  expiresAt: timestamp("expires_at"),
  tags: text("tags").array(),
  isActive: boolean("is_active").default(true).notNull(),
  qrCode: text("qr_code"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Visits table for analytics
export const visits = pgTable("visits", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  urlId: varchar("url_id").notNull().references(() => urls.id, { onDelete: "cascade" }),
  ip: varchar("ip"),
  country: varchar("country"),
  city: varchar("city"),
  device: varchar("device"),
  browser: varchar("browser"),
  os: varchar("os"),
  referrer: text("referrer"),
  userAgent: text("user_agent"),
  visitedAt: timestamp("visited_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  urls: many(urls),
}));

export const urlsRelations = relations(urls, ({ one, many }) => ({
  user: one(users, { fields: [urls.userId], references: [users.id] }),
  visits: many(visits),
}));

export const visitsRelations = relations(visits, ({ one }) => ({
  url: one(urls, { fields: [visits.urlId], references: [urls.id] }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  email: true,
  firstName: true,
  lastName: true,
  profileImageUrl: true,
});

export const insertUrlSchema = createInsertSchema(urls).pick({
  originalUrl: true,
  customAlias: true,
  title: true,
  description: true,
  password: true,
  expiresAt: true,
  tags: true,
});

export const insertVisitSchema = createInsertSchema(visits).omit({
  id: true,
  visitedAt: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type InsertUrl = z.infer<typeof insertUrlSchema> & { userId: string };
export type Url = typeof urls.$inferSelect;
export type InsertVisit = z.infer<typeof insertVisitSchema>;
export type Visit = typeof visits.$inferSelect;

// Analytics types
export type UrlWithStats = Url & {
  totalClicks: number;
  clicksToday: number;
  isExpired: boolean;
};

export type DashboardStats = {
  totalLinks: number;
  totalClicks: number;
  activeLinks: number;
  avgCtr: number;
};

export type AnalyticsData = {
  clicksByDay: Array<{ date: string; clicks: number }>;
  topCountries: Array<{ country: string; clicks: number }>;
  topDevices: Array<{ device: string; clicks: number }>;
  topReferrers: Array<{ referrer: string; clicks: number }>;
};
