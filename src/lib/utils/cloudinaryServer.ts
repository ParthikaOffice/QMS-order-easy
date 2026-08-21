import "server-only";
import { cloudinary } from "@/config/cloudinaryConfig";

export const deleteFromCloudinary = async (url: string) => {
  if (!url) {
    return { message: "URL is required" };
  }

  const publicId = url; 

  if (!publicId) {
    console.error("Error: No publicId provided");
    return { message: "Public ID is required" };
  }

  try {
    const result = await cloudinary.uploader.destroy(publicId);

    if (result.result === "ok") {
      return { message: "Image deleted successfully" };
    } else {
      return { message: "Image not found or already deleted" };
    }
  } catch (error) {
    console.error("Error deleting image:", error);
    return { message: "Failed to delete image" };
  }
};
