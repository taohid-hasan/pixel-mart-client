"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ImagePlus,
  Paperclip,
  Plus,
  Save,
  Trash2,
  Upload,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { ProductStatusBadge } from "@/components/seller/product-status-badge";
import {
  api,
  ApiError,
  uploadProductAsset,
  type UploadedAsset,
} from "@/lib/api";
import { formatBytes } from "@/lib/format";
import type {
  ApiEnvelope,
  Category,
  SellerProduct,
} from "@/lib/product-types";

const ALLOWED_PRODUCT_EXTENSIONS = [
  ".zip",
  ".rar",
  ".7z",
  ".pdf",
  ".fig",
  ".sketch",
  ".psd",
  ".ai",
  ".svg",
  ".eps",
  ".pptx",
  ".ppt",
  ".key",
  ".epub",
  ".tar",
  ".gz",
  ".json",
  ".html",
  ".css",
  ".js",
  ".ts",
  ".md",
  ".txt",
  ".docx",
  ".xlsx",
];

const IMAGE_ACCEPT = "image/jpeg,image/png,image/webp,image/avif";

function isValidHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function parseTags(raw: string) {
  const seen = new Set<string>();
  const tags: string[] = [];
  for (const part of raw.split(",")) {
    const tag = part.trim().toLowerCase();
    if (!tag) continue;
    if (!seen.has(tag)) {
      seen.add(tag);
      tags.push(tag);
    }
  }
  return tags;
}

interface ProductFormProps {
  mode: "create" | "edit";
  productId?: string;
  initial?: SellerProduct;
}

export function ProductForm({ mode, productId, initial }: ProductFormProps) {
  const router = useRouter();

  const thumbnailInputRef = useRef<HTMLInputElement>(null);
  const previewInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState<string | null>(null);

  const [name, setName] = useState(initial?.name ?? "");
  const [category, setCategory] = useState(initial?.category.id ?? "");
  const [shortDescription, setShortDescription] = useState(
    initial?.shortDescription ?? "",
  );
  const [fullDescription, setFullDescription] = useState(
    initial?.fullDescription ?? "",
  );
  const [thumbnail, setThumbnail] = useState(initial?.thumbnail ?? "");
  const [previewImages, setPreviewImages] = useState<string[]>(
    initial?.previewImages ?? [],
  );
  const [price, setPrice] = useState(
    initial?.price !== undefined ? String(initial.price) : "",
  );
  const [discountPrice, setDiscountPrice] = useState(
    initial?.discountPrice !== null && initial?.discountPrice !== undefined
      ? String(initial.discountPrice)
      : "",
  );
  const [tagsInput, setTagsInput] = useState((initial?.tags ?? []).join(", "));
  const [uploadedFile, setUploadedFile] = useState<UploadedAsset | null>(null);

  const [uploadingThumbnail, setUploadingThumbnail] = useState(false);
  const [uploadingPreviews, setUploadingPreviews] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const loadCategories = useCallback(async () => {
    setCategoriesLoading(true);
    setCategoriesError(null);
    try {
      const response = await api.get<ApiEnvelope<Category[]>>("/categories");
      setCategories(response.data ?? []);
    } catch (error) {
      setCategoriesError(
        error instanceof ApiError
          ? error.message
          : "Could not load categories. Please try again.",
      );
    } finally {
      setCategoriesLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCategories();
  }, [loadCategories]);

  const categoryOptions = [...categories];
  if (
    initial?.category &&
    !categoryOptions.some((item) => item.id === initial.category.id)
  ) {
    categoryOptions.unshift(initial.category);
  }

  async function handleThumbnailUpload(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploadingThumbnail(true);
    try {
      const asset = await uploadProductAsset(file, "thumbnail");
      if (asset.url) setThumbnail(asset.url);
      setErrors((prev) => ({ ...prev, thumbnail: "" }));
      toast.add({
        title: "Thumbnail uploaded",
        description: "The thumbnail is ready.",
        type: "success",
      });
    } catch (error) {
      toast.add({
        title: "Upload failed",
        description: error instanceof Error ? error.message : "Please try again.",
        type: "error",
      });
    } finally {
      setUploadingThumbnail(false);
    }
  }

  async function handlePreviewUpload(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (files.length === 0) return;

    const remaining = 10 - previewImages.length;
    if (remaining <= 0) {
      toast.add({
        title: "Limit reached",
        description: "You can add up to 10 preview images.",
        type: "error",
      });
      return;
    }
    if (files.length > remaining) {
      toast.add({
        title: "Too many images",
        description: `You can add ${remaining} more preview image(s).`,
        type: "error",
      });
      return;
    }

    setUploadingPreviews(true);
    const uploaded: string[] = [];
    try {
      for (const file of files) {
        const asset = await uploadProductAsset(file, "previewImage");
        if (asset.url) uploaded.push(asset.url);
      }
      setPreviewImages((prev) => [...prev, ...uploaded]);
      toast.add({
        title: "Preview images uploaded",
        description: `${uploaded.length} image(s) added.`,
        type: "success",
      });
    } catch (error) {
      if (uploaded.length > 0) {
        setPreviewImages((prev) => [...prev, ...uploaded]);
      }
      toast.add({
        title: "Upload failed",
        description: error instanceof Error ? error.message : "Please try again.",
        type: "error",
      });
    } finally {
      setUploadingPreviews(false);
    }
  }

  async function handleProductFileUpload(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploadingFile(true);
    try {
      const asset = await uploadProductAsset(file, "productFile");
      setUploadedFile(asset);
      setErrors((prev) => ({ ...prev, productFile: "" }));
      toast.add({
        title: "File uploaded",
        description: `${asset.fileName} uploaded securely.`,
        type: "success",
      });
    } catch (error) {
      toast.add({
        title: "Upload failed",
        description: error instanceof Error ? error.message : "Please try again.",
        type: "error",
      });
    } finally {
      setUploadingFile(false);
    }
  }

  function validate() {
    const next: Record<string, string> = {};
    const trimmedName = name.trim();
    if (trimmedName.length < 2 || trimmedName.length > 150) {
      next.name = "Name must be between 2 and 150 characters.";
    }
    if (!category.trim()) {
      next.category = "Please select a category.";
    }
    if (
      shortDescription.trim().length < 5 ||
      shortDescription.trim().length > 300
    ) {
      next.shortDescription =
        "Short description must be between 5 and 300 characters.";
    }
    if (
      fullDescription.trim().length < 10 ||
      fullDescription.trim().length > 10000
    ) {
      next.fullDescription =
        "Full description must be between 10 and 10000 characters.";
    }
    if (!isValidHttpUrl(thumbnail.trim())) {
      next.thumbnail = "Thumbnail must be a valid http(s) URL.";
    }
    if (previewImages.length > 10) {
      next.previewImages = "You can add up to 10 preview images.";
    }
    if (previewImages.some((url) => !isValidHttpUrl(url))) {
      next.previewImages = "Preview images must be valid http(s) URLs.";
    }
    const priceNumber = Number(price);
    if (
      price.trim() === "" ||
      !Number.isFinite(priceNumber) ||
      priceNumber < 0 ||
      priceNumber > 1_000_000
    ) {
      next.price = "Price must be a number between 0 and 1,000,000.";
    }
    let discountNumber: number | null = null;
    if (discountPrice.trim() !== "") {
      discountNumber = Number(discountPrice);
      if (
        !Number.isFinite(discountNumber) ||
        discountNumber < 0 ||
        discountNumber > 1_000_000
      ) {
        next.discountPrice =
          "Discount price must be a number between 0 and 1,000,000.";
      } else if (
        next.price === undefined &&
        discountNumber >= priceNumber
      ) {
        next.discountPrice = "Discount price must be less than the price.";
      }
    }
    const parsedTags = parseTags(tagsInput);
    if (parsedTags.length > 15) {
      next.tags = "You can add up to 15 tags.";
    } else if (parsedTags.some((tag) => tag.length > 40)) {
      next.tags = "Each tag must be 40 characters or fewer.";
    }
    if (mode === "create" && !uploadedFile) {
      next.productFile = "Please upload the product file.";
    }
    return next;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate();
    const errorKeys = Object.keys(nextErrors);
    if (errorKeys.length > 0) {
      setErrors(nextErrors);
      toast.add({
        title: "Please fix the highlighted fields",
        description: nextErrors[errorKeys[0]],
        type: "error",
      });
      return;
    }
    setErrors({});

    const parsedTags = parseTags(tagsInput);
    const priceNumber = Number(price);
    const discountNumber =
      discountPrice.trim() === "" ? null : Number(discountPrice);

    setSubmitting(true);
    try {
      if (mode === "create") {
        if (!uploadedFile) return;
        await api.post<ApiEnvelope<SellerProduct>>("/seller/products", {
          name: name.trim(),
          category: category.trim(),
          shortDescription: shortDescription.trim(),
          fullDescription: fullDescription.trim(),
          thumbnail: thumbnail.trim(),
          previewImages,
          productFileKey: uploadedFile.key,
          price: priceNumber,
          discountPrice: discountNumber,
          tags: parsedTags,
          fileType: uploadedFile.fileType,
          fileSize: uploadedFile.fileSize,
        });
        toast.add({
          title: "Product submitted",
          description: "Your product is pending admin approval.",
          type: "success",
        });
        router.push("/dashboard/seller/products");
        router.refresh();
        return;
      }

      if (!initial || !productId) return;
      const payload: Record<string, unknown> = {};
      if (name.trim() !== initial.name) payload.name = name.trim();
      if (category.trim() !== initial.category.id) payload.category = category.trim();
      if (shortDescription.trim() !== initial.shortDescription) {
        payload.shortDescription = shortDescription.trim();
      }
      if (fullDescription.trim() !== initial.fullDescription) {
        payload.fullDescription = fullDescription.trim();
      }
      if (thumbnail.trim() !== initial.thumbnail) {
        payload.thumbnail = thumbnail.trim();
      }
      if (
        JSON.stringify(previewImages) !== JSON.stringify(initial.previewImages)
      ) {
        payload.previewImages = previewImages;
      }
      if (priceNumber !== initial.price) payload.price = priceNumber;
      if (discountNumber !== initial.discountPrice) {
        payload.discountPrice = discountNumber;
      }
      if (JSON.stringify(parsedTags) !== JSON.stringify(initial.tags)) {
        payload.tags = parsedTags;
      }
      if (uploadedFile) {
        payload.productFileKey = uploadedFile.key;
        payload.fileType = uploadedFile.fileType;
        payload.fileSize = uploadedFile.fileSize;
      }

      if (Object.keys(payload).length === 0) {
        toast.add({
          title: "No changes",
          description: "Update at least one field before saving.",
          type: "info",
        });
        return;
      }

      await api.patch<ApiEnvelope<SellerProduct>>(
        `/seller/products/${productId}`,
        payload,
      );
      toast.add({
        title: "Product updated",
        description: "Your changes have been saved.",
        type: "success",
      });
      router.push(`/dashboard/seller/products/${productId}`);
      router.refresh();
    } catch (error) {
      toast.add({
        title: mode === "create" ? "Could not add product" : "Could not update product",
        description:
          error instanceof ApiError
            ? error.message
            : "Something went wrong. Please try again.",
        type: "error",
      });
    } finally {
      setSubmitting(false);
    }
  }

  const busy =
    submitting ||
    uploadingThumbnail ||
    uploadingPreviews ||
    uploadingFile;

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6" noValidate>
      {initial?.status === "rejected" && initial.rejectionReason ? (
        <Alert variant="destructive">
          <AlertTitle>Rejected — fix and resubmit</AlertTitle>
          <AlertDescription>{initial.rejectionReason}</AlertDescription>
        </Alert>
      ) : null}
      {initial?.status === "approved" ? (
        <Alert>
          <AlertTitle>Product is live</AlertTitle>
          <AlertDescription>
            Important edits to this approved product will send it back for
            admin approval.
          </AlertDescription>
        </Alert>
      ) : null}
      {initial?.status === "archived" ? (
        <Alert variant="destructive">
          <AlertTitle>Product archived</AlertTitle>
          <AlertDescription>
            Archived products cannot be edited.
          </AlertDescription>
        </Alert>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>
            <h2 className="text-xl">Basic information</h2>
          </CardTitle>
          <CardDescription>
            Name your product and describe what buyers will get.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <Label htmlFor="product-name">Product name</Label>
            <Input
              id="product-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Ultimate UI Kit"
              maxLength={150}
              disabled={busy}
              aria-invalid={Boolean(errors.name)}
            />
            {errors.name ? (
              <p className="text-xs text-destructive">{errors.name}</p>
            ) : null}
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="product-category">Category</Label>
            {categoriesLoading ? (
              <div className="flex h-8 items-center gap-2 text-sm text-muted-foreground">
                <Spinner className="size-4" aria-hidden="true" />
                Loading categories...
              </div>
            ) : categoriesError ? (
              <Alert variant="destructive">
                <AlertDescription className="flex flex-col gap-2">
                  <span>{categoriesError}</span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="self-start"
                    onClick={() => void loadCategories()}
                  >
                    Retry
                  </Button>
                </AlertDescription>
              </Alert>
            ) : categoryOptions.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No active categories are available.
              </p>
            ) : (
              <Select
                value={category || null}
                onValueChange={(value) => {
                  setCategory((value as string) ?? "");
                  setErrors((prev) => ({ ...prev, category: "" }));
                }}
                disabled={busy}
              >
                <SelectTrigger
                  id="product-category"
                  className="w-full"
                  aria-invalid={Boolean(errors.category)}
                >
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  {categoryOptions.map((item) => (
                    <SelectItem key={item.id} value={item.id}>
                      {item.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            {errors.category ? (
              <p className="text-xs text-destructive">{errors.category}</p>
            ) : null}
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="product-short-description">Short description</Label>
            <Textarea
              id="product-short-description"
              value={shortDescription}
              onChange={(event) => setShortDescription(event.target.value)}
              placeholder="A one-line summary shown in listings"
              rows={2}
              maxLength={300}
              disabled={busy}
              aria-invalid={Boolean(errors.shortDescription)}
            />
            <div className="flex items-center justify-between gap-2">
              {errors.shortDescription ? (
                <p className="text-xs text-destructive">
                  {errors.shortDescription}
                </p>
              ) : (
                <span />
              )}
              <span className="text-xs text-muted-foreground">
                {shortDescription.length}/300
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="product-full-description">Full description</Label>
            <Textarea
              id="product-full-description"
              value={fullDescription}
              onChange={(event) => setFullDescription(event.target.value)}
              placeholder="Describe features, contents, and everything buyers need to know"
              rows={7}
              maxLength={10000}
              disabled={busy}
              aria-invalid={Boolean(errors.fullDescription)}
            />
            {errors.fullDescription ? (
              <p className="text-xs text-destructive">
                {errors.fullDescription}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="product-tags">Tags (optional)</Label>
            <Input
              id="product-tags"
              value={tagsInput}
              onChange={(event) => setTagsInput(event.target.value)}
              placeholder="design, template, ui"
              disabled={busy}
              aria-invalid={Boolean(errors.tags)}
            />
            <p className="text-xs text-muted-foreground">
              Comma-separated, up to 15 tags.
            </p>
            {errors.tags ? (
              <p className="text-xs text-destructive">{errors.tags}</p>
            ) : null}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>
            <h2 className="text-xl">Pricing</h2>
          </CardTitle>
          <CardDescription>
            Set the regular price and an optional discounted price.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label htmlFor="product-price">Price (USD)</Label>
            <Input
              id="product-price"
              type="number"
              min="0"
              max="1000000"
              step="0.01"
              inputMode="decimal"
              value={price}
              onChange={(event) => setPrice(event.target.value)}
              placeholder="0.00"
              disabled={busy}
              aria-invalid={Boolean(errors.price)}
            />
            {errors.price ? (
              <p className="text-xs text-destructive">{errors.price}</p>
            ) : null}
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="product-discount">Discount price (optional)</Label>
            <Input
              id="product-discount"
              type="number"
              min="0"
              max="1000000"
              step="0.01"
              inputMode="decimal"
              value={discountPrice}
              onChange={(event) => setDiscountPrice(event.target.value)}
              placeholder="0.00"
              disabled={busy}
              aria-invalid={Boolean(errors.discountPrice)}
            />
            {errors.discountPrice ? (
              <p className="text-xs text-destructive">{errors.discountPrice}</p>
            ) : null}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>
            <h2 className="text-xl">Images</h2>
          </CardTitle>
          <CardDescription>
            Upload a thumbnail and optional preview images, or paste image URLs.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <Label htmlFor="product-thumbnail">Thumbnail URL</Label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative flex-1">
                <ImagePlus
                  className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  id="product-thumbnail"
                  type="url"
                  value={thumbnail}
                  onChange={(event) => setThumbnail(event.target.value)}
                  placeholder="https://example.com/thumbnail.jpg"
                  disabled={busy}
                  className="pl-8"
                  aria-invalid={Boolean(errors.thumbnail)}
                />
              </div>
              <input
                ref={thumbnailInputRef}
                type="file"
                accept={IMAGE_ACCEPT}
                className="hidden"
                onChange={handleThumbnailUpload}
                disabled={busy}
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => thumbnailInputRef.current?.click()}
                disabled={busy}
              >
                {uploadingThumbnail ? (
                  <Spinner aria-hidden="true" />
                ) : (
                  <Upload aria-hidden="true" />
                )}
                {uploadingThumbnail ? "Uploading..." : "Upload"}
              </Button>
            </div>
            {errors.thumbnail ? (
              <p className="text-xs text-destructive">{errors.thumbnail}</p>
            ) : null}
            {thumbnail.trim() && isValidHttpUrl(thumbnail.trim()) ? (
              <div className="mt-1">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={thumbnail.trim()}
                  alt="Thumbnail preview"
                  className="h-28 w-40 rounded-lg border object-cover"
                />
              </div>
            ) : null}
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Label>Preview images (optional)</Label>
              <div>
                <input
                  ref={previewInputRef}
                  type="file"
                  accept={IMAGE_ACCEPT}
                  multiple
                  className="hidden"
                  onChange={handlePreviewUpload}
                  disabled={busy || previewImages.length >= 10}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => previewInputRef.current?.click()}
                  disabled={busy || previewImages.length >= 10}
                >
                  {uploadingPreviews ? (
                    <Spinner aria-hidden="true" />
                  ) : (
                    <Plus aria-hidden="true" />
                  )}
                  {uploadingPreviews ? "Uploading..." : "Add images"}
                </Button>
              </div>
            </div>
            {errors.previewImages ? (
              <p className="text-xs text-destructive">{errors.previewImages}</p>
            ) : null}
            {previewImages.length > 0 ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                {previewImages.map((url, index) => (
                  <div
                    key={`${url}-${index}`}
                    className="group relative overflow-hidden rounded-lg border"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={url}
                      alt={`Preview ${index + 1}`}
                      className="aspect-video w-full object-cover"
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon-sm"
                      aria-label={`Remove preview image ${index + 1}`}
                      className="absolute top-1.5 right-1.5"
                      onClick={() =>
                        setPreviewImages((prev) =>
                          prev.filter((_, i) => i !== index),
                        )
                      }
                      disabled={busy}
                    >
                      <Trash2 aria-hidden="true" />
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">
                No preview images added yet.
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>
            <h2 className="text-xl">Product file</h2>
          </CardTitle>
          <CardDescription>
            The downloadable file buyers receive after purchase. Stored
            securely and privately.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <input
            ref={fileInputRef}
            type="file"
            accept={ALLOWED_PRODUCT_EXTENSIONS.join(",")}
            className="hidden"
            onChange={handleProductFileUpload}
            disabled={busy}
          />
          <div className="flex flex-col gap-3 rounded-lg border border-dashed p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-start gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                <Paperclip className="size-4" aria-hidden="true" />
              </span>
              <div className="min-w-0 text-sm">
                {uploadedFile ? (
                  <>
                    <p className="truncate font-medium">
                      {uploadedFile.fileName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {uploadedFile.fileType.toUpperCase()} ·{" "}
                      {formatBytes(uploadedFile.fileSize)} · uploaded
                    </p>
                  </>
                ) : initial?.hasProductFile ? (
                  <>
                    <p className="font-medium">Current file is stored securely</p>
                    <p className="text-xs text-muted-foreground">
                      {initial.fileType?.toUpperCase()} ·{" "}
                      {formatBytes(initial.fileSize)} · upload a new file to
                      replace it
                    </p>
                  </>
                ) : (
                  <>
                    <p className="font-medium">No file uploaded yet</p>
                    <p className="text-xs text-muted-foreground">
                      ZIP, PDF, design, document, or archive files are supported.
                    </p>
                  </>
                )}
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              disabled={busy}
            >
              {uploadingFile ? (
                <Spinner aria-hidden="true" />
              ) : (
                <Upload aria-hidden="true" />
              )}
              {uploadingFile
                ? "Uploading..."
                : uploadedFile || initial?.hasProductFile
                  ? "Replace file"
                  : "Upload file"}
            </Button>
          </div>
          {errors.productFile ? (
            <p className="text-xs text-destructive">{errors.productFile}</p>
          ) : null}
          {initial?.status ? (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              Current status:
              <ProductStatusBadge status={initial.status} />
            </div>
          ) : null}
        </CardContent>
      </Card>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={busy}>
          {submitting ? <Spinner aria-hidden="true" /> : <Save aria-hidden="true" />}
          {submitting
            ? "Saving..."
            : mode === "create"
              ? "Submit product"
              : "Save changes"}
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={busy}
          onClick={() =>
            router.push(mode === "edit" && productId ? `/dashboard/seller/products/${productId}` : "/dashboard/seller/products")
          }
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
