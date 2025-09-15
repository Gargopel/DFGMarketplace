import { Link } from "wouter";
import { Card } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";

interface CategoryCardProps {
  category: string;
  icon: LucideIcon;
  name: string;
  color: string;
  count?: string;
}

export default function CategoryCard({ 
  category, 
  icon: Icon, 
  name, 
  color,
  count 
}: CategoryCardProps) {
  return (
    <Link href={`/browse?category=${category}`}>
      <Card 
        className="p-6 text-center hover:shadow-lg transition-all duration-300 cursor-pointer hover:-translate-y-1"
        data-testid={`category-${category}`}
      >
        <div className={`w-12 h-12 ${color} rounded-lg flex items-center justify-center mx-auto mb-4`}>
          <Icon className="text-xl" />
        </div>
        <h3 className="font-semibold text-foreground">{name}</h3>
        {count && (
          <p className="text-sm text-muted-foreground mt-1">{count}</p>
        )}
      </Card>
    </Link>
  );
}
