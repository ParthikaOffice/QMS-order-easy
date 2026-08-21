import { client } from "@/rpc";
import { useMutation } from "@tanstack/react-query";

const api = client.api.main.admin.menu[":menuId"][":url"].$delete;

export const useDelete = () => {
  return useMutation({
    mutationFn: async ({ menuId, url }: { menuId: string; url: string }) => {
      const extractPublicId = (url: string): string | null => {
        try {
          // Find "/upload/" in the URL
          const parts = url.split("/upload/");
          if (parts.length < 2) return null; // If no "/upload/", return null
      
          // Extract the public ID with extension
          const publicIdWithExtension = parts[1].split(".")[0];
      
          // Remove version prefix (if exists), e.g., "v1739275188/"
          const publicIdParts = publicIdWithExtension.split("/");
          if (publicIdParts[0].startsWith("v") && !isNaN(Number(publicIdParts[0].slice(1)))) {
            publicIdParts.shift(); // Remove version part
          }
      
          return publicIdParts.join("/");
        } catch (error) {
          console.error("Error extracting public ID:", error);
          return null;
        }
      };
      const publicId = extractPublicId(url);
      if (publicId) {
        url = publicId;
      }
      const encodedUrl = encodeURIComponent(url);
      const res = await api({ param: { menuId, url:encodedUrl } }); 
      const data = await res.json();
      return data; // Assuming res is already JSON
    },
  });
};

const api2 =  client.api.main.admin.outlet[":outletId"][":url"].$delete;
export const useDeleteoutlet = () => {
  return useMutation({
    mutationFn: async ({ outletId, url }: { outletId: string; url: string }) => {
      const extractPublicId = (url: string): string | null => {
        try {
          // Find "/upload/" in the URL
          const parts = url.split("/upload/");
          if (parts.length < 2) return null; // If no "/upload/", return null
      
          // Extract the public ID with extension
          const publicIdWithExtension = parts[1].split(".")[0];
      
          // Remove version prefix (if exists), e.g., "v1739275188/"
          const publicIdParts = publicIdWithExtension.split("/");
          if (publicIdParts[0].startsWith("v") && !isNaN(Number(publicIdParts[0].slice(1)))) {
            publicIdParts.shift(); // Remove version part
          }
      
          return publicIdParts.join("/");
        } catch (error) {
          console.error("Error extracting public ID:", error);
          return null;
        }
      };
      const publicId = extractPublicId(url);
      if (publicId) {
        url = publicId;
      }
      const encodedUrl = encodeURIComponent(url);
      const res = await api2({ param: { outletId, url:encodedUrl } }); 
      const data = await res.json();
      return data; // Assuming res is already JSON
    },
  });
};