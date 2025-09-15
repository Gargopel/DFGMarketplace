import {
  users,
  sellerProfiles,
  products,
  orders,
  deliveries,
  tickets,
  ticketMessages,
  reviews,
  transactions,
  type User,
  type UpsertUser,
  type SellerProfile,
  type InsertSellerProfile,
  type Product,
  type InsertProduct,
  type Order,
  type InsertOrder,
  type Ticket,
  type InsertTicket,
  type TicketMessage,
  type InsertTicketMessage,
  type Review,
  type InsertReview,
  type Transaction,
  type InsertTransaction,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, or, like, sql, count } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserStripeInfo(userId: string, stripeData: { customerId?: string; subscriptionId?: string }): Promise<User>;
  
  // Seller profile operations
  getSellerProfile(userId: string): Promise<SellerProfile | undefined>;
  createSellerProfile(profile: InsertSellerProfile): Promise<SellerProfile>;
  updateSellerProfile(userId: string, updates: Partial<InsertSellerProfile>): Promise<SellerProfile>;
  
  // Product operations
  getProducts(filters?: {
    category?: string;
    game?: string;
    sellerId?: string;
    search?: string;
    priceMin?: number;
    priceMax?: number;
    deliveryType?: string;
    featured?: boolean;
    active?: boolean;
  }): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, updates: Partial<InsertProduct>): Promise<Product>;
  deleteProduct(id: string): Promise<void>;
  incrementProductViews(id: string): Promise<void>;
  
  // Order operations
  getOrders(filters?: {
    buyerId?: string;
    sellerId?: string;
    status?: string;
  }): Promise<Order[]>;
  getOrder(id: string): Promise<Order | undefined>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrder(id: string, updates: Partial<InsertOrder>): Promise<Order>;
  
  // Ticket operations
  getTickets(filters?: {
    userId?: string;
    status?: string;
    assignedTo?: string;
  }): Promise<Ticket[]>;
  getTicket(id: string): Promise<Ticket | undefined>;
  createTicket(ticket: InsertTicket): Promise<Ticket>;
  updateTicket(id: string, updates: Partial<InsertTicket>): Promise<Ticket>;
  getTicketMessages(ticketId: string): Promise<TicketMessage[]>;
  createTicketMessage(message: InsertTicketMessage): Promise<TicketMessage>;
  
  // Review operations
  getReviews(sellerId?: string): Promise<Review[]>;
  createReview(review: InsertReview): Promise<Review>;
  
  // Transaction operations
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  updateTransaction(id: string, updates: Partial<InsertTransaction>): Promise<Transaction>;
  
  // Analytics
  getDashboardStats(userId: string, role: string): Promise<any>;
}

export class DatabaseStorage implements IStorage {
  // User operations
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

  async updateUserStripeInfo(userId: string, stripeData: { customerId?: string; subscriptionId?: string }): Promise<User> {
    const [user] = await db
      .update(users)
      .set({
        stripeCustomerId: stripeData.customerId,
        stripeSubscriptionId: stripeData.subscriptionId,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  // Seller profile operations
  async getSellerProfile(userId: string): Promise<SellerProfile | undefined> {
    const [profile] = await db
      .select()
      .from(sellerProfiles)
      .where(eq(sellerProfiles.userId, userId));
    return profile;
  }

  async createSellerProfile(profile: InsertSellerProfile): Promise<SellerProfile> {
    const [newProfile] = await db
      .insert(sellerProfiles)
      .values(profile)
      .returning();
    return newProfile;
  }

  async updateSellerProfile(userId: string, updates: Partial<InsertSellerProfile>): Promise<SellerProfile> {
    const [profile] = await db
      .update(sellerProfiles)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(sellerProfiles.userId, userId))
      .returning();
    return profile;
  }

  // Product operations
  async getProducts(filters?: {
    category?: string;
    game?: string;
    sellerId?: string;
    search?: string;
    priceMin?: number;
    priceMax?: number;
    deliveryType?: string;
    featured?: boolean;
    active?: boolean;
  }): Promise<Product[]> {
    let query = db.select().from(products);
    
    const conditions = [];
    
    if (filters?.active !== undefined) {
      conditions.push(eq(products.active, filters.active));
    } else {
      conditions.push(eq(products.active, true));
    }
    
    if (filters?.category) {
      conditions.push(eq(products.category, filters.category as any));
    }
    
    if (filters?.game) {
      conditions.push(eq(products.game, filters.game));
    }
    
    if (filters?.sellerId) {
      conditions.push(eq(products.sellerId, filters.sellerId));
    }
    
    if (filters?.search) {
      conditions.push(
        or(
          like(products.title, `%${filters.search}%`),
          like(products.description, `%${filters.search}%`)
        )
      );
    }
    
    if (filters?.priceMin) {
      conditions.push(sql`${products.price} >= ${filters.priceMin}`);
    }
    
    if (filters?.priceMax) {
      conditions.push(sql`${products.price} <= ${filters.priceMax}`);
    }
    
    if (filters?.deliveryType) {
      conditions.push(eq(products.deliveryType, filters.deliveryType as any));
    }
    
    if (filters?.featured) {
      conditions.push(eq(products.featured, filters.featured));
    }
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    return await query.orderBy(desc(products.createdAt));
  }

  async getProduct(id: string): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product;
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const [newProduct] = await db
      .insert(products)
      .values(product)
      .returning();
    return newProduct;
  }

  async updateProduct(id: string, updates: Partial<InsertProduct>): Promise<Product> {
    const [product] = await db
      .update(products)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(products.id, id))
      .returning();
    return product;
  }

  async deleteProduct(id: string): Promise<void> {
    await db.delete(products).where(eq(products.id, id));
  }

  async incrementProductViews(id: string): Promise<void> {
    await db
      .update(products)
      .set({ views: sql`${products.views} + 1` })
      .where(eq(products.id, id));
  }

  // Order operations
  async getOrders(filters?: {
    buyerId?: string;
    sellerId?: string;
    status?: string;
  }): Promise<Order[]> {
    let query = db.select().from(orders);
    
    const conditions = [];
    
    if (filters?.buyerId) {
      conditions.push(eq(orders.buyerId, filters.buyerId));
    }
    
    if (filters?.sellerId) {
      conditions.push(eq(orders.sellerId, filters.sellerId));
    }
    
    if (filters?.status) {
      conditions.push(eq(orders.status, filters.status as any));
    }
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    return await query.orderBy(desc(orders.createdAt));
  }

  async getOrder(id: string): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order;
  }

  async createOrder(order: InsertOrder): Promise<Order> {
    const [newOrder] = await db
      .insert(orders)
      .values(order)
      .returning();
    return newOrder;
  }

  async updateOrder(id: string, updates: Partial<InsertOrder>): Promise<Order> {
    const [order] = await db
      .update(orders)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(orders.id, id))
      .returning();
    return order;
  }

  // Ticket operations
  async getTickets(filters?: {
    userId?: string;
    status?: string;
    assignedTo?: string;
  }): Promise<Ticket[]> {
    let query = db.select().from(tickets);
    
    const conditions = [];
    
    if (filters?.userId) {
      conditions.push(eq(tickets.userId, filters.userId));
    }
    
    if (filters?.status) {
      conditions.push(eq(tickets.status, filters.status as any));
    }
    
    if (filters?.assignedTo) {
      conditions.push(eq(tickets.assignedTo, filters.assignedTo));
    }
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    return await query.orderBy(desc(tickets.createdAt));
  }

  async getTicket(id: string): Promise<Ticket | undefined> {
    const [ticket] = await db.select().from(tickets).where(eq(tickets.id, id));
    return ticket;
  }

  async createTicket(ticket: InsertTicket): Promise<Ticket> {
    const [newTicket] = await db
      .insert(tickets)
      .values(ticket)
      .returning();
    return newTicket;
  }

  async updateTicket(id: string, updates: Partial<InsertTicket>): Promise<Ticket> {
    const [ticket] = await db
      .update(tickets)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(tickets.id, id))
      .returning();
    return ticket;
  }

  async getTicketMessages(ticketId: string): Promise<TicketMessage[]> {
    return db
      .select()
      .from(ticketMessages)
      .where(eq(ticketMessages.ticketId, ticketId))
      .orderBy(ticketMessages.createdAt);
  }

  async createTicketMessage(message: InsertTicketMessage): Promise<TicketMessage> {
    const [newMessage] = await db
      .insert(ticketMessages)
      .values(message)
      .returning();
    return newMessage;
  }

  // Review operations
  async getReviews(sellerId?: string): Promise<Review[]> {
    let query = db.select().from(reviews);
    
    if (sellerId) {
      query = query.where(eq(reviews.sellerId, sellerId));
    }
    
    return await query.orderBy(desc(reviews.createdAt));
  }

  async createReview(review: InsertReview): Promise<Review> {
    const [newReview] = await db
      .insert(reviews)
      .values(review)
      .returning();
    return newReview;
  }

  // Transaction operations
  async createTransaction(transaction: InsertTransaction): Promise<Transaction> {
    const [newTransaction] = await db
      .insert(transactions)
      .values(transaction)
      .returning();
    return newTransaction;
  }

  async updateTransaction(id: string, updates: Partial<InsertTransaction>): Promise<Transaction> {
    const [transaction] = await db
      .update(transactions)
      .set(updates)
      .where(eq(transactions.id, id))
      .returning();
    return transaction;
  }

  // Analytics
  async getDashboardStats(userId: string, role: string): Promise<any> {
    if (role === 'admin') {
      const [totalUsers] = await db
        .select({ count: count() })
        .from(users);
      
      const [totalProducts] = await db
        .select({ count: count() })
        .from(products);
      
      const [totalOrders] = await db
        .select({ count: count() })
        .from(orders);
      
      const [openTickets] = await db
        .select({ count: count() })
        .from(tickets)
        .where(eq(tickets.status, 'open'));
      
      return {
        totalUsers: totalUsers.count,
        totalProducts: totalProducts.count,
        totalOrders: totalOrders.count,
        openTickets: openTickets.count,
      };
    }
    
    if (role === 'seller' || role === 'both') {
      const [totalProducts] = await db
        .select({ count: count() })
        .from(products)
        .where(eq(products.sellerId, userId));
      
      const [totalSales] = await db
        .select({ count: count() })
        .from(orders)
        .where(and(
          eq(orders.sellerId, userId),
          eq(orders.status, 'completed')
        ));
      
      const [pendingOrders] = await db
        .select({ count: count() })
        .from(orders)
        .where(and(
          eq(orders.sellerId, userId),
          eq(orders.status, 'paid')
        ));
      
      return {
        totalProducts: totalProducts.count,
        totalSales: totalSales.count,
        pendingOrders: pendingOrders.count,
      };
    }
    
    // Buyer stats
    const [totalPurchases] = await db
      .select({ count: count() })
      .from(orders)
      .where(eq(orders.buyerId, userId));
    
    const [activeOrders] = await db
      .select({ count: count() })
      .from(orders)
      .where(and(
        eq(orders.buyerId, userId),
        or(
          eq(orders.status, 'pending'),
          eq(orders.status, 'paid'),
          eq(orders.status, 'delivered')
        )
      ));
    
    return {
      totalPurchases: totalPurchases.count,
      activeOrders: activeOrders.count,
    };
  }
}

export const storage = new DatabaseStorage();
