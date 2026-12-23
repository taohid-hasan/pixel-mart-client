"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlus, RefreshCw, Save, Upload, UserRound, X } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { useAuth } from "@/components/providers/auth-provider";
import { api, ApiError, uploadImageToImgBB } from "@/lib/api";
import { isValidImageUrl } from "@/lib/auth-validation";

interface Profile {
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

interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
}

function formatDate(value: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default function ProfilePage() {
  const { refetch } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  async function loadProfile() {
    setLoading(true);
    setLoadError(null);
    try {
      const response = await api.get<ApiEnvelope<Profile>>("/profile");
      const data = response.data;
      setProfile(data);
      setName(data.name ?? "");
      setImage(data.image ?? "");
      setPhone(data.phone ?? "");
      setBio(data.bio ?? "");
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : "Could not load your profile. Please try again.";
      setLoadError(message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadProfile();
  }, []);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setUploading(true);
    try {
      const url = await uploadImageToImgBB(file);
      setImage(url);
      toast.add({
        title: "Photo uploaded",
        description: "Click Save changes to update your profile.",
        type: "success",
      });
    } catch (error) {
      toast.add({
        title: "Upload failed",
        description:
          error instanceof Error ? error.message : "Please try again.",
        type: "error",
      });
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedName = name.trim();
    const trimmedImage = image.trim();
    const trimmedPhone = phone.trim();
    const trimmedBio = bio.trim();

    if (trimmedName.length < 1) {
      toast.add({
        title: "Name required",
        description: "Please enter your name.",
        type: "error",
      });
      return;
    }
    if (trimmedName.length > 100) {
      toast.add({
        title: "Name too long",
        description: "Name must be 100 characters or fewer.",
        type: "error",
      });
      return;
    }
    if (trimmedImage && !isValidImageUrl(trimmedImage)) {
      toast.add({
        title: "Invalid photo link",
        description: "Photo link must start with http:// or https://.",
        type: "error",
      });
      return;
    }
    if (trimmedPhone.length > 30) {
      toast.add({
        title: "Phone too long",
        description: "Phone must be 30 characters or fewer.",
        type: "error",
      });
      return;
    }
    if (trimmedBio.length > 500) {
      toast.add({
        title: "Bio too long",
        description: "Bio must be 500 characters or fewer.",
        type: "error",
      });
      return;
    }

    setSaving(true);
    try {
      const response = await api.patch<ApiEnvelope<Profile>>("/profile", {
        name: trimmedName,
        image: trimmedImage || null,
        phone: trimmedPhone || null,
        bio: trimmedBio || null,
      });
      const updated = response.data;
      setProfile(updated);
      setName(updated.name ?? "");
      setImage(updated.image ?? "");
      setPhone(updated.phone ?? "");
      setBio(updated.bio ?? "");
      await refetch();
      toast.add({
        title: "Profile updated",
        description: "Your changes have been saved.",
        type: "success",
      });
    } catch (error) {
      toast.add({
        title: "Update failed",
        description:
          error instanceof ApiError
            ? error.message
            : "Could not update your profile. Please try again.",
        type: "error",
      });
    } finally {
      setSaving(false);
    }
  }

  const imagePreview = image.trim() && isValidImageUrl(image.trim()) ? image.trim() : null;

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <h1>My Profile</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          View and update your personal information.
        </p>
      </div>

      {loading ? (
        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-40" />
              <Skeleton className="h-4 w-64" />
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-24 w-full" />
            </CardContent>
          </Card>
        </div>
      ) : loadError || !profile ? (
        <Alert variant="destructive">
          <AlertTitle>Could not load profile</AlertTitle>
          <AlertDescription className="flex flex-col gap-3">
            <span>{loadError ?? "Profile not found."}</span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="self-start"
              onClick={() => void loadProfile()}
            >
              <RefreshCw aria-hidden="true" />
              Try again
            </Button>
          </AlertDescription>
        </Alert>
      ) : (
        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-4">
                {imagePreview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={imagePreview}
                    alt={profile.name}
                    className="size-16 rounded-full border object-cover"
                  />
                ) : (
                  <span className="flex size-16 items-center justify-center rounded-full bg-muted text-muted-foreground">
                    <UserRound className="size-7" aria-hidden="true" />
                  </span>
                )}
                <div className="min-w-0">
                  <CardTitle>
                    <h2 className="truncate text-xl">{profile.name}</h2>
                  </CardTitle>
                  <CardDescription className="truncate">
                    {profile.email}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <Badge variant="secondary" className="capitalize">
                {profile.role}
              </Badge>
              <Badge
                variant={profile.status === "active" ? "outline" : "destructive"}
                className="capitalize"
              >
                {profile.status}
              </Badge>
              <span className="text-xs">
                Member since {formatDate(profile.createdAt)}
              </span>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>
                <h2 className="text-xl">Edit profile</h2>
              </CardTitle>
              <CardDescription>
                Update your name, photo, phone number, and bio.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="profile-email">Email</Label>
                  <Input
                    id="profile-email"
                    type="email"
                    value={profile.email}
                    disabled
                    readOnly
                  />
                  <p className="text-xs text-muted-foreground">
                    Your email address cannot be changed.
                  </p>
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="profile-name">Name</Label>
                  <Input
                    id="profile-name"
                    type="text"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    disabled={saving}
                    maxLength={100}
                    required
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="profile-image">Photo link</Label>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <div className="relative flex-1">
                      <ImagePlus
                        className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
                        aria-hidden="true"
                      />
                      <Input
                        id="profile-image"
                        type="url"
                        inputMode="url"
                        placeholder="https://example.com/photo.jpg"
                        value={image}
                        onChange={(event) => setImage(event.target.value)}
                        disabled={saving || uploading}
                        className="pl-8"
                      />
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      className="hidden"
                      onChange={handleFileChange}
                      disabled={saving || uploading}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={saving || uploading}
                    >
                      {uploading ? (
                        <Spinner aria-hidden="true" />
                      ) : (
                        <Upload aria-hidden="true" />
                      )}
                      {uploading ? "Uploading..." : "Upload"}
                    </Button>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="profile-phone">Phone (optional)</Label>
                  <Input
                    id="profile-phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="+1 (555) 123-4567"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    disabled={saving}
                    maxLength={30}
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="profile-bio">Bio (optional)</Label>
                  <Textarea
                    id="profile-bio"
                    placeholder="Tell us a little about yourself"
                    value={bio}
                    onChange={(event) => setBio(event.target.value)}
                    disabled={saving}
                    maxLength={500}
                    rows={4}
                  />
                  <p className="self-end text-xs text-muted-foreground">
                    {bio.length}/500
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button type="submit" disabled={saving || uploading}>
                    {saving ? (
                      <Spinner aria-hidden="true" />
                    ) : (
                      <Save aria-hidden="true" />
                    )}
                    {saving ? "Saving..." : "Save changes"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={saving || uploading}
                    onClick={() => {
                      setName(profile.name ?? "");
                      setImage(profile.image ?? "");
                      setPhone(profile.phone ?? "");
                      setBio(profile.bio ?? "");
                    }}
                  >
                    <X aria-hidden="true" />
                    Reset
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
