import type { ApiEnvelope } from "@/lib/product-types";
import { api, ApiError } from "./client";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: string;
  status: string;
  phone: string | null;
  bio: string | null;
  emailVerified: boolean;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface UpdateProfileInput {
  name: string;
  image: string | null;
  phone: string | null;
  bio: string | null;
}

export async function getProfile(): Promise<UserProfile> {
  const response = await api.get<ApiEnvelope<UserProfile>>("/profile");
  if (!response.data) {
    throw new ApiError("Profile not found.", 404);
  }
  return response.data;
}

export async function updateProfile(
  input: UpdateProfileInput,
): Promise<UserProfile> {
  const response = await api.patch<ApiEnvelope<UserProfile>>(
    "/profile",
    input,
  );
  if (!response.data) {
    throw new ApiError("The profile could not be updated.", 500);
  }
  return response.data;
}
