import type { v2 as cloudinary } from 'cloudinary';

export type CloudinaryClient = typeof cloudinary;

export type UploadTarget =
  | { type: 'user-avatar'; userId: string }
  | { type: 'blog-cover'; blogId: string }
  | { type: 'blog-media'; blogId: string }
  | { type: 'content-media'; contentId: string };

export interface UploadImageResult {
  publicId: string;
  url: string;
  width: number;
  height: number;
  format: string;
  bytes: number;
}

export type CloudinaryResourceType = 'image' | 'video';

export interface SignedUploadParams {
  clientId: string;
  uploadUrl: string;
  cloudName: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  folder: string;
  publicId: string;
  tags: string; // comma-separated for Cloudinary form data
  resourceType: CloudinaryResourceType;
}