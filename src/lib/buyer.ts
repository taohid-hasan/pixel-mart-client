import type { Order } from "@/lib/marketplace-types";

export function isPaidOrderStatus(status: string | null | undefined) {
  const normalized = (status ?? "").toLowerCase();
  return normalized === "paid" || normalized === "completed";
}

export interface PurchasedProduct {
  productId: string;
  orderId: string;
  name: string;
  thumbnail: string | null;
  fileType: string;
  fileSize: number;
  purchasedAt: string | null;
}

/**
 * Derive unique purchased products from paid/completed orders, preserving the
 * newest-first order returned by the API.
 */
export function collectPurchasedProducts(orders: Order[]): PurchasedProduct[] {
  const productsById = new Map<string, PurchasedProduct>();

  for (const order of orders) {
    if (!isPaidOrderStatus(order.status)) continue;
    const items = Array.isArray(order.items) ? order.items : [];
    for (const item of items) {
      if (!item?.productId || productsById.has(item.productId)) continue;
      productsById.set(item.productId, {
        productId: item.productId,
        orderId: order.id,
        name: item.name,
        thumbnail: item.thumbnail ?? null,
        fileType: item.fileType,
        fileSize: item.fileSize,
        purchasedAt: order.paidAt ?? order.createdAt ?? null,
      });
    }
  }

  return Array.from(productsById.values());
}
