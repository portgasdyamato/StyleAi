import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password"),  // Made optional for OAuth users
  email: text("email"),
  displayName: text("display_name"),
  avatar: text("avatar_url"),
  google_id: text("google_id").unique(),  // Added for Google OAuth
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(users)
  .pick({
    username: true,
    password: true,
    email: true,
    displayName: true,
    avatar: true,
    google_id: true,
  })
  .partial({
    password: true,  // Password is optional for OAuth users
    email: true,
    displayName: true,
    avatar: true,
    google_id: true,  // Changed from googleId to match the schema
  });

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const garments = pgTable("garments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  imageUrl: text("image_url").notNull(),
  type: text("type").notNull(),
  color: text("color").notNull(),
  pattern: text("pattern").notNull(),
  formality: text("formality").notNull(),
  season: text("season"),
  brand: text("brand"),
  notes: text("notes"),
  lastWornDate: timestamp("last_worn_date"),
  favorite: integer("favorite").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertGarmentSchema = createInsertSchema(garments).omit({
  id: true,
  createdAt: true,
});

export type InsertGarment = z.infer<typeof insertGarmentSchema>;
export type Garment = typeof garments.$inferSelect;

export const outfits = pgTable("outfits", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  title: text("title").notNull(),
  occasion: text("occasion").notNull(),
  reasoning: text("reasoning").notNull(),
  garmentIds: text("garment_ids").array().notNull(),
  favorite: integer("favorite").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertOutfitSchema = createInsertSchema(outfits).omit({
  id: true,
  createdAt: true,
});

export type InsertOutfit = z.infer<typeof insertOutfitSchema>;
export type Outfit = typeof outfits.$inferSelect;

export interface OutfitSuggestion extends Omit<InsertOutfit, 'userId'> {
  confidence?: number;
  styleMatch?: number;
  weatherAppropriate?: boolean;
}
