import { env } from "./env";

/**
 * Cloudinary/media config.
 * Keep media-provider setup isolated so it can be swapped (S3, Cloudinary, etc.).
 */
export const cloudinaryConfig = {
  cloudName: env.CLOUDINARY_CLOUD_NAME,
  apiKey: env.CLOUDINARY_API_KEY,
  apiSecret: env.CLOUDINARY_API_SECRET,
};
