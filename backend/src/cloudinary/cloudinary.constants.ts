export const CLOUDINARY = Symbol('CLOUDINARY');

export const CLOUDINARY_ROOT_FOLDER = 'dino-blogs';
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_IMAGE_FORMATS = ['jpg', 'jpeg', 'png', 'webp', 'avif'] as const;