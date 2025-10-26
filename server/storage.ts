import { type User, type InsertUser, type Garment, type InsertGarment, type Outfit, type InsertOutfit } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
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

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private garments: Map<string, Garment>;
  private outfits: Map<string, Outfit>;

  constructor() {
    this.users = new Map();
    this.garments = new Map();
    this.outfits = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async createGarment(insertGarment: InsertGarment): Promise<Garment> {
    const id = randomUUID();
    const garment: Garment = {
      ...insertGarment,
      id,
      season: insertGarment.season ?? null,
      brand: insertGarment.brand ?? null,
      notes: insertGarment.notes ?? null,
      lastWornDate: insertGarment.lastWornDate ?? null,
      favorite: 0,
      createdAt: new Date(),
    };
    this.garments.set(id, garment);
    return garment;
  }

  async getGarment(id: string): Promise<Garment | undefined> {
    return this.garments.get(id);
  }

  async getGarmentsByUserId(userId: string): Promise<Garment[]> {
    return Array.from(this.garments.values())
      .filter((garment) => garment.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async updateGarment(id: string, updates: Partial<InsertGarment>): Promise<Garment | undefined> {
    const garment = this.garments.get(id);
    if (!garment) return undefined;
    
    const updated = { ...garment, ...updates };
    this.garments.set(id, updated);
    return updated;
  }

  async deleteGarment(id: string): Promise<boolean> {
    return this.garments.delete(id);
  }

  async toggleGarmentFavorite(id: string): Promise<Garment | undefined> {
    const garment = this.garments.get(id);
    if (!garment) return undefined;
    
    const updated = { ...garment, favorite: garment.favorite ? 0 : 1 };
    this.garments.set(id, updated);
    return updated;
  }

  async createOutfit(insertOutfit: InsertOutfit): Promise<Outfit> {
    const id = randomUUID();
    const outfit: Outfit = {
      ...insertOutfit,
      id,
      favorite: 0,
      createdAt: new Date(),
    };
    this.outfits.set(id, outfit);
    return outfit;
  }

  async getOutfit(id: string): Promise<Outfit | undefined> {
    return this.outfits.get(id);
  }

  async getOutfitsByUserId(userId: string): Promise<Outfit[]> {
    return Array.from(this.outfits.values())
      .filter((outfit) => outfit.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async deleteOutfit(id: string): Promise<boolean> {
    return this.outfits.delete(id);
  }

  async toggleOutfitFavorite(id: string): Promise<Outfit | undefined> {
    const outfit = this.outfits.get(id);
    if (!outfit) return undefined;
    
    const updated = { ...outfit, favorite: outfit.favorite ? 0 : 1 };
    this.outfits.set(id, updated);
    return updated;
  }
}

export const storage = new MemStorage();
