import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import Header from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { 
  Package,
  ShoppingCart,
  Star,
  Clock,
  CheckCircle,
  AlertTriangle,
  MessageSquare,
  Eye,
  Download,
  RefreshCw
} from "lucide-react";

export default function BuyerDashboard() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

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

  const { data: dashboardStats } = useQuery({
    queryKey: ["/api/dashboard/stats"],
    enabled: isAuthenticated,
  });

  const { data: myOrders, refetch: refetchOrders } = useQuery({
    queryKey: ["/api/orders", { type: "purchases" }],
    enabled: isAuthenticated,
  });

  const { data: myTickets } = useQuery({
    queryKey: ["/api/tickets"],
    enabled: isAuthenticated,
  });

  const createReviewMutation = useMutation({
    mutationFn: async (data: { orderId: string; sellerId: string; rating: number; comment: string }) => {
      const response = await apiRequest("POST", "/api/reviews", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Review submitted successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/reviews"] });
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
        title: "Error",
        description: "Failed to submit review. Please try again.",
        variant: "destructive",
      });
    },
  });

  const getStatusBadge = (status: string) => {
    const variants = {
      pending: { variant: "secondary" as const, color: "text-yellow-600", icon: Clock },
      paid: { variant: "default" as const, color: "text-blue-600", icon: Clock },
      delivered: { variant: "default" as const, color: "text-green-600", icon: CheckCircle },
      completed: { variant: "default" as const, color: "text-green-600", icon: CheckCircle },
      dispute: { variant: "destructive" as const, color: "text-red-600", icon: AlertTriangle },
      refunded: { variant: "outline" as const, color: "text-gray-600", icon: RefreshCw },
    };
    
    const config = variants[status as keyof typeof variants] || variants.pending;
    const IconComponent = config.icon;
    
    return (
      <Badge variant={config.variant} className={`${config.color} flex items-center gap-1`}>
        <IconComponent className="w-3 h-3" />
        {status}
      </Badge>
    );
  };

  const getStatusDescription = (status: string) => {
    const descriptions = {
      pending: "Payment is being processed",
      paid: "Payment confirmed, awaiting delivery",
      delivered: "Product has been delivered",
      completed: "Order completed successfully",
      dispute: "Order is under dispute resolution",
      refunded: "Payment has been refunded",
    };
    
    return descriptions[status as keyof typeof descriptions] || "Status unknown";
  };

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
      
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">My Dashboard</h1>
            <p className="text-muted-foreground">
              Welcome back, {user?.firstName || user?.email}!
            </p>
          </div>
          
          <Button onClick={() => window.location.href = "/browse"} data-testid="browse-products-button">
            <ShoppingCart className="w-4 h-4 mr-2" />
            Browse Products
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Purchases</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{dashboardStats?.totalPurchases || 0}</div>
              <p className="text-xs text-muted-foreground">All time purchases</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Orders</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{dashboardStats?.activeOrders || 0}</div>
              <p className="text-xs text-muted-foreground">Pending or in progress</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Support Tickets</CardTitle>
              <MessageSquare className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{myTickets?.length || 0}</div>
              <p className="text-xs text-muted-foreground">Open tickets</p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="orders" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="orders" data-testid="orders-tab">My Orders</TabsTrigger>
            <TabsTrigger value="tickets" data-testid="tickets-tab">Support Tickets</TabsTrigger>
          </TabsList>
          
          <TabsContent value="orders" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Purchase History</CardTitle>
                <CardDescription>
                  View your order history and download purchased products
                </CardDescription>
              </CardHeader>
              <CardContent>
                {myOrders && myOrders.length > 0 ? (
                  <div className="space-y-4">
                    {myOrders.map((order: any) => (
                      <Card key={order.id} className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-4 mb-2">
                              <h3 className="font-semibold text-lg">
                                {order.product?.title || 'Product'}
                              </h3>
                              {getStatusBadge(order.status)}
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-muted-foreground">
                              <div>
                                <span className="font-medium">Order ID:</span>
                                <span className="ml-2 font-mono">{order.id.slice(0, 8)}...</span>
                              </div>
                              <div>
                                <span className="font-medium">Amount:</span>
                                <span className="ml-2">${parseFloat(order.price).toFixed(2)}</span>
                              </div>
                              <div>
                                <span className="font-medium">Date:</span>
                                <span className="ml-2">{new Date(order.createdAt).toLocaleDateString()}</span>
                              </div>
                            </div>
                            
                            <p className="text-sm text-muted-foreground mt-2">
                              {getStatusDescription(order.status)}
                            </p>
                          </div>
                          
                          <div className="flex items-center space-x-2 ml-4">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => window.location.href = `/product/${order.productId}`}
                              data-testid={`view-order-product-${order.id}`}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            
                            {order.status === 'delivered' || order.status === 'completed' ? (
                              <>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="text-green-600"
                                  data-testid={`download-order-${order.id}`}
                                >
                                  <Download className="w-4 h-4 mr-2" />
                                  Download
                                </Button>
                                
                                <Dialog>
                                  <DialogTrigger asChild>
                                    <Button size="sm" variant="outline" data-testid={`review-order-${order.id}`}>
                                      <Star className="w-4 h-4" />
                                    </Button>
                                  </DialogTrigger>
                                  <DialogContent>
                                    <DialogHeader>
                                      <DialogTitle>Leave a Review</DialogTitle>
                                      <DialogDescription>
                                        Rate your experience with this purchase
                                      </DialogDescription>
                                    </DialogHeader>
                                    
                                    <div className="space-y-4">
                                      <div>
                                        <Label>Rating</Label>
                                        <div className="flex items-center space-x-1 mt-2">
                                          {[1, 2, 3, 4, 5].map((rating) => (
                                            <button
                                              key={rating}
                                              type="button"
                                              className="text-2xl hover:text-yellow-500"
                                              data-testid={`rating-${rating}`}
                                            >
                                              <Star className="w-6 h-6 fill-current text-yellow-500" />
                                            </button>
                                          ))}
                                        </div>
                                      </div>
                                      
                                      <div>
                                        <Label htmlFor="review-comment">Comment (Optional)</Label>
                                        <Textarea
                                          id="review-comment"
                                          placeholder="Share your experience..."
                                          className="mt-2"
                                          data-testid="review-comment-input"
                                        />
                                      </div>
                                    </div>
                                    
                                    <DialogFooter>
                                      <Button
                                        onClick={() => {
                                          createReviewMutation.mutate({
                                            orderId: order.id,
                                            sellerId: order.sellerId,
                                            rating: 5, // This should be captured from the star rating above
                                            comment: (document.getElementById('review-comment') as HTMLTextAreaElement)?.value || '',
                                          });
                                        }}
                                        disabled={createReviewMutation.isPending}
                                        data-testid="submit-review-button"
                                      >
                                        Submit Review
                                      </Button>
                                    </DialogFooter>
                                  </DialogContent>
                                </Dialog>
                              </>
                            ) : (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => window.location.href = "/tickets"}
                                data-testid={`support-order-${order.id}`}
                              >
                                <MessageSquare className="w-4 h-4" />
                              </Button>
                            )}
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium mb-2">No orders yet</h3>
                    <p className="text-muted-foreground mb-4">
                      Start shopping to see your orders here
                    </p>
                    <Button onClick={() => window.location.href = "/browse"}>
                      <ShoppingCart className="w-4 h-4 mr-2" />
                      Browse Products
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="tickets" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Support Tickets</CardTitle>
                <CardDescription>
                  Get help with your orders and account
                </CardDescription>
              </CardHeader>
              <CardContent>
                {myTickets && myTickets.length > 0 ? (
                  <div className="space-y-4">
                    {myTickets.map((ticket: any) => (
                      <Card key={ticket.id} className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-semibold">{ticket.subject}</h3>
                          <Badge variant={ticket.status === 'open' ? 'destructive' : 'default'}>
                            {ticket.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">
                          {ticket.message}
                        </p>
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>#{ticket.id.slice(0, 8)}</span>
                          <span>{new Date(ticket.createdAt).toLocaleDateString()}</span>
                        </div>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium mb-2">No support tickets</h3>
                    <p className="text-muted-foreground mb-4">
                      Need help? Create a support ticket and we'll assist you
                    </p>
                    <Button onClick={() => window.location.href = "/tickets"}>
                      <MessageSquare className="w-4 h-4 mr-2" />
                      Contact Support
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
