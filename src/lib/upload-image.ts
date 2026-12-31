export const MAX_IMAGE_SIZE_MB = 10;

export function validateImageFile(file: File): string | null {
  if (!file.type.startsWith("image/")) {
    return "Please choose a valid image file (JPG, PNG, WEBP, or GIF).";
  }

  if (file.size > MAX_IMAGE_SIZE_MB * 1024 * 1024) {
    return `Image must be smaller than ${MAX_IMAGE_SIZE_MB} MB.`;
  }

  return null;
}

export async function uploadImageToImgBB(file: File): Promise<string> {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch("/api/upload-image", {
    method: "POST",
    body: formData,
  });

  const body = await res.json().catch(() => null);

  if (!res.ok || !body?.success || !body?.url) {
    throw new Error(body?.message || "Image upload failed. Please try again.");
  }

  return body.url as string;
}
