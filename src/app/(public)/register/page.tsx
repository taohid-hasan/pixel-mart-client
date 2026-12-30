"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useRef, useState } from "react";
import {
  Check,
  Eye,
  EyeOff,
  ImagePlus,
  Upload,
  UserPlus,
  X,
} from "lucide-react";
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
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { GoogleAuthButton } from "@/components/auth/google-auth-button";
import { Logo } from "@/components/layout/logo";
import { authClient } from "@/lib/auth-client";
import {
  buildAuthHref,
  getPostAuthPath,
  getSafeRedirect,
} from "@/lib/auth-redirect";
import {
  isValidEmail,
  isValidImageUrl,
  isPasswordValid,
  PASSWORD_RULES,
} from "@/lib/auth-validation";
import { uploadImageToImgBB } from "@/lib/api";
import { cn } from "@/lib/utils";

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectParam = searchParams.get("redirect") ?? searchParams.get("next");

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [image, setImage] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const safeRedirect = getSafeRedirect(redirectParam);
  const googleCallback = `/auth/callback${
    safeRedirect ? `?redirect=${encodeURIComponent(safeRedirect)}` : ""
  }`;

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
        description: "Your profile photo has been uploaded.",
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

    if (name.trim().length < 2) {
      toast.add({
        title: "Invalid name",
        description: "Please enter your full name.",
        type: "error",
      });
      return;
    }
    if (!isValidEmail(email)) {
      toast.add({
        title: "Invalid email",
        description: "Please enter a valid email address.",
        type: "error",
      });
      return;
    }
    if (image.trim() && !isValidImageUrl(image.trim())) {
      toast.add({
        title: "Invalid photo link",
        description: "Photo link must start with http:// or https://.",
        type: "error",
      });
      return;
    }
    if (!isPasswordValid(password)) {
      toast.add({
        title: "Weak password",
        description:
          "Password must be at least 6 characters with one uppercase and one lowercase letter.",
        type: "error",
      });
      return;
    }

    setSubmitting(true);
    try {
      const { data, error } = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
        image: image.trim() || undefined,
      });

      if (error) {
        toast.add({
          title: "Registration failed",
          description: error.message ?? "Could not create your account.",
          type: "error",
        });
        return;
      }

      const role =
        (data?.user as { role?: string } | undefined)?.role ?? "buyer";
      const destination = getPostAuthPath(redirectParam, { role });
      toast.add({
        title: "Account created",
        description: "Welcome to PixelMart!",
        type: "success",
      });
      router.push(destination);
      router.refresh();
    } catch {
      toast.add({
        title: "Registration failed",
        description: "Something went wrong. Please try again.",
        type: "error",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-6">
      <Logo className="mx-auto" />
      <Card>
        <CardHeader className="text-center">
          <CardTitle>
            <h1 className="text-2xl">Create your account</h1>
          </CardTitle>
          <CardDescription>
            Join PixelMart to shop, track orders, and more.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          <GoogleAuthButton
            label="Sign up with Google"
            callbackURL={googleCallback}
          />

          <div className="flex items-center gap-3">
            <Separator className="flex-1" />
            <span className="text-xs uppercase text-muted-foreground">
              or
            </span>
            <Separator className="flex-1" />
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
            <div className="flex flex-col gap-2">
              <Label htmlFor="register-name">Name</Label>
              <Input
                id="register-name"
                type="text"
                autoComplete="name"
                placeholder="Your full name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                disabled={submitting}
                required
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="register-email">Email</Label>
              <Input
                id="register-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                disabled={submitting}
                required
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="register-photo">Photo link (optional)</Label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <ImagePlus
                    className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <Input
                    id="register-photo"
                    type="url"
                    inputMode="url"
                    placeholder="https://example.com/photo.jpg"
                    value={image}
                    onChange={(event) => setImage(event.target.value)}
                    disabled={submitting || uploading}
                    className="pl-8"
                  />
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  className="hidden"
                  onChange={handleFileChange}
                  disabled={submitting || uploading}
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={submitting || uploading}
                >
                  {uploading ? (
                    <Spinner aria-hidden="true" />
                  ) : (
                    <Upload aria-hidden="true" />
                  )}
                  <span className="hidden sm:inline">
                    {uploading ? "Uploading..." : "Upload"}
                  </span>
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Paste an image URL or upload an image (max 5 MB).
              </p>
            </div>

            {image.trim() && isValidImageUrl(image.trim()) ? (
              <div className="flex items-center gap-3 rounded-lg border p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image.trim()}
                  alt="Profile preview"
                  className="size-12 rounded-full border object-cover"
                />
                <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">
                  {image.trim()}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Remove photo"
                  onClick={() => setImage("")}
                >
                  <X aria-hidden="true" />
                </Button>
              </div>
            ) : null}

            <div className="flex flex-col gap-2">
              <Label htmlFor="register-password">Password</Label>
              <div className="relative">
                <Input
                  id="register-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Create a password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  disabled={submitting}
                  className="pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-0 flex w-9 items-center justify-center rounded-r-lg text-muted-foreground transition-colors hover:text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  {showPassword ? (
                    <EyeOff className="size-4" aria-hidden="true" />
                  ) : (
                    <Eye className="size-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              <ul className="flex flex-col gap-1" aria-live="polite">
                {PASSWORD_RULES.map((rule) => {
                  const passed = rule.test(password);
                  return (
                    <li
                      key={rule.key}
                      className={cn(
                        "flex items-center gap-2 text-xs",
                        passed
                          ? "text-success-accent"
                          : "text-muted-foreground",
                      )}
                    >
                      {passed ? (
                        <Check className="size-3.5" aria-hidden="true" />
                      ) : (
                        <X className="size-3.5" aria-hidden="true" />
                      )}
                      {rule.label}
                    </li>
                  );
                })}
              </ul>
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={submitting || uploading}
            >
              <UserPlus aria-hidden="true" />
              {submitting ? "Creating account..." : "Register"}
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link
              href={buildAuthHref("/login", redirectParam)}
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              Login
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export default function Page() {
  return (
    <div className="px-4 py-12 sm:px-6">
      <Suspense
        fallback={
          <p className="text-center text-sm text-muted-foreground">Loading...</p>
        }
      >
        <RegisterForm />
      </Suspense>
    </div>
  );
}
