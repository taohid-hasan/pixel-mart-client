import { api } from "./client";

export type UploadPurpose = "productFile" | "thumbnail" | "previewImage";

interface UploadSignatureResponse {
  signature: string;
  timestamp: number;
  cloudName: string;
  apiKey: string;
  folder: string;
  publicId: string;
  key: string;
  resourceType: string;
  type: string;
  uploadUrl: string;
  validatedFileType: string;
  validatedFileSize: number;
}

interface SignatureEnvelope {
  success: boolean;
  message: string;
  data: UploadSignatureResponse;
}

export interface UploadedAsset {
  key: string;
  url?: string;
  fileType: string;
  fileSize: number;
  fileName: string;
}

function getFileType(file: File) {
  const parts = file.name.split(".");
  const ext = parts.length > 1 ? parts[parts.length - 1] : "";
  return (ext || file.type || "").trim().toLowerCase();
}

/**
 * Request a signed upload signature from the API, then upload the file
 * directly to Cloudinary from the browser.
 */
export async function uploadProductAsset(
  file: File,
  purpose: UploadPurpose,
): Promise<UploadedAsset> {
  const fileType = getFileType(file);
  if (!fileType) {
    throw new Error("Could not determine the file type.");
  }

  const signatureResponse = await api.post<SignatureEnvelope>(
    "/seller/products/upload-signature",
    {
      purpose,
      fileType,
      fileSize: file.size,
    },
  );
  const sig = signatureResponse.data;

  const formData = new FormData();
  formData.append("file", file);
  formData.append("api_key", sig.apiKey);
  formData.append("timestamp", String(sig.timestamp));
  formData.append("signature", sig.signature);
  formData.append("folder", sig.folder);
  formData.append("public_id", sig.publicId);
  if (purpose === "productFile") {
    formData.append("type", sig.type);
  }

  let response: Response;
  try {
    response = await fetch(sig.uploadUrl, {
      method: "POST",
      body: formData,
    });
  } catch {
    throw new Error("Could not reach the upload service. Please try again.");
  }

  const payload = (await response.json().catch(() => null)) as
    | { secure_url?: string; url?: string; error?: { message?: string } }
    | null;

  if (!response.ok) {
    throw new Error(
      payload?.error?.message ?? "Upload failed. Please try again.",
    );
  }

  if (purpose !== "productFile") {
    const url = payload?.secure_url ?? payload?.url;
    if (!url) {
      throw new Error("Upload succeeded but no image URL was returned.");
    }
    return {
      key: sig.key,
      url,
      fileType: sig.validatedFileType,
      fileSize: sig.validatedFileSize,
      fileName: file.name,
    };
  }

  return {
    key: sig.key,
    fileType: sig.validatedFileType,
    fileSize: sig.validatedFileSize,
    fileName: file.name,
  };
}
