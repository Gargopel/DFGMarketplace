import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/Header";
import ProductCard from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Search, Filter, SlidersHorizontal } from "lucide-react";

export default function Browse() {
  const { isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const [location] = useLocation();
  
  // Parse URL parameters
  const urlParams = new URLSearchParams(location.split('?')[1] || '');
  const initialSearch = urlParams.get('search') || '';
  const initialCategory = urlParams.get('category') || '';
  
  // Filter state
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedGame, setSelectedGame] = useState('');
  const [deliveryType, setDeliveryType] = useState('');
  const [priceRange, setPriceRange] = useState([0, 1000]);
  const [sortBy, setSortBy] = useState('newest');
  const [showFilters, setShowFilters] = useState(false);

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

  // Build query parameters
  const buildQueryParams = () => {
    const params: any = {};
    if (searchQuery.trim()) params.search = searchQuery.trim();
    if (selectedCategory) params.category = selectedCategory;
    if (selectedGame) params.game = selectedGame;
    if (deliveryType) params.deliveryType = deliveryType;
    if (priceRange[0] > 0) params.priceMin = priceRange[0];
    if (priceRange[1] < 1000) params.priceMax = priceRange[1];
    
    return params;
  };

  const { data: products, isLoading: productsLoading, refetch } = useQuery({
    queryKey: ["/api/products", buildQueryParams()],
    enabled: isAuthenticated,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    refetch();
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('');
    setSelectedGame('');
    setDeliveryType('');
    setPriceRange([0, 1000]);
    setSortBy('newest');
  };

  const categories = [
    { value: 'accounts', label: 'Game Accounts' },
    { value: 'keys', label: 'Game Keys' },
    { value: 'gold', label: 'In-Game Gold' },
    { value: 'items', label: 'Skins & Items' },
    { value: 'services', label: 'Services' },
    { value: 'boosting', label: 'Boosting' },
  ];

  const games = [
    { value: 'valorant', label: 'Valorant' },
    { value: 'csgo', label: 'CS:GO' },
    { value: 'cs2', label: 'Counter-Strike 2' },
    { value: 'lol', label: 'League of Legends' },
    { value: 'dota2', label: 'Dota 2' },
    { value: 'overwatch', label: 'Overwatch' },
    { value: 'apex', label: 'Apex Legends' },
    { value: 'fortnite', label: 'Fortnite' },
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
      
      <div className="container mx-auto px-4 py-8">
        {/* Search and Filter Header */}
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
            {/* Search Bar */}
            <form onSubmit={handleSearch} className="flex-1 max-w-2xl">
              <div className="relative">
                <Input
                  type="text"
                  placeholder="Search for games, accounts, keys..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-4 pr-12"
                  data-testid="search-input"
                />
                <Button
                  type="submit"
                  size="sm"
                  variant="ghost"
                  className="absolute right-1 top-1/2 transform -translate-y-1/2 p-2"
                  data-testid="search-button"
                >
                  <Search className="w-4 h-4" />
                </Button>
              </div>
            </form>
            
            {/* Filter Toggle */}
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2"
              data-testid="filter-toggle"
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filters
            </Button>
          </div>

          {/* Filters Panel */}
          {showFilters && (
            <Card className="mt-4 p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Category Filter */}
                <div>
                  <label className="text-sm font-medium mb-2 block">Category</label>
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger data-testid="category-filter">
                      <SelectValue placeholder="All Categories" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All Categories</SelectItem>
                      {categories.map((cat) => (
                        <SelectItem key={cat.value} value={cat.value}>
                          {cat.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Game Filter */}
                <div>
                  <label className="text-sm font-medium mb-2 block">Game</label>
                  <Select value={selectedGame} onValueChange={setSelectedGame}>
                    <SelectTrigger data-testid="game-filter">
                      <SelectValue placeholder="All Games" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All Games</SelectItem>
                      {games.map((game) => (
                        <SelectItem key={game.value} value={game.value}>
                          {game.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Delivery Type Filter */}
                <div>
                  <label className="text-sm font-medium mb-2 block">Delivery</label>
                  <Select value={deliveryType} onValueChange={setDeliveryType}>
                    <SelectTrigger data-testid="delivery-filter">
                      <SelectValue placeholder="All Types" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All Types</SelectItem>
                      <SelectItem value="automatic">Auto Delivery</SelectItem>
                      <SelectItem value="manual">Manual Delivery</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Sort By */}
                <div>
                  <label className="text-sm font-medium mb-2 block">Sort By</label>
                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger data-testid="sort-filter">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="newest">Newest</SelectItem>
                      <SelectItem value="price-low">Price: Low to High</SelectItem>
                      <SelectItem value="price-high">Price: High to Low</SelectItem>
                      <SelectItem value="popular">Most Popular</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Price Range */}
              <div className="mt-4">
                <label className="text-sm font-medium mb-2 block">
                  Price Range: ${priceRange[0]} - ${priceRange[1]}
                </label>
                <Slider
                  value={priceRange}
                  onValueChange={setPriceRange}
                  max={1000}
                  step={10}
                  className="w-full"
                  data-testid="price-range-slider"
                />
              </div>

              {/* Filter Actions */}
              <div className="flex gap-2 mt-4">
                <Button onClick={() => refetch()} data-testid="apply-filters">
                  Apply Filters
                </Button>
                <Button variant="outline" onClick={clearFilters} data-testid="clear-filters">
                  Clear All
                </Button>
              </div>
            </Card>
          )}

          {/* Active Filters */}
          <div className="flex flex-wrap gap-2 mt-4">
            {searchQuery && (
              <Badge variant="secondary" className="flex items-center gap-1">
                Search: {searchQuery}
                <button onClick={() => setSearchQuery('')} className="ml-1">×</button>
              </Badge>
            )}
            {selectedCategory && (
              <Badge variant="secondary" className="flex items-center gap-1">
                Category: {categories.find(c => c.value === selectedCategory)?.label}
                <button onClick={() => setSelectedCategory('')} className="ml-1">×</button>
              </Badge>
            )}
            {selectedGame && (
              <Badge variant="secondary" className="flex items-center gap-1">
                Game: {games.find(g => g.value === selectedGame)?.label}
                <button onClick={() => setSelectedGame('')} className="ml-1">×</button>
              </Badge>
            )}
            {deliveryType && (
              <Badge variant="secondary" className="flex items-center gap-1">
                Delivery: {deliveryType === 'automatic' ? 'Auto' : 'Manual'}
                <button onClick={() => setDeliveryType('')} className="ml-1">×</button>
              </Badge>
            )}
          </div>
        </div>

        {/* Results */}
        <div className="mb-4">
          <p className="text-muted-foreground">
            {productsLoading ? 'Loading...' : `${products?.length || 0} products found`}
          </p>
        </div>

        {/* Products Grid */}
        {productsLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <Card key={i} className="p-4">
                <div className="animate-pulse">
                  <div className="w-full h-48 bg-muted rounded mb-4" />
                  <div className="h-4 bg-muted rounded mb-2" />
                  <div className="h-4 bg-muted rounded w-3/4" />
                </div>
              </Card>
            ))}
          </div>
        ) : products && products.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product: any) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold mb-2">No products found</h3>
            <p className="text-muted-foreground mb-4">
              Try adjusting your search criteria or filters
            </p>
            <Button onClick={clearFilters} data-testid="clear-filters-empty">
              Clear All Filters
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
