const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];

export async function uploadImageToImgBB(file: File): Promise<string> {
  if (!ACCEPTED_TYPES.includes(file.type)) {
    throw new Error("Please upload a JPG, PNG, WEBP, or GIF image.");
  }
  if (file.size > MAX_FILE_SIZE) {
    throw new Error("Image must be 5 MB or smaller.");
  }

  const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
  if (!apiKey) {
    throw new Error(
      "Image upload is not configured. Paste an image link instead.",
    );
  }

  const formData = new FormData();
  formData.append("image", file);

  let response: Response;
  try {
    response = await fetch(
      `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
      { method: "POST", body: formData },
    );
  } catch {
    throw new Error("Could not reach the image server. Please try again.");
  }

  const payload = (await response.json().catch(() => null)) as
    | { success?: boolean; data?: { url?: string; display_url?: string }; error?: { message?: string } }
    | null;

  if (!response.ok || !payload?.success) {
    throw new Error(
      payload?.error?.message ?? "Image upload failed. Please try again.",
    );
  }

  const url = payload.data?.display_url ?? payload.data?.url;
  if (!url) {
    throw new Error("Image upload returned no URL.");
  }
  return url;
}
