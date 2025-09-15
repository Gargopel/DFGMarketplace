import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const ticketSchema = z.object({
  subject: z.string().min(1, "Subject is required").min(5, "Subject must be at least 5 characters"),
  message: z.string().min(1, "Message is required").min(10, "Message must be at least 10 characters"),
  priority: z.enum(["low", "medium", "high"]).default("medium"),
  orderId: z.string().optional(),
});

interface TicketFormProps {
  onSuccess?: () => void;
}

export default function TicketForm({ onSuccess }: TicketFormProps) {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof ticketSchema>>({
    resolver: zodResolver(ticketSchema),
    defaultValues: {
      subject: "",
      message: "",
      priority: "medium",
      orderId: "",
    },
  });

  // Get user's orders for the order selection
  const { data: userOrders } = useQuery({
    queryKey: ["/api/orders", { type: "purchases" }],
    enabled: isAuthenticated,
  });

  const createTicketMutation = useMutation({
    mutationFn: async (data: z.infer<typeof ticketSchema>) => {
      const ticketData = {
        subject: data.subject,
        message: data.message,
        priority: data.priority,
        orderId: data.orderId || null,
      };
      
      const response = await apiRequest("POST", "/api/tickets", ticketData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Support ticket created successfully! We'll get back to you soon.",
      });
      form.reset();
      onSuccess?.();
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
        description: "Failed to create ticket. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: z.infer<typeof ticketSchema>) => {
    createTicketMutation.mutate(data);
  };

  const priorityOptions = [
    { value: "low", label: "Low Priority", description: "General questions and feedback" },
    { value: "medium", label: "Medium Priority", description: "Order issues and account problems" },
    { value: "high", label: "High Priority", description: "Urgent payment or delivery issues" },
  ];

  const commonSubjects = [
    "Order not delivered",
    "Payment issue",
    "Product not working",
    "Refund request",
    "Account problem",
    "Technical support",
    "Other issue",
  ];

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/* Quick Subject Selection */}
        <div>
          <Label className="text-sm font-medium mb-3 block">Quick Topics (Optional)</Label>
          <div className="grid grid-cols-2 gap-2">
            {commonSubjects.map((subject) => (
              <Button
                key={subject}
                type="button"
                variant="outline"
                size="sm"
                onClick={() => form.setValue("subject", subject)}
                className="justify-start text-left h-auto py-2"
                data-testid={`quick-subject-${subject.toLowerCase().replace(/\s+/g, '-')}`}
              >
                {subject}
              </Button>
            ))}
          </div>
        </div>

        <FormField
          control={form.control}
          name="subject"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Subject</FormLabel>
              <FormControl>
                <Input
                  placeholder="Briefly describe your issue..."
                  {...field}
                  data-testid="ticket-subject-input"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="message"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Message</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Please provide detailed information about your issue, including any error messages or steps you took..."
                  className="min-h-[120px]"
                  {...field}
                  data-testid="ticket-message-input"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="priority"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Priority Level</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="ticket-priority-select">
                      <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {priorityOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        <div>
                          <div className="font-medium">{option.label}</div>
                          <div className="text-xs text-muted-foreground">{option.description}</div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="orderId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Related Order (Optional)</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="ticket-order-select">
                      <SelectValue placeholder="Select an order" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="">No specific order</SelectItem>
                    {userOrders?.map((order: any) => (
                      <SelectItem key={order.id} value={order.id}>
                        <div>
                          <div className="font-medium">
                            {order.product?.title || 'Unknown Product'}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            #{order.id.slice(0, 8)} • ${parseFloat(order.price).toFixed(2)} • {new Date(order.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Help Text */}
        <div className="bg-muted/30 p-4 rounded-lg">
          <h4 className="font-medium text-sm mb-2">Tips for faster resolution:</h4>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>• Include order ID if your issue is related to a specific purchase</li>
            <li>• Describe the steps you took before encountering the problem</li>
            <li>• Include any error messages you received</li>
            <li>• For payment issues, include the transaction date and amount</li>
          </ul>
        </div>

        <div className="flex justify-end space-x-3">
          <Button
            type="submit"
            disabled={createTicketMutation.isPending}
            data-testid="submit-ticket-button"
          >
            {createTicketMutation.isPending ? "Creating..." : "Create Ticket"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
