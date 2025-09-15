import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
  Eye,
  ShoppingCart,
  Upload,
  Settings,
  TrendingUp
} from "lucide-react";

export default function Landing() {
  const categories = [
    { icon: Shield, name: "Game Accounts", count: "1,240 items", color: "bg-primary/10 text-primary" },
    { icon: Key, name: "Game Keys", count: "890 items", color: "bg-green-500/10 text-green-600" },
    { icon: Coins, name: "In-Game Gold", count: "560 items", color: "bg-yellow-500/10 text-yellow-600" },
    { icon: Gem, name: "Skins & Items", count: "2,100 items", color: "bg-purple-500/10 text-purple-600" },
    { icon: Trophy, name: "Boosting", count: "320 items", color: "bg-blue-500/10 text-blue-600" },
    { icon: Wrench, name: "Services", count: "450 items", color: "bg-red-500/10 text-red-600" },
  ];

  const featuredProducts = [
    {
      title: "Valorant Account - Immortal Rank",
      description: "High-tier Valorant account with rare skins and immortal rank. Perfect for competitive play.",
      price: 299,
      originalPrice: 349,
      seller: "ProGamer123",
      rating: 4.9,
      reviews: 127,
      views: 234,
      guarantee: "7-day guarantee",
      badge: "Auto Delivery",
      verified: true,
    },
    {
      title: "CS2 Prime Account Keys (5-Pack)",
      description: "Bundle of 5 Counter-Strike 2 Prime account keys. Instant delivery via email.",
      price: 49,
      priceNote: "($9.80 each)",
      seller: "KeyMaster",
      rating: 4.8,
      reviews: 89,
      views: 156,
      guarantee: "3-day guarantee",
      badge: "Auto Delivery",
      verified: true,
    },
    {
      title: "LoL Smurf Account - Gold Rank",
      description: "Fresh League of Legends account with Gold ranking and 50+ champions unlocked.",
      price: 89,
      seller: "RiftMaster",
      rating: 4.7,
      reviews: 203,
      views: 89,
      guarantee: "14-day guarantee",
      badge: "Manual",
      verified: true,
    },
    {
      title: "Rank Boost Service - Any Game",
      description: "Professional rank boosting service for multiple games. Safe and discreet.",
      price: 25,
      priceNote: "/rank",
      seller: "ProBooster",
      rating: 5.0,
      reviews: 45,
      views: 178,
      guarantee: "30-day guarantee",
      badge: "Service",
      verified: true,
    },
  ];

  const trustFeatures = [
    {
      icon: Shield,
      title: "Escrow Protection",
      description: "Your payment is held safely until you receive and verify your purchase. Full refund if something goes wrong."
    },
    {
      icon: UserCheck,
      title: "Verified Sellers",
      description: "All sellers go through our verification process. See ratings, reviews, and transaction history before buying."
    },
    {
      icon: Zap,
      title: "Instant Delivery",
      description: "Automated delivery system gets your digital products to you immediately after payment confirmation."
    }
  ];

  const sellerFeatures = [
    {
      icon: Upload,
      title: "List Your Products",
      description: "Upload your digital products with our simple listing tools"
    },
    {
      icon: Settings,
      title: "Automate Delivery",
      description: "Set up automatic delivery for instant customer satisfaction"
    },
    {
      icon: TrendingUp,
      title: "Track Performance",
      description: "Monitor sales, analytics, and grow your business"
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-50">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <Gamepad2 className="text-primary-foreground text-xl" />
              </div>
              <span className="text-xl font-bold text-foreground">GameMarket</span>
            </div>

            <nav className="hidden md:flex items-center space-x-8">
              <a href="#browse" className="text-foreground hover:text-primary transition-colors font-medium">Browse</a>
              <a href="#categories" className="text-foreground hover:text-primary transition-colors font-medium">Categories</a>
              <a href="#how-it-works" className="text-foreground hover:text-primary transition-colors font-medium">How it Works</a>
              <a href="#support" className="text-foreground hover:text-primary transition-colors font-medium">Support</a>
            </nav>

            <div className="flex-1 max-w-lg mx-8 hidden lg:block">
              <div className="relative">
                <input 
                  type="text" 
                  placeholder="Search for games, accounts, keys..." 
                  className="w-full pl-4 pr-12 py-2 border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                  data-testid="search-input"
                />
                <button className="absolute right-3 top-1/2 transform -translate-y-1/2" data-testid="search-button">
                  <i className="fas fa-search text-muted-foreground"></i>
                </button>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <button className="relative p-2 text-foreground hover:text-primary transition-colors" data-testid="cart-button">
                <ShoppingCart className="text-xl" />
                <span className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  3
                </span>
              </button>

              <div className="flex items-center space-x-2">
                <Button 
                  onClick={() => window.location.href = '/api/login'}
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                  data-testid="login-button"
                >
                  Login
                </Button>
                <Button 
                  onClick={() => window.location.href = '/api/login'}
                  variant="secondary"
                  data-testid="signup-button"
                >
                  Sign Up
                </Button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary to-green-600 text-primary-foreground py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              The Ultimate Digital Gaming Marketplace
            </h1>
            <p className="text-xl md:text-2xl mb-8 opacity-90">
              Buy and sell game accounts, keys, in-game items, and digital services securely with escrow protection
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg" 
                className="bg-green-600 text-white hover:bg-green-700"
                data-testid="start-buying-button"
              >
                Start Buying
              </Button>
              <Button 
                size="lg" 
                variant="secondary"
                data-testid="become-seller-button"
              >
                Become a Seller
              </Button>
            </div>
            
            <div className="flex justify-center items-center space-x-8 mt-12 text-sm opacity-80">
              <div className="flex items-center space-x-2">
                <Shield className="w-4 h-4" />
                <span>Escrow Protection</span>
              </div>
              <div className="flex items-center space-x-2">
                <Zap className="w-4 h-4" />
                <span>Instant Delivery</span>
              </div>
              <div className="flex items-center space-x-2">
                <i className="fas fa-headset"></i>
                <span>24/7 Support</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Category Section */}
      <section id="categories" className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">Browse Categories</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {categories.map((category, index) => (
              <Card 
                key={index} 
                className="p-6 text-center hover:shadow-lg transition-shadow cursor-pointer"
                data-testid={`category-${category.name.toLowerCase().replace(/\s+/g, '-')}`}
              >
                <div className={`w-12 h-12 ${category.color} rounded-lg flex items-center justify-center mx-auto mb-4`}>
                  <category.icon className="text-xl" />
                </div>
                <h3 className="font-semibold text-foreground">{category.name}</h3>
                <p className="text-sm text-muted-foreground mt-1">{category.count}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center mb-12">
            <h2 className="text-3xl font-bold">Featured Products</h2>
            <Button variant="link" className="text-primary font-semibold" data-testid="view-all-products">
              View All
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product, index) => (
              <Card key={index} className="overflow-hidden shadow-sm hover:shadow-xl transition-all">
                <div className="relative">
                  <div className="w-full h-48 bg-gradient-to-br from-primary/20 to-purple-500/20 flex items-center justify-center">
                    <Gamepad2 className="w-16 h-16 text-muted-foreground" />
                  </div>
                  <div className="absolute top-3 left-3">
                    <Badge 
                      className={`${
                        product.badge === 'Auto Delivery' ? 'bg-green-600 text-white' :
                        product.badge === 'Manual' ? 'bg-amber-500 text-white' :
                        'bg-purple-500 text-white'
                      }`}
                    >
                      <Zap className="w-3 h-3 mr-1" />
                      {product.badge}
                    </Badge>
                  </div>
                  {index === 0 && (
                    <div className="absolute top-3 right-3">
                      <Badge className="bg-yellow-500 text-white">
                        <Star className="w-3 h-3 mr-1" />
                        Featured
                      </Badge>
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-lg mb-2 text-foreground">{product.title}</h3>
                  <p className="text-muted-foreground text-sm mb-3">{product.description}</p>
                  
                  <div className="flex items-center space-x-2 mb-3">
                    <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center">
                      <i className="fas fa-user text-primary-foreground text-xs"></i>
                    </div>
                    <span className="text-sm text-foreground font-medium">{product.seller}</span>
                    <div className="flex items-center space-x-1">
                      <Star className="w-3 h-3 text-yellow-500 fill-current" />
                      <span className="text-xs text-muted-foreground">{product.rating} ({product.reviews})</span>
                    </div>
                    {product.verified && (
                      <Badge variant="secondary" className="bg-green-500/10 text-green-600">
                        <UserCheck className="w-3 h-3 mr-1" />
                        Verified
                      </Badge>
                    )}
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-2xl font-bold text-foreground">${product.price}</span>
                      {product.originalPrice && (
                        <span className="text-sm text-muted-foreground line-through ml-2">${product.originalPrice}</span>
                      )}
                      {product.priceNote && (
                        <span className="text-sm text-muted-foreground ml-1">{product.priceNote}</span>
                      )}
                    </div>
                    <Button 
                      className="bg-primary text-primary-foreground hover:bg-primary/90"
                      data-testid={`buy-now-${index}`}
                    >
                      {product.badge === 'Service' ? 'Order' : 'Buy Now'}
                    </Button>
                  </div>

                  <div className="mt-3 pt-3 border-t border-border">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>
                        <Shield className="w-3 h-3 mr-1 inline" />
                        {product.guarantee}
                      </span>
                      <span>
                        <Eye className="w-3 h-3 mr-1 inline" />
                        {product.views} views
                      </span>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section id="how-it-works" className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Why Choose GameMarket?</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              We provide secure transactions, verified sellers, and guaranteed delivery for all digital gaming products.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            {trustFeatures.map((feature, index) => (
              <div key={index} className="text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <feature.icon className="text-primary text-2xl" />
                </div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>

          {/* Statistics */}
          <Card className="p-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              <div>
                <div className="text-3xl font-bold text-primary mb-2">50,000+</div>
                <div className="text-muted-foreground">Happy Customers</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-primary mb-2">15,000+</div>
                <div className="text-muted-foreground">Products Sold</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-primary mb-2">2,500+</div>
                <div className="text-muted-foreground">Verified Sellers</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-primary mb-2">99.8%</div>
                <div className="text-muted-foreground">Success Rate</div>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* Seller CTA */}
      <section className="py-16 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">Start Selling Today</h2>
            <p className="text-xl mb-8 opacity-90">
              Join thousands of sellers making money from their digital gaming assets. Easy setup, powerful tools, and dedicated support.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
              {sellerFeatures.map((feature, index) => (
                <div key={index} className="text-center">
                  <div className="w-12 h-12 bg-primary-foreground/20 rounded-lg flex items-center justify-center mx-auto mb-4">
                    <feature.icon className="text-2xl" />
                  </div>
                  <h3 className="font-semibold mb-2">{feature.title}</h3>
                  <p className="opacity-80">{feature.description}</p>
                </div>
              ))}
            </div>

            <Button 
              size="lg" 
              className="bg-green-600 text-white hover:bg-green-700"
              data-testid="create-seller-account"
            >
              Create Seller Account
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="support" className="bg-card border-t border-border py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <Gamepad2 className="text-primary-foreground text-sm" />
                </div>
                <span className="text-lg font-bold">GameMarket</span>
              </div>
              <p className="text-muted-foreground mb-4">
                The most trusted marketplace for digital gaming products with secure transactions and verified sellers.
              </p>
              <div className="flex space-x-4">
                <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                  <i className="fab fa-twitter"></i>
                </a>
                <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                  <i className="fab fa-discord"></i>
                </a>
                <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                  <i className="fab fa-reddit"></i>
                </a>
              </div>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Marketplace</h3>
              <ul className="space-y-2">
                <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors">Browse Products</a></li>
                <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors">Game Accounts</a></li>
                <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors">Game Keys</a></li>
                <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors">In-Game Items</a></li>
                <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors">Services</a></li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Support</h3>
              <ul className="space-y-2">
                <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors">Help Center</a></li>
                <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors">How It Works</a></li>
                <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors">Safety & Security</a></li>
                <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors">Contact Us</a></li>
                <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors">Report Issue</a></li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Legal</h3>
              <ul className="space-y-2">
                <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors">Terms of Service</a></li>
                <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors">Refund Policy</a></li>
                <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors">Cookie Policy</a></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-border mt-8 pt-8 flex flex-col md:flex-row justify-between items-center">
            <p className="text-muted-foreground text-sm">
              © 2024 GameMarket. All rights reserved.
            </p>
            <div className="flex items-center space-x-4 mt-4 md:mt-0">
              <span className="text-xs text-muted-foreground">Secured by SSL</span>
              <span className="text-xs text-muted-foreground">Stripe Verified</span>
              <span className="text-xs text-muted-foreground">Norton Secured</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
