import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/Header";
import ProductCard from "@/components/ProductCard";
import CategoryCard from "@/components/CategoryCard";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { 
  Gamepad2, 
  Key, 
  Coins, 
  Gem, 
  Trophy, 
  Wrench,
  Shield,
  UserCheck,
  Zap,
  Star,
  TrendingUp
} from "lucide-react";

export default function Home() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const { data: featuredProducts, isLoading: productsLoading } = useQuery({
    queryKey: ["/api/products", { featured: true }],
    enabled: isAuthenticated,
  });

  const { data: dashboardStats } = useQuery({
    queryKey: ["/api/dashboard/stats"],
    enabled: isAuthenticated,
  });

  const categories = [
    { 
      key: "accounts", 
      icon: Shield, 
      name: "Game Accounts", 
      color: "bg-primary/10 text-primary" 
    },
    { 
      key: "keys", 
      icon: Key, 
      name: "Game Keys", 
      color: "bg-green-500/10 text-green-600" 
    },
    { 
      key: "gold", 
      icon: Coins, 
      name: "In-Game Gold", 
      color: "bg-yellow-500/10 text-yellow-600" 
    },
    { 
      key: "items", 
      icon: Gem, 
      name: "Skins & Items", 
      color: "bg-purple-500/10 text-purple-600" 
    },
    { 
      key: "boosting", 
      icon: Trophy, 
      name: "Boosting", 
      color: "bg-blue-500/10 text-blue-600" 
    },
    { 
      key: "services", 
      icon: Wrench, 
      name: "Services", 
      color: "bg-red-500/10 text-red-600" 
    },
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary to-green-600 text-primary-foreground py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-3xl md:text-5xl font-bold mb-4">
              Welcome back, {user?.firstName || user?.email}!
            </h1>
            <p className="text-lg md:text-xl mb-6 opacity-90">
              Discover amazing deals on digital gaming products
            </p>
            
            {/* Quick Stats */}
            {dashboardStats && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
                <Card className="p-4 bg-white/10 border-white/20">
                  <div className="text-2xl font-bold">{dashboardStats.totalPurchases || 0}</div>
                  <div className="text-sm opacity-80">Total Purchases</div>
                </Card>
                <Card className="p-4 bg-white/10 border-white/20">
                  <div className="text-2xl font-bold">{dashboardStats.activeOrders || 0}</div>
                  <div className="text-sm opacity-80">Active Orders</div>
                </Card>
                {(user?.role === 'seller' || user?.role === 'both') && (
                  <>
                    <Card className="p-4 bg-white/10 border-white/20">
                      <div className="text-2xl font-bold">{dashboardStats.totalProducts || 0}</div>
                      <div className="text-sm opacity-80">Products Listed</div>
                    </Card>
                    <Card className="p-4 bg-white/10 border-white/20">
                      <div className="text-2xl font-bold">{dashboardStats.totalSales || 0}</div>
                      <div className="text-sm opacity-80">Total Sales</div>
                    </Card>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-12 bg-background">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl font-bold text-center mb-8">Browse Categories</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((category) => (
              <CategoryCard
                key={category.key}
                category={category.key}
                icon={category.icon}
                name={category.name}
                color={category.color}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-12 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-bold">Featured Products</h2>
            <Button 
              variant="link" 
              className="text-primary font-semibold"
              onClick={() => window.location.href = '/browse'}
              data-testid="view-all-products"
            >
              View All
            </Button>
          </div>

          {productsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <Card key={i} className="p-4">
                  <div className="animate-pulse">
                    <div className="w-full h-48 bg-muted rounded mb-4" />
                    <div className="h-4 bg-muted rounded mb-2" />
                    <div className="h-4 bg-muted rounded w-3/4" />
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredProducts?.slice(0, 8).map((product: any) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Quick Actions */}
      <section className="py-12 bg-background">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl font-bold text-center mb-8">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <Card className="p-6 text-center hover:shadow-lg transition-shadow cursor-pointer">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Gamepad2 className="text-primary text-xl" />
              </div>
              <h3 className="font-semibold mb-2">Browse Products</h3>
              <p className="text-muted-foreground text-sm mb-4">
                Explore thousands of digital gaming products
              </p>
              <Button 
                className="w-full"
                onClick={() => window.location.href = '/browse'}
                data-testid="browse-products-action"
              >
                Browse Now
              </Button>
            </Card>

            {(user?.role === 'seller' || user?.role === 'both') && (
              <Card className="p-6 text-center hover:shadow-lg transition-shadow cursor-pointer">
                <div className="w-12 h-12 bg-green-500/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <TrendingUp className="text-green-600 text-xl" />
                </div>
                <h3 className="font-semibold mb-2">Seller Dashboard</h3>
                <p className="text-muted-foreground text-sm mb-4">
                  Manage your products and track sales
                </p>
                <Button 
                  className="w-full"
                  onClick={() => window.location.href = '/seller-dashboard'}
                  data-testid="seller-dashboard-action"
                >
                  Go to Dashboard
                </Button>
              </Card>
            )}

            <Card className="p-6 text-center hover:shadow-lg transition-shadow cursor-pointer">
              <div className="w-12 h-12 bg-blue-500/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Shield className="text-blue-600 text-xl" />
              </div>
              <h3 className="font-semibold mb-2">My Orders</h3>
              <p className="text-muted-foreground text-sm mb-4">
                View your purchase history and active orders
              </p>
              <Button 
                className="w-full"
                onClick={() => window.location.href = '/buyer-dashboard'}
                data-testid="my-orders-action"
              >
                View Orders
              </Button>
            </Card>
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="py-12 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold mb-4">Why Choose GameMarket?</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="text-primary text-xl" />
              </div>
              <h3 className="font-semibold mb-2">Escrow Protection</h3>
              <p className="text-muted-foreground text-sm">
                Your payment is held safely until delivery is confirmed
              </p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <UserCheck className="text-green-600 text-xl" />
              </div>
              <h3 className="font-semibold mb-2">Verified Sellers</h3>
              <p className="text-muted-foreground text-sm">
                All sellers are verified with ratings and reviews
              </p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 bg-yellow-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Zap className="text-yellow-600 text-xl" />
              </div>
              <h3 className="font-semibold mb-2">Instant Delivery</h3>
              <p className="text-muted-foreground text-sm">
                Automated delivery for immediate access to your products
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
