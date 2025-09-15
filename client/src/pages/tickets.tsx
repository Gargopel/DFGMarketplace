import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { isUnauthorizedError } from "@/lib/authUtils";
import Header from "@/components/Header";
import TicketForm from "@/components/TicketForm";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { 
  Plus,
  MessageSquare,
  Clock,
  CheckCircle,
  AlertTriangle,
  Send
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

export default function Tickets() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<any>(null);
  const [newMessage, setNewMessage] = useState("");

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

  const { data: tickets, refetch: refetchTickets } = useQuery({
    queryKey: ["/api/tickets"],
    enabled: isAuthenticated,
  });

  const { data: ticketMessages } = useQuery({
    queryKey: ["/api/tickets", selectedTicket?.id, "messages"],
    enabled: isAuthenticated && !!selectedTicket?.id,
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (data: { ticketId: string; message: string }) => {
      const response = await apiRequest("POST", `/api/tickets/${data.ticketId}/messages`, {
        message: data.message,
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Message sent successfully!",
      });
      setNewMessage("");
      queryClient.invalidateQueries({ queryKey: ["/api/tickets"] });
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
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    },
  });

  const getStatusBadge = (status: string) => {
    const variants = {
      open: { variant: "destructive" as const, color: "text-red-600", icon: AlertTriangle },
      in_progress: { variant: "default" as const, color: "text-blue-600", icon: Clock },
      resolved: { variant: "default" as const, color: "text-green-600", icon: CheckCircle },
      closed: { variant: "outline" as const, color: "text-gray-600", icon: CheckCircle },
    };
    
    const config = variants[status as keyof typeof variants] || variants.open;
    const IconComponent = config.icon;
    
    return (
      <Badge variant={config.variant} className={`${config.color} flex items-center gap-1`}>
        <IconComponent className="w-3 h-3" />
        {status.replace('_', ' ')}
      </Badge>
    );
  };

  const handleSendMessage = () => {
    if (newMessage.trim() && selectedTicket) {
      sendMessageMutation.mutate({
        ticketId: selectedTicket.id,
        message: newMessage.trim(),
      });
    }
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
            <h1 className="text-3xl font-bold">Support Tickets</h1>
            <p className="text-muted-foreground">
              Get help with your orders and account
            </p>
          </div>
          
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button data-testid="create-ticket-button">
                <Plus className="w-4 h-4 mr-2" />
                Create Ticket
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create Support Ticket</DialogTitle>
                <DialogDescription>
                  Describe your issue and we'll help you resolve it
                </DialogDescription>
              </DialogHeader>
              
              <TicketForm 
                onSuccess={() => {
                  setIsCreateDialogOpen(false);
                  refetchTickets();
                }}
              />
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Tickets List */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <MessageSquare className="w-5 h-5" />
                  <span>My Tickets</span>
                </CardTitle>
                <CardDescription>
                  Click on a ticket to view details
                </CardDescription>
              </CardHeader>
              <CardContent>
                {tickets && tickets.length > 0 ? (
                  <div className="space-y-3">
                    {tickets.map((ticket: any) => (
                      <Card
                        key={ticket.id}
                        className={`p-3 cursor-pointer transition-colors hover:bg-muted/50 ${
                          selectedTicket?.id === ticket.id ? 'ring-2 ring-primary' : ''
                        }`}
                        onClick={() => setSelectedTicket(ticket)}
                        data-testid={`ticket-item-${ticket.id}`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-medium text-sm truncate">
                            {ticket.subject}
                          </h4>
                          {getStatusBadge(ticket.status)}
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-2 mb-2">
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
                    <h3 className="text-lg font-medium mb-2">No tickets yet</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Create a support ticket if you need help
                    </p>
                    <Button 
                      size="sm" 
                      onClick={() => setIsCreateDialogOpen(true)}
                      data-testid="create-first-ticket-button"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Create Ticket
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Ticket Details */}
          <div className="lg:col-span-2">
            {selectedTicket ? (
              <Card className="h-fit">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center space-x-2">
                        <span>{selectedTicket.subject}</span>
                        {getStatusBadge(selectedTicket.status)}
                      </CardTitle>
                      <CardDescription>
                        Ticket #{selectedTicket.id.slice(0, 8)} • Created {new Date(selectedTicket.createdAt).toLocaleDateString()}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Original Message */}
                  <div className="bg-muted/30 p-4 rounded-lg">
                    <div className="flex items-center space-x-2 mb-2">
                      <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center">
                        <span className="text-xs font-semibold text-primary-foreground">
                          {user?.firstName?.[0] || user?.email?.[0] || 'U'}
                        </span>
                      </div>
                      <span className="font-medium text-sm">You</span>
                      <span className="text-xs text-muted-foreground">
                        {new Date(selectedTicket.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-sm">{selectedTicket.message}</p>
                  </div>

                  {/* Messages */}
                  {ticketMessages && ticketMessages.length > 0 && (
                    <div className="space-y-4">
                      <h4 className="font-medium">Conversation</h4>
                      {ticketMessages.map((message: any) => (
                        <div
                          key={message.id}
                          className={`p-4 rounded-lg ${
                            message.userId === user?.id
                              ? 'bg-primary/10 ml-8'
                              : 'bg-muted/30 mr-8'
                          }`}
                        >
                          <div className="flex items-center space-x-2 mb-2">
                            <div className="w-6 h-6 bg-muted rounded-full flex items-center justify-center">
                              <span className="text-xs font-semibold">
                                {message.userId === user?.id ? 'You' : 'Support'}
                              </span>
                            </div>
                            <span className="font-medium text-sm">
                              {message.userId === user?.id ? 'You' : 'Support Team'}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {new Date(message.createdAt).toLocaleString()}
                            </span>
                          </div>
                          <p className="text-sm">{message.message}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Reply Form */}
                  {selectedTicket.status !== 'closed' && (
                    <div className="border-t pt-6">
                      <Label htmlFor="reply-message">Reply to this ticket</Label>
                      <div className="mt-2 space-y-3">
                        <Textarea
                          id="reply-message"
                          placeholder="Type your message..."
                          value={newMessage}
                          onChange={(e) => setNewMessage(e.target.value)}
                          className="min-h-[100px]"
                          data-testid="reply-message-input"
                        />
                        <Button 
                          onClick={handleSendMessage}
                          disabled={!newMessage.trim() || sendMessageMutation.isPending}
                          data-testid="send-reply-button"
                        >
                          <Send className="w-4 h-4 mr-2" />
                          {sendMessageMutation.isPending ? 'Sending...' : 'Send Reply'}
                        </Button>
                      </div>
                    </div>
                  )}

                  {selectedTicket.status === 'closed' && (
                    <div className="text-center py-4 text-muted-foreground">
                      <CheckCircle className="w-8 h-8 mx-auto mb-2" />
                      <p>This ticket has been closed</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="flex items-center justify-center py-16">
                  <div className="text-center">
                    <MessageSquare className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium mb-2">No ticket selected</h3>
                    <p className="text-muted-foreground">
                      Select a ticket from the list to view details and messages
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
