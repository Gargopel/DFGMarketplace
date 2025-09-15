import { useEffect, useState } from "react";
import { useRoute } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import Header from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Star, 
  Eye, 
  Shield, 
  Zap, 
  UserCheck,
  Gamepad2,
  ArrowLeft,
  Heart,
  Share,
  AlertTriangle,
  Clock,
  Package
} from "lucide-react";

export default function Product() {
  const [, params] = useRoute("/product/:id");
  const productId = params?.id;
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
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
  }, [isAuthenticated, authLoading, toast]);

  const { data: product, isLoading: productLoading, error } = useQuery({
    queryKey: ["/api/products", productId],
    enabled: isAuthenticated && !!productId,
  });

  const { data: reviews, isLoading: reviewsLoading } = useQuery({
    queryKey: ["/api/reviews", { sellerId: product?.sellerId }],
    enabled: isAuthenticated && !!product?.sellerId,
  });

  const { data: sellerProfile } = useQuery({
    queryKey: ["/api/seller-profile", product?.sellerId],
    enabled: isAuthenticated && !!product?.sellerId,
  });

  const addToCartMutation = useMutation({
    mutationFn: async () => {
      // For now, redirect to checkout directly
      window.location.href = `/checkout/${productId}`;
    },
  });

  if (authLoading || productLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-muted rounded w-48 mb-6" />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="h-96 bg-muted rounded" />
              <div className="space-y-4">
                <div className="h-8 bg-muted rounded" />
                <div className="h-4 bg-muted rounded w-3/4" />
                <div className="h-16 bg-muted rounded" />
                <div className="h-12 bg-muted rounded" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center py-12">
            <AlertTriangle className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">Product Not Found</h2>
            <p className="text-muted-foreground mb-4">
              The product you're looking for doesn't exist or has been removed.
            </p>
            <Button onClick={() => window.history.back()}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Go Back
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const formatPrice = (price: string) => `$${parseFloat(price).toFixed(0)}`;
  const averageRating = reviews && reviews.length > 0 
    ? (reviews.reduce((acc: number, review: any) => acc + review.rating, 0) / reviews.length).toFixed(1)
    : "0.0";

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center space-x-2 text-sm text-muted-foreground mb-6">
          <Button variant="ghost" size="sm" onClick={() => window.history.back()}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <span>/</span>
          <span className="capitalize">{product.category}</span>
          <span>/</span>
          <span className="text-foreground truncate">{product.title}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Product Images */}
          <div className="space-y-4">
            <div className="aspect-square bg-gradient-to-br from-primary/20 to-purple-500/20 rounded-lg flex items-center justify-center overflow-hidden">
              {product.images && product.images.length > 0 ? (
                <img 
                  src={product.images[selectedImageIndex]} 
                  alt={product.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Gamepad2 className="w-24 h-24 text-muted-foreground" />
              )}
            </div>
            
            {/* Image Thumbnails */}
            {product.images && product.images.length > 1 && (
              <div className="flex space-x-2">
                {product.images.map((image: string, index: number) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImageIndex(index)}
                    className={`w-16 h-16 rounded border-2 overflow-hidden ${
                      selectedImageIndex === index ? 'border-primary' : 'border-border'
                    }`}
                  >
                    <img src={image} alt={`${product.title} ${index + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            {/* Badges */}
            <div className="flex flex-wrap gap-2">
              <Badge variant={product.deliveryType === 'automatic' ? 'default' : 'secondary'}>
                {product.deliveryType === 'automatic' ? (
                  <>
                    <Zap className="w-3 h-3 mr-1" />
                    Auto Delivery
                  </>
                ) : (
                  'Manual Delivery'
                )}
              </Badge>
              {product.featured && (
                <Badge className="bg-yellow-500 text-white">
                  <Star className="w-3 h-3 mr-1" />
                  Featured
                </Badge>
              )}
              <Badge variant="outline">
                <Eye className="w-3 h-3 mr-1" />
                {product.views} views
              </Badge>
            </div>

            {/* Title & Price */}
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="product-title">
                {product.title}
              </h1>
              <div className="flex items-center space-x-4">
                <span className="text-4xl font-bold text-foreground" data-testid="product-price">
                  {formatPrice(product.price)}
                </span>
                {product.category === 'services' && (
                  <span className="text-muted-foreground">/service</span>
                )}
              </div>
            </div>

            {/* Description */}
            <div>
              <h3 className="font-semibold mb-2">Description</h3>
              <p className="text-muted-foreground leading-relaxed">
                {product.description}
              </p>
            </div>

            {/* Seller Info */}
            <Card className="p-4">
              <div className="flex items-center space-x-3 mb-3">
                <Avatar className="w-10 h-10">
                  <AvatarFallback>
                    {sellerProfile?.storeName?.[0] || 'S'}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <span className="font-medium">
                      {sellerProfile?.storeName || 'Seller'}
                    </span>
                    <Badge variant="secondary" className="bg-green-500/10 text-green-600">
                      <UserCheck className="w-3 h-3 mr-1" />
                      Verified
                    </Badge>
                  </div>
                  <div className="flex items-center space-x-1 text-sm text-muted-foreground">
                    <Star className="w-3 h-3 text-yellow-500 fill-current" />
                    <span>{averageRating} ({reviews?.length || 0} reviews)</span>
                  </div>
                </div>
              </div>
              {sellerProfile?.bio && (
                <p className="text-sm text-muted-foreground">{sellerProfile.bio}</p>
              )}
            </Card>

            {/* Product Details */}
            <Card className="p-4">
              <h3 className="font-semibold mb-3">Product Details</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Category:</span>
                  <span className="ml-2 capitalize">{product.category}</span>
                </div>
                {product.game && (
                  <div>
                    <span className="text-muted-foreground">Game:</span>
                    <span className="ml-2 capitalize">{product.game}</span>
                  </div>
                )}
                <div>
                  <span className="text-muted-foreground">Stock:</span>
                  <span className="ml-2">{product.stock} available</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Guarantee:</span>
                  <span className="ml-2">{product.guaranteeDays} days</span>
                </div>
              </div>
            </Card>

            {/* Action Buttons */}
            <div className="space-y-3">
              <Button 
                size="lg" 
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                onClick={() => addToCartMutation.mutate()}
                disabled={!product.active || product.stock <= 0 || product.sellerId === user?.id}
                data-testid="buy-now-button"
              >
                {product.sellerId === user?.id ? (
                  "You can't buy your own product"
                ) : !product.active ? (
                  "Product Unavailable"
                ) : product.stock <= 0 ? (
                  "Out of Stock"
                ) : product.category === 'services' ? (
                  <>
                    <Package className="w-4 h-4 mr-2" />
                    Order Service - {formatPrice(product.price)}
                  </>
                ) : (
                  <>
                    <Package className="w-4 h-4 mr-2" />
                    Buy Now - {formatPrice(product.price)}
                  </>
                )}
              </Button>
              
              <div className="flex space-x-2">
                <Button variant="outline" size="sm" className="flex-1">
                  <Heart className="w-4 h-4 mr-2" />
                  Save
                </Button>
                <Button variant="outline" size="sm" className="flex-1">
                  <Share className="w-4 h-4 mr-2" />
                  Share
                </Button>
              </div>
            </div>

            {/* Guarantee Notice */}
            <Card className="p-4 bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800">
              <div className="flex items-center space-x-2 text-green-700 dark:text-green-400">
                <Shield className="w-5 h-5" />
                <div>
                  <p className="font-medium">Money-Back Guarantee</p>
                  <p className="text-sm">
                    {product.guaranteeDays}-day guarantee. Full refund if not satisfied.
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </div>

        {/* Reviews & Details Tabs */}
        <Tabs defaultValue="reviews" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="reviews" data-testid="reviews-tab">
              Reviews ({reviews?.length || 0})
            </TabsTrigger>
            <TabsTrigger value="details" data-testid="details-tab">
              Additional Details
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="reviews" className="mt-6">
            <div className="space-y-4">
              {reviewsLoading ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <Card key={i} className="p-4">
                      <div className="animate-pulse">
                        <div className="flex items-center space-x-2 mb-2">
                          <div className="w-8 h-8 bg-muted rounded-full" />
                          <div className="h-4 bg-muted rounded w-24" />
                        </div>
                        <div className="h-4 bg-muted rounded mb-2" />
                        <div className="h-4 bg-muted rounded w-3/4" />
                      </div>
                    </Card>
                  ))}
                </div>
              ) : reviews && reviews.length > 0 ? (
                reviews.map((review: any) => (
                  <Card key={review.id} className="p-4">
                    <div className="flex items-start space-x-3">
                      <Avatar className="w-8 h-8">
                        <AvatarFallback>
                          {review.reviewer?.firstName?.[0] || 'U'}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <span className="font-medium">
                            {review.reviewer?.firstName || 'Anonymous'}
                          </span>
                          <div className="flex items-center">
                            {[...Array(5)].map((_, i) => (
                              <Star 
                                key={i}
                                className={`w-3 h-3 ${
                                  i < review.rating 
                                    ? 'text-yellow-500 fill-current' 
                                    : 'text-muted-foreground'
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-xs text-muted-foreground">
                            {new Date(review.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        {review.comment && (
                          <p className="text-sm text-muted-foreground">{review.comment}</p>
                        )}
                      </div>
                    </div>
                  </Card>
                ))
              ) : (
                <div className="text-center py-8">
                  <Star className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">No reviews yet</h3>
                  <p className="text-muted-foreground">
                    Be the first to review this product!
                  </p>
                </div>
              )}
            </div>
          </TabsContent>
          
          <TabsContent value="details" className="mt-6">
            <Card className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold mb-3">Product Information</h4>
                  <dl className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Product ID:</dt>
                      <dd className="font-mono">{product.id}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Listed:</dt>
                      <dd>{new Date(product.createdAt).toLocaleDateString()}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Last Updated:</dt>
                      <dd>{new Date(product.updatedAt).toLocaleDateString()}</dd>
                    </div>
                  </dl>
                </div>
                
                <div>
                  <h4 className="font-semibold mb-3">Delivery & Support</h4>
                  <dl className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Delivery Type:</dt>
                      <dd className="capitalize">{product.deliveryType}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Guarantee Period:</dt>
                      <dd>{product.guaranteeDays} days</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Support:</dt>
                      <dd>24/7 Customer Service</dd>
                    </div>
                  </dl>
                </div>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
