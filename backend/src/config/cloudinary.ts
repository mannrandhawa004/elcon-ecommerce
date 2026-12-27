import { env } from "./env.js";

/**
 * Cloudinary/media config.
 * Keep media-provider setup isolated so it can be swapped (S3, Cloudinary, etc.).
 */
export const cloudinaryConfig = env.cloudinary;
