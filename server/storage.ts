import pg from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { eq } from "drizzle-orm";

const { Pool } = pg;
import type { User, InsertUser, Garment, InsertGarment, Outfit, InsertOutfit } from "@shared/schema";
import { users, garments, outfits } from "@shared/schema";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByGoogleId(googleId: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  findOrCreateUser(profile: { googleId: string; email?: string; name?: string; avatar?: string }): Promise<User>;
  
  createGarment(garment: InsertGarment): Promise<Garment>;
  getGarment(id: string): Promise<Garment | undefined>;
  getGarmentsByUserId(userId: string): Promise<Garment[]>;
  updateGarment(id: string, garment: Partial<InsertGarment>): Promise<Garment | undefined>;
  deleteGarment(id: string): Promise<boolean>;
  toggleGarmentFavorite(id: string): Promise<Garment | undefined>;
  
  createOutfit(outfit: InsertOutfit): Promise<Outfit>;
  getOutfit(id: string): Promise<Outfit | undefined>;
  getOutfitsByUserId(userId: string): Promise<Outfit[]>;
  deleteOutfit(id: string): Promise<boolean>;
  toggleOutfitFavorite(id: string): Promise<Outfit | undefined>;
}

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is not set. Ensure .env or environment provides DATABASE_URL");
}

const pool = new Pool({ connectionString });
const db = drizzle(pool);

export class DrizzleStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const rows = await db.select().from(users).where(eq(users.id, id));
    return rows[0] as User | undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const rows = await db.select().from(users).where(eq(users.username, username));
    return rows[0] as User | undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    if (!insertUser.username) {
      throw new Error("Username is required");
    }

    // Only include fields that are in the schema
    const userValues = {
      username: insertUser.username,
      password: insertUser.password,
      email: insertUser.email,
      displayName: insertUser.displayName,
      avatar: insertUser.avatar,
      google_id: insertUser.google_id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const [created] = await db.insert(users).values(userValues).returning();
    return created as User;
  }

  async getUserByGoogleId(googleId: string): Promise<User | undefined> {
    const rows = await db.select().from(users).where(eq(users.google_id, googleId));
    return rows[0] as User | undefined;
  }

  async findOrCreateUser(profile: { googleId: string; email?: string; name?: string; avatar?: string }): Promise<User> {
    const existingUser = await this.getUserByGoogleId(profile.googleId);
    if (existingUser) {
      return existingUser;
    }

    // Create new user
    return await this.createUser({
      username: profile.email?.split('@')[0] || `user-${profile.googleId}`, // Create username from email or ID
      displayName: profile.name || 'Anonymous',
      email: profile.email,
      google_id: profile.googleId,
      avatar: profile.avatar
    });
  }

  async updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined> {
    const [updated] = await db.update(users)
      .set({
        ...updates,
        updatedAt: new Date()
      })
      .where(eq(users.id, id))
      .returning();
    return updated as User | undefined;
  }

  async createGarment(insertGarment: InsertGarment): Promise<Garment> {
    const [created] = await db.insert(garments).values(insertGarment).returning();
    return created as Garment;
  }

  async getGarment(id: string): Promise<Garment | undefined> {
    const rows = await db.select().from(garments).where(eq(garments.id, id));
    return rows[0] as Garment | undefined;
  }

  async getGarmentsByUserId(userId: string): Promise<Garment[]> {
    const rows = await db.select().from(garments).where(eq(garments.userId, userId));
    // sort in-memory by createdAt desc to match previous behavior
    return rows.sort((a, b) => {
      const bDate = b.createdAt instanceof Date ? b.createdAt : new Date(b.createdAt);
      const aDate = a.createdAt instanceof Date ? a.createdAt : new Date(a.createdAt);
      return bDate.getTime() - aDate.getTime();
    });
  }

  async updateGarment(id: string, updates: Partial<Omit<InsertGarment, 'userId'>>): Promise<Garment | undefined> {
    // Ensure we're not updating the userId
    const safeUpdates = { ...updates };
    delete (safeUpdates as any).userId;
    
    const [updated] = await db.update(garments).set(safeUpdates).where(eq(garments.id, id)).returning();
    return updated as Garment | undefined;
  }

  async deleteGarment(id: string): Promise<boolean> {
    const res = await db.delete(garments).where(eq(garments.id, id));
    return Boolean(res.rowCount && res.rowCount > 0);
  }

  async toggleGarmentFavorite(id: string): Promise<Garment | undefined> {
    const g = await this.getGarment(id);
    if (!g) return undefined;
    const newVal = g.favorite ? 0 : 1;
    const [updated] = await db.update(garments).set({ favorite: newVal }).where(eq(garments.id, id)).returning();
    return updated as Garment | undefined;
  }

  async createOutfit(insertOutfit: InsertOutfit): Promise<Outfit> {
    const [created] = await db.insert(outfits).values(insertOutfit).returning();
    return created as Outfit;
  }

  async getOutfit(id: string): Promise<Outfit | undefined> {
    const rows = await db.select().from(outfits).where(eq(outfits.id, id));
    return rows[0] as Outfit | undefined;
  }

  async getOutfitsByUserId(userId: string): Promise<Outfit[]> {
    const rows = await db.select().from(outfits).where(eq(outfits.userId, userId));
    return rows.sort((a, b) => {
      const bDate = b.createdAt instanceof Date ? b.createdAt : new Date(b.createdAt);
      const aDate = a.createdAt instanceof Date ? a.createdAt : new Date(a.createdAt);
      return bDate.getTime() - aDate.getTime();
    });
  }

  async deleteOutfit(id: string): Promise<boolean> {
    const res = await db.delete(outfits).where(eq(outfits.id, id));
    return Boolean(res.rowCount && res.rowCount > 0);
  }

  async toggleOutfitFavorite(id: string): Promise<Outfit | undefined> {
    const o = await this.getOutfit(id);
    if (!o) return undefined;
    const newVal = o.favorite ? 0 : 1;
    const [updated] = await db.update(outfits).set({ favorite: newVal }).where(eq(outfits.id, id)).returning();
    return updated as Outfit | undefined;
  }
}

export const storage = new DrizzleStorage();
