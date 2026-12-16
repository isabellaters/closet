const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
];

const MAX_IMAGE_SIZE = 750 * 1024;

export function validateImage(image: File): void {
  if (!ALLOWED_IMAGE_TYPES.includes(image.type)) {
    throw new Error(
      "Only JPEG, PNG, WebP and AVIF images are allowed"
    );
  }

  if (image.size > MAX_IMAGE_SIZE) {
    throw new Error("Image must be smaller than 750 KB");
  }
}