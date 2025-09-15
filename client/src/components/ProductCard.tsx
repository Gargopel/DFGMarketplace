import { Link } from "wouter";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { 
  Star, 
  Eye, 
  Shield, 
  Zap, 
  UserCheck,
  Gamepad2
} from "lucide-react";

interface Product {
  id: string;
  title: string;
  description: string;
  price: string;
  category: string;
  game?: string;
  deliveryType: 'automatic' | 'manual';
  guaranteeDays: number;
  images?: string[];
  views: number;
  featured?: boolean;
  sellerId: string;
  // We'll need to join this data in a real implementation
  seller?: {
    firstName?: string;
    email: string;
    rating?: string;
    verified?: boolean;
  };
}

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const formatPrice = (price: string) => {
    return `$${parseFloat(price).toFixed(0)}`;
  };

  const getBadgeVariant = (deliveryType: string) => {
    return deliveryType === 'automatic' ? 
      'default' : 
      'secondary';
  };

  const getBadgeContent = (deliveryType: string) => {
    return deliveryType === 'automatic' ? (
      <>
        <Zap className="w-3 h-3 mr-1" />
        Auto Delivery
      </>
    ) : (
      <>
        Manual
      </>
    );
  };

  return (
    <Card className="overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
      <Link href={`/product/${product.id}`}>
        <div className="relative cursor-pointer">
          {/* Product Image Placeholder */}
          <div className="w-full h-48 bg-gradient-to-br from-primary/20 to-purple-500/20 flex items-center justify-center">
            {product.images && product.images.length > 0 ? (
              <img 
                src={product.images[0]} 
                alt={product.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <Gamepad2 className="w-16 h-16 text-muted-foreground" />
            )}
          </div>
          
          {/* Badges */}
          <div className="absolute top-3 left-3">
            <Badge variant={getBadgeVariant(product.deliveryType)}>
              {getBadgeContent(product.deliveryType)}
            </Badge>
          </div>
          
          {product.featured && (
            <div className="absolute top-3 right-3">
              <Badge className="bg-yellow-500 text-white">
                <Star className="w-3 h-3 mr-1" />
                Featured
              </Badge>
            </div>
          )}
        </div>
      </Link>
      
      <div className="p-4">
        <Link href={`/product/${product.id}`}>
          <h3 className="font-semibold text-lg mb-2 text-foreground hover:text-primary transition-colors cursor-pointer line-clamp-2">
            {product.title}
          </h3>
        </Link>
        
        <p className="text-muted-foreground text-sm mb-3 line-clamp-2">
          {product.description}
        </p>
        
        {/* Seller Info */}
        <div className="flex items-center space-x-2 mb-3">
          <Avatar className="w-6 h-6">
            <AvatarFallback className="text-xs">
              {product.seller?.firstName?.[0] || product.seller?.email?.[0] || 'S'}
            </AvatarFallback>
          </Avatar>
          <span className="text-sm text-foreground font-medium truncate">
            {product.seller?.firstName || product.seller?.email || 'Seller'}
          </span>
          
          {product.seller?.rating && (
            <div className="flex items-center space-x-1">
              <Star className="w-3 h-3 text-yellow-500 fill-current" />
              <span className="text-xs text-muted-foreground">
                {parseFloat(product.seller.rating).toFixed(1)}
              </span>
            </div>
          )}
          
          {product.seller?.verified && (
            <Badge variant="secondary" className="bg-green-500/10 text-green-600 text-xs">
              <UserCheck className="w-3 h-3 mr-1" />
              Verified
            </Badge>
          )}
        </div>

        {/* Price and CTA */}
        <div className="flex items-center justify-between mb-3">
          <div>
            <span className="text-2xl font-bold text-foreground">
              {formatPrice(product.price)}
            </span>
          </div>
          <Link href={`/checkout/${product.id}`}>
            <Button 
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              data-testid={`buy-now-${product.id}`}
            >
              {product.category === 'services' ? 'Order' : 'Buy Now'}
            </Button>
          </Link>
        </div>

        {/* Product Info */}
        <div className="pt-3 border-t border-border">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="flex items-center">
              <Shield className="w-3 h-3 mr-1" />
              {product.guaranteeDays}-day guarantee
            </span>
            <span className="flex items-center">
              <Eye className="w-3 h-3 mr-1" />
              {product.views} views
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
}
