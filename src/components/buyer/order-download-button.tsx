"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { ApiError, downloadPurchasedProduct } from "@/lib/api";

interface OrderDownloadButtonProps {
  orderId: string;
  productId: string;
  productName: string;
  className?: string;
}

export function OrderDownloadButton({
  orderId,
  productId,
  productName,
  className,
}: OrderDownloadButtonProps) {
  const [downloading, setDownloading] = useState(false);

  async function handleDownload() {
    if (downloading) return;
    setDownloading(true);
    try {
      const result = await downloadPurchasedProduct(orderId, productId);
      const link = document.createElement("a");
      link.href = result.downloadUrl;
      link.download = result.name || productName || "download";
      link.target = "_blank";
      link.rel = "noopener";
      link.style.display = "none";
      document.body.appendChild(link);
      link.click();
      link.remove();

      const minutes = Math.max(
        1,
        Math.round((result.expiresInSeconds || 300) / 60),
      );
      toast.add({
        title: "Download started",
        description: `Your link for ${result.name || productName} expires in ${minutes} ${minutes === 1 ? "minute" : "minutes"}.`,
        type: "success",
      });
    } catch (err) {
      toast.add({
        title: "Download failed",
        description:
          err instanceof ApiError
            ? err.message
            : "Could not start the download. Please try again.",
        type: "error",
      });
    } finally {
      setDownloading(false);
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className={className}
      disabled={downloading}
      onClick={() => void handleDownload()}
    >
      {downloading ? (
        <Spinner aria-hidden="true" />
      ) : (
        <Download aria-hidden="true" />
      )}
      {downloading ? "Preparing..." : "Download"}
    </Button>
  );
}
