import { useEffect, useState } from "react";
import { useRoute } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { useStripe, Elements, PaymentElement, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import Header from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  ArrowLeft, 
  Shield, 
  CreditCard, 
  Lock,
  Zap,
  Package,
  AlertTriangle,
  CheckCircle
} from "lucide-react";

// Make sure to call `loadStripe` outside of a component's render to avoid
// recreating the `Stripe` object on every render.
if (!import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
  throw new Error('Missing required Stripe key: VITE_STRIPE_PUBLIC_KEY');
}
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

const CheckoutForm = ({ product, onSuccess }: { product: any; onSuccess: () => void }) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/buyer-dashboard`,
      },
    });

    if (error) {
      toast({
        title: "Payment Failed",
        description: error.message || "An error occurred during payment",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Payment Successful",
        description: "Your order has been placed successfully!",
      });
      onSuccess();
    }

    setIsProcessing(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-muted/30 p-4 rounded-lg">
        <div className="flex items-center space-x-2 text-sm text-muted-foreground mb-2">
          <Lock className="w-4 h-4" />
          <span>Your payment information is secure and encrypted</span>
        </div>
        <PaymentElement />
      </div>
      
      <Button 
        type="submit" 
        size="lg" 
        className="w-full bg-primary hover:bg-primary/90"
        disabled={!stripe || isProcessing}
        data-testid="complete-payment-button"
      >
        {isProcessing ? (
          <>
            <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2" />
            Processing Payment...
          </>
        ) : (
          <>
            <Lock className="w-4 h-4 mr-2" />
            Complete Payment - ${parseFloat(product.price).toFixed(0)}
          </>
        )}
      </Button>
    </form>
  );
};

export default function Checkout() {
  const [, params] = useRoute("/checkout/:productId");
  const productId = params?.productId;
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [clientSecret, setClientSecret] = useState("");
  const [orderId, setOrderId] = useState("");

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

  const createPaymentIntentMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/create-payment-intent", { 
        productId 
      });
      return response.json();
    },
    onSuccess: (data) => {
      setClientSecret(data.clientSecret);
      setOrderId(data.orderId);
    },
    onError: (error) => {
      if (isUnauthorizedError(error as Error)) {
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
      toast({
        title: "Payment Error",
        description: "Failed to initialize payment. Please try again.",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    if (product && isAuthenticated && !clientSecret) {
      createPaymentIntentMutation.mutate();
    }
  }, [product, isAuthenticated]);

  const handlePaymentSuccess = () => {
    window.location.href = "/buyer-dashboard";
  };

  if (authLoading || productLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto">
            <div className="animate-pulse">
              <div className="h-8 bg-muted rounded w-48 mb-6" />
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <div className="h-64 bg-muted rounded" />
                  <div className="h-32 bg-muted rounded" />
                </div>
                <div className="space-y-4">
                  <div className="h-32 bg-muted rounded" />
                  <div className="h-64 bg-muted rounded" />
                </div>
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
          <div className="max-w-4xl mx-auto text-center py-12">
            <AlertTriangle className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">Product Not Found</h2>
            <p className="text-muted-foreground mb-4">
              The product you're trying to purchase doesn't exist or is no longer available.
            </p>
            <Button onClick={() => window.location.href = "/browse"}>
              Browse Products
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (!product.active || product.stock <= 0) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto text-center py-12">
            <Package className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">Product Unavailable</h2>
            <p className="text-muted-foreground mb-4">
              This product is currently out of stock or has been disabled.
            </p>
            <Button onClick={() => window.location.href = "/browse"}>
              Browse Other Products
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (product.sellerId === user?.id) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto text-center py-12">
            <AlertTriangle className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">Cannot Purchase Own Product</h2>
            <p className="text-muted-foreground mb-4">
              You cannot purchase your own product.
            </p>
            <Button onClick={() => window.location.href = "/seller-dashboard"}>
              Go to Seller Dashboard
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const formatPrice = (price: string) => `$${parseFloat(price).toFixed(0)}`;
  const tax = parseFloat(product.price) * 0.08; // 8% tax
  const total = parseFloat(product.price) + tax;

  if (!clientSecret) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto">
            {/* Header */}
            <div className="flex items-center space-x-4 mb-8">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => window.location.href = `/product/${productId}`}
                data-testid="back-to-product"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Product
              </Button>
              <h1 className="text-2xl font-bold">Checkout</h1>
            </div>

            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4" />
                <p className="text-muted-foreground">Setting up secure payment...</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="flex items-center space-x-4 mb-8">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => window.location.href = `/product/${productId}`}
              data-testid="back-to-product"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Product
            </Button>
            <h1 className="text-2xl font-bold">Checkout</h1>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Product Summary */}
            <div className="space-y-6">
              <Card className="p-6">
                <h2 className="text-lg font-semibold mb-4">Order Summary</h2>
                
                <div className="flex items-start space-x-4 mb-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-primary/20 to-purple-500/20 rounded-lg flex items-center justify-center">
                    <Package className="w-6 h-6 text-muted-foreground" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium text-foreground">{product.title}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {product.description}
                    </p>
                    <div className="flex items-center space-x-2 mt-2">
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
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold">{formatPrice(product.price)}</div>
                  </div>
                </div>

                <Separator className="my-4" />

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Subtotal</span>
                    <span>{formatPrice(product.price)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Processing Fee</span>
                    <span>${tax.toFixed(2)}</span>
                  </div>
                  <Separator className="my-2" />
                  <div className="flex justify-between font-semibold">
                    <span>Total</span>
                    <span>${total.toFixed(2)}</span>
                  </div>
                </div>
              </Card>

              {/* Security Notice */}
              <Card className="p-6 bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800">
                <div className="space-y-3">
                  <div className="flex items-center space-x-2 text-green-700 dark:text-green-400">
                    <Shield className="w-5 h-5" />
                    <span className="font-medium">Escrow Protection</span>
                  </div>
                  <p className="text-sm text-green-700 dark:text-green-400">
                    Your payment is held securely until delivery is confirmed. 
                    You have {product.guaranteeDays} days to verify your purchase.
                  </p>
                </div>
              </Card>

              {/* What Happens Next */}
              <Card className="p-6">
                <h3 className="font-semibold mb-4">What happens next?</h3>
                <div className="space-y-3">
                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-xs font-semibold text-primary">1</span>
                    </div>
                    <div>
                      <p className="text-sm font-medium">Payment Processing</p>
                      <p className="text-xs text-muted-foreground">Your payment will be processed securely</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-xs font-semibold text-primary">2</span>
                    </div>
                    <div>
                      <p className="text-sm font-medium">
                        {product.deliveryType === 'automatic' ? 'Instant Delivery' : 'Seller Notification'}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {product.deliveryType === 'automatic' 
                          ? 'You will receive your product immediately'
                          : 'The seller will be notified to prepare your order'
                        }
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-xs font-semibold text-primary">3</span>
                    </div>
                    <div>
                      <p className="text-sm font-medium">Order Completion</p>
                      <p className="text-xs text-muted-foreground">
                        Funds released after {product.guaranteeDays}-day guarantee period
                      </p>
                    </div>
                  </div>
                </div>
              </Card>
            </div>

            {/* Payment Form */}
            <div className="space-y-6">
              <Card className="p-6">
                <div className="flex items-center space-x-2 mb-6">
                  <CreditCard className="w-5 h-5 text-primary" />
                  <h2 className="text-lg font-semibold">Payment Information</h2>
                </div>

                <Elements stripe={stripePromise} options={{ clientSecret }}>
                  <CheckoutForm product={product} onSuccess={handlePaymentSuccess} />
                </Elements>
              </Card>

              {/* Trust Badges */}
              <div className="flex items-center justify-center space-x-6 text-xs text-muted-foreground">
                <div className="flex items-center space-x-1">
                  <Shield className="w-4 h-4" />
                  <span>SSL Secured</span>
                </div>
                <div className="flex items-center space-x-1">
                  <CheckCircle className="w-4 h-4" />
                  <span>Stripe Verified</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Lock className="w-4 h-4" />
                  <span>PCI Compliant</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
