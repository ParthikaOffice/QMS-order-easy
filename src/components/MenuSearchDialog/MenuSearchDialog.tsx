"use client";
import { useState } from "react";
import { Search, ArrowUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { RatingDisplay } from "../ReviewDialog/RatingDisplay";
import Image from "next/image";
import Link from "next/link";
import { client } from "@/rpc";

const api = client.api.main.admin.outlet.search[":franchiseId"][":searchTerm"].$get;

interface MenuItem {
  id: string;
  name: string;
  price: number;
  description: string;
  image?: string;
  outletId: string;
  outletName: string;
  createdAt?: string | null;
  updatedAt?: string | null;
  fakePrice?: string;
}

interface MenuSearchDialogProps {
  isOpen: boolean;
  onClose: () => void;
  franchiseId: string;
  outletRatings: Record<string, { rating: number; count: number }>;
}

export function MenuSearchDialog({ isOpen, onClose, franchiseId, outletRatings }: MenuSearchDialogProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [results, setResults] = useState<MenuItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [sortBy, setSortBy] = useState<"price" | "rating">("price");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  const handleSearch = async () => {
    if (!searchTerm.trim()) return;

    setIsLoading(true);
    try {
      const response = await api({ param: { franchiseId, searchTerm } });
      const data = await response.json();
      if ("outletMenuItems" in data) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const menuItems: MenuItem[] = data.outletMenuItems.map((item:any) => ({
          id: item.menu.id,
          name: item.menu.name,
          price: parseFloat(item.menu.price),
          description: item.menu.description,
          image: item.menu.image,
          outletId: item.outlet.id,
          outletName: item.outlet.name,
          createdAt: item.menu.createdAt,
          updatedAt: item.menu.updatedAt,
          fakePrice: item.menu.fakePrice,
        }));
        setResults(menuItems);
      } else {
        console.error("Unexpected response structure:", data);
        setResults([]);
      }
    } catch (error) {
      console.error("Search failed:", error);
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleSort = (type: "price" | "rating") => {
    if (sortBy === type) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(type);
      setSortOrder("asc");
    }
  };

  const sortedResults = [...results].sort((a, b) => {
    if (sortBy === "price") {
      return sortOrder === "asc" ? a.price - b.price : b.price - a.price;
    } else {
      const ratingA = outletRatings[a.outletId]?.rating || 0;
      const ratingB = outletRatings[b.outletId]?.rating || 0;
      return sortOrder === "asc" ? ratingA - ratingB : ratingB - ratingA;
    }
  });

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Find Menu Items</DialogTitle>
          <DialogDescription>Search for menu items across all outlets</DialogDescription>
        </DialogHeader>

        <div className="flex gap-2 my-4">
          <Input
            placeholder="Search for burgers, pizza, etc."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            className="flex-1"
          />
          <Button onClick={handleSearch} disabled={isLoading}>
            <Search className="w-4 h-4 mr-2" />
            {isLoading ? "Searching..." : "Search"}
          </Button>
        </div>

        {results.length > 0 && (
          <div className="flex justify-end gap-2 mb-2">
            <Button variant="outline" size="sm" onClick={() => toggleSort("price")} className="text-xs">
              Price
              <ArrowUpDown
                className={`ml-1 h-3 w-3 ${sortBy === "price" ? "text-primary" : "text-muted-foreground"}`}
              />
            </Button>
            <Button variant="outline" size="sm" onClick={() => toggleSort("rating")} className="text-xs">
              Rating
              <ArrowUpDown
                className={`ml-1 h-3 w-3 ${sortBy === "rating" ? "text-primary" : "text-muted-foreground"}`}
              />
            </Button>
          </div>
        )}

        <div className="space-y-4">
          {isLoading ? (
            <div className="text-center py-8">Searching...</div>
          ) : sortedResults.length > 0 ? (
            sortedResults.map((item) => (
              <div
                key={`${item.outletId}-${item.id}`}
                className="flex gap-3 p-3 border rounded-lg hover:bg-muted/50 transition-colors"
              >
                <div className="relative w-16 h-16 rounded-md overflow-hidden flex-shrink-0">
                  <Image
                    src={item.image || "/placeholder.svg?height=64&width=64"}
                    alt={item.name}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-sm">{item.name}</h4>
                  <p className="text-xs text-muted-foreground line-clamp-1">{item.description}</p>
                  <div className="flex items-center justify-between mt-1">
                    <span className="font-semibold text-sm">₹{item.price}</span>
                    <div className="flex items-center gap-2">
                      <RatingDisplay
                        rating={outletRatings[item.outletId]?.rating || 0}
                        size="sm"
                        count={outletRatings[item.outletId]?.count || 0}
                      />
                    </div>
                  </div>
                </div>
                <div className="flex items-end">
                  <Link href={`/home/${franchiseId}/${item.outletId}/menu`}>
                    <Button variant="outline" size="sm">
                      View
                    </Button>
                  </Link>
                </div>
              </div>
            ))
          ) : searchTerm && !isLoading ? (
            <div className="text-center py-8 text-muted-foreground">No menu items found matching &rdquo;{searchTerm}&rdquo;</div>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}
