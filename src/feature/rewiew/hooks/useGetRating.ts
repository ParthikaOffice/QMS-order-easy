import { client } from "@/rpc";
import { useQuery } from "@tanstack/react-query";

const api = client.api.main.user.review.$get;

const fetchRatings = async (): Promise<Record<string, { rating: number; count: number }>> => {
  const response = await api();
  
  // Check for a failed response
  if (!response.ok) {
    throw new Error(`HTTP error! Status: ${response.status}`);
  }

  const data = await response.json();

  // Validate if data is an array and map it properly
  if (!Array.isArray(data)) {
    throw new Error("Invalid data format: Expected an array");
  }

  return data.reduce<Record<string, { rating: number; count: number }>>(
    (acc, item) => {
      if (item.outletId && item.rating !== undefined && item.count !== undefined) {
        acc[item.outletId] = {
          rating: Number(item.rating), // Ensure conversion to number
          count: Number(item.count),   // Ensure conversion to number
        };
      }
      return acc;
    },
    {}
  );
};

const useRatings = () => {
  return useQuery({
    queryKey: ["ratings"],
    queryFn: fetchRatings, // No need to wrap in async when it's already async
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes (optional, improves performance)
  });
};

export default useRatings;
