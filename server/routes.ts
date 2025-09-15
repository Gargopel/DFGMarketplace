import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import Stripe from "stripe";
import { sendEmail } from "./emailService";
import { z } from "zod";
import {
  insertProductSchema,
  insertTicketSchema,
  insertTicketMessageSchema,
  insertReviewSchema,
} from "@shared/schema";

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Missing required Stripe secret: STRIPE_SECRET_KEY');
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2024-06-20",
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Product routes
  app.get('/api/products', async (req, res) => {
    try {
      const {
        category,
        game,
        search,
        priceMin,
        priceMax,
        deliveryType,
        featured,
        sellerId,
      } = req.query;

      const filters: any = {};
      if (category) filters.category = category as string;
      if (game) filters.game = game as string;
      if (search) filters.search = search as string;
      if (priceMin) filters.priceMin = parseFloat(priceMin as string);
      if (priceMax) filters.priceMax = parseFloat(priceMax as string);
      if (deliveryType) filters.deliveryType = deliveryType as string;
      if (featured === 'true') filters.featured = true;
      if (sellerId) filters.sellerId = sellerId as string;

      const products = await storage.getProducts(filters);
      res.json(products);
    } catch (error) {
      console.error("Error fetching products:", error);
      res.status(500).json({ message: "Failed to fetch products" });
    }
  });

  app.get('/api/products/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const product = await storage.getProduct(id);
      
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }

      // Increment view count
      await storage.incrementProductViews(id);
      
      res.json(product);
    } catch (error) {
      console.error("Error fetching product:", error);
      res.status(500).json({ message: "Failed to fetch product" });
    }
  });

  app.post('/api/products', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || (user.role !== 'seller' && user.role !== 'both')) {
        return res.status(403).json({ message: "Only sellers can create products" });
      }

      const productData = insertProductSchema.parse({
        ...req.body,
        sellerId: userId,
      });

      const product = await storage.createProduct(productData);
      res.json(product);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid product data", errors: error.errors });
      }
      console.error("Error creating product:", error);
      res.status(500).json({ message: "Failed to create product" });
    }
  });

  app.put('/api/products/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      
      const product = await storage.getProduct(id);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      
      if (product.sellerId !== userId) {
        return res.status(403).json({ message: "Not authorized to edit this product" });
      }

      const updates = insertProductSchema.partial().parse(req.body);
      const updatedProduct = await storage.updateProduct(id, updates);
      
      res.json(updatedProduct);
    } catch (error) {
      console.error("Error updating product:", error);
      res.status(500).json({ message: "Failed to update product" });
    }
  });

  app.delete('/api/products/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      const product = await storage.getProduct(id);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      
      // Allow seller or admin to delete
      if (product.sellerId !== userId && user?.role !== 'admin') {
        return res.status(403).json({ message: "Not authorized to delete this product" });
      }

      await storage.deleteProduct(id);
      res.json({ message: "Product deleted successfully" });
    } catch (error) {
      console.error("Error deleting product:", error);
      res.status(500).json({ message: "Failed to delete product" });
    }
  });

  // Order routes
  app.get('/api/orders', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { status, type } = req.query;

      const filters: any = {};
      if (status) filters.status = status as string;
      
      // Filter by buyer or seller based on type parameter
      if (type === 'purchases') {
        filters.buyerId = userId;
      } else if (type === 'sales') {
        filters.sellerId = userId;
      } else {
        // Return both purchases and sales for the user
        const purchases = await storage.getOrders({ buyerId: userId, ...filters });
        const sales = await storage.getOrders({ sellerId: userId, ...filters });
        return res.json({ purchases, sales });
      }

      const orders = await storage.getOrders(filters);
      res.json(orders);
    } catch (error) {
      console.error("Error fetching orders:", error);
      res.status(500).json({ message: "Failed to fetch orders" });
    }
  });

  app.get('/api/orders/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      
      const order = await storage.getOrder(id);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      
      // Check if user is buyer, seller, or admin
      const user = await storage.getUser(userId);
      if (order.buyerId !== userId && order.sellerId !== userId && user?.role !== 'admin') {
        return res.status(403).json({ message: "Not authorized to view this order" });
      }
      
      res.json(order);
    } catch (error) {
      console.error("Error fetching order:", error);
      res.status(500).json({ message: "Failed to fetch order" });
    }
  });

  // Payment routes
  app.post("/api/create-payment-intent", isAuthenticated, async (req: any, res) => {
    try {
      const { productId } = req.body;
      const userId = req.user.claims.sub;
      
      const product = await storage.getProduct(productId);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      
      if (!product.active || (product.stock !== null && product.stock <= 0)) {
        return res.status(400).json({ message: "Product not available" });
      }

      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(parseFloat(product.price) * 100), // Convert to cents
        currency: "usd",
        metadata: {
          productId,
          buyerId: userId,
          sellerId: product.sellerId,
        },
      });

      // Create order in pending state
      const order = await storage.createOrder({
        buyerId: userId,
        sellerId: product.sellerId,
        productId,
        price: product.price,
        status: 'pending',
        stripePaymentIntentId: paymentIntent.id,
      });

      res.json({ 
        clientSecret: paymentIntent.client_secret,
        orderId: order.id,
      });
    } catch (error: any) {
      console.error("Error creating payment intent:", error);
      res.status(500).json({ message: "Error creating payment intent: " + error.message });
    }
  });

  // Stripe webhook to handle payment completion
  app.post('/api/webhooks/stripe', async (req, res) => {
    try {
      const event = req.body;

      if (event.type === 'payment_intent.succeeded') {
        const paymentIntent = event.data.object;
        const { productId, buyerId, sellerId } = paymentIntent.metadata;

        // Find the order and update status
        const orders = await storage.getOrders({ buyerId });
        const order = orders.find(o => o.stripePaymentIntentId === paymentIntent.id);
        
        if (order) {
          await storage.updateOrder(order.id, { 
            status: 'paid',
            escrowReleaseAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
          });

          // Create transaction record
          await storage.createTransaction({
            orderId: order.id,
            amount: order.price,
            method: 'stripe',
            status: 'completed',
            providerTxId: paymentIntent.id,
          });

          // Trigger delivery for automatic products
          const product = await storage.getProduct(productId);
          if (product?.deliveryType === 'automatic' && product.autoDeliveryPayload) {
            // TODO: Implement automatic delivery logic
            await storage.updateOrder(order.id, { status: 'delivered' });
            
            // Send delivery email
            const buyer = await storage.getUser(buyerId);
            if (buyer?.email) {
              await sendEmail({
                to: buyer.email,
                subject: 'Your digital product has been delivered',
                html: `
                  <h2>Order Delivered</h2>
                  <p>Your order for ${product.title} has been automatically delivered.</p>
                  <p>Order ID: ${order.id}</p>
                  <p>Thank you for your purchase!</p>
                `,
              });
            }
          } else {
            // Notify seller for manual delivery
            const seller = await storage.getUser(sellerId);
            if (seller?.email) {
              await sendEmail({
                to: seller.email,
                subject: 'New order requires manual delivery',
                html: `
                  <h2>New Order Received</h2>
                  <p>You have received a new order for ${product?.title}.</p>
                  <p>Order ID: ${order.id}</p>
                  <p>Please log in to your seller dashboard to process this order.</p>
                `,
              });
            }
          }
        }
      }

      res.json({ received: true });
    } catch (error) {
      console.error("Stripe webhook error:", error);
      res.status(400).json({ message: "Webhook error" });
    }
  });

  // Ticket routes
  app.get('/api/tickets', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      const { status, assignedTo } = req.query;

      const filters: any = {};
      if (status) filters.status = status as string;
      
      if (user?.role === 'admin') {
        if (assignedTo) filters.assignedTo = assignedTo as string;
      } else {
        filters.userId = userId;
      }

      const tickets = await storage.getTickets(filters);
      res.json(tickets);
    } catch (error) {
      console.error("Error fetching tickets:", error);
      res.status(500).json({ message: "Failed to fetch tickets" });
    }
  });

  app.post('/api/tickets', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      const ticketData = insertTicketSchema.parse({
        ...req.body,
        userId,
      });

      const ticket = await storage.createTicket(ticketData);
      res.json(ticket);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid ticket data", errors: error.errors });
      }
      console.error("Error creating ticket:", error);
      res.status(500).json({ message: "Failed to create ticket" });
    }
  });

  app.get('/api/tickets/:id/messages', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      
      const ticket = await storage.getTicket(id);
      if (!ticket) {
        return res.status(404).json({ message: "Ticket not found" });
      }
      
      const user = await storage.getUser(userId);
      if (ticket.userId !== userId && user?.role !== 'admin') {
        return res.status(403).json({ message: "Not authorized to view this ticket" });
      }
      
      const messages = await storage.getTicketMessages(id);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching ticket messages:", error);
      res.status(500).json({ message: "Failed to fetch ticket messages" });
    }
  });

  app.post('/api/tickets/:id/messages', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      
      const ticket = await storage.getTicket(id);
      if (!ticket) {
        return res.status(404).json({ message: "Ticket not found" });
      }
      
      const user = await storage.getUser(userId);
      if (ticket.userId !== userId && user?.role !== 'admin') {
        return res.status(403).json({ message: "Not authorized to reply to this ticket" });
      }

      const messageData = insertTicketMessageSchema.parse({
        ticketId: id,
        userId,
        message: req.body.message,
        isInternal: user?.role === 'admin' && req.body.isInternal,
      });

      const message = await storage.createTicketMessage(messageData);
      
      // Update ticket status if needed
      if (ticket.status === 'open') {
        await storage.updateTicket(id, { status: 'in_progress' });
      }
      
      res.json(message);
    } catch (error) {
      console.error("Error creating ticket message:", error);
      res.status(500).json({ message: "Failed to create ticket message" });
    }
  });

  // Review routes
  app.get('/api/reviews', async (req, res) => {
    try {
      const { sellerId } = req.query;
      const reviews = await storage.getReviews(sellerId as string);
      res.json(reviews);
    } catch (error) {
      console.error("Error fetching reviews:", error);
      res.status(500).json({ message: "Failed to fetch reviews" });
    }
  });

  app.post('/api/reviews', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      const reviewData = insertReviewSchema.parse({
        ...req.body,
        reviewerId: userId,
      });

      // Verify the user actually purchased from this seller
      const order = await storage.getOrder(reviewData.orderId);
      if (!order || order.buyerId !== userId) {
        return res.status(403).json({ message: "You can only review orders you purchased" });
      }

      const review = await storage.createReview(reviewData);
      res.json(review);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid review data", errors: error.errors });
      }
      console.error("Error creating review:", error);
      res.status(500).json({ message: "Failed to create review" });
    }
  });

  // Seller profile routes
  app.get('/api/seller-profile/:userId', async (req, res) => {
    try {
      const { userId } = req.params;
      const profile = await storage.getSellerProfile(userId);
      
      if (!profile) {
        return res.status(404).json({ message: "Seller profile not found" });
      }
      
      res.json(profile);
    } catch (error) {
      console.error("Error fetching seller profile:", error);
      res.status(500).json({ message: "Failed to fetch seller profile" });
    }
  });

  app.post('/api/seller-profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Update user role to seller or both
      const user = await storage.getUser(userId);
      if (user && user.role === 'buyer') {
        await storage.upsertUser({ ...user, role: 'both' });
      }
      
      const profileData = {
        userId,
        storeName: req.body.storeName,
        bio: req.body.bio,
      };

      const profile = await storage.createSellerProfile(profileData);
      res.json(profile);
    } catch (error) {
      console.error("Error creating seller profile:", error);
      res.status(500).json({ message: "Failed to create seller profile" });
    }
  });

  // Dashboard stats
  app.get('/api/dashboard/stats', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      const stats = await storage.getDashboardStats(userId, user.role);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
