export const PROFILE_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const PROFILE_PHOTO_MAX_BYTES = 5 * 1024 * 1024;
export const PROFILE_PHOTO_STORAGE_PREFIX = "data:image/webp;base64,";

export function profilePhotoUrl(userId: number, updatedAt: Date) {
  return `/api/auth/photo?v=${userId}-${updatedAt.getTime()}`;
}
