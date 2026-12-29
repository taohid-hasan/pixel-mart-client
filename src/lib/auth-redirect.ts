export function getDashboardPath(
  user?: { role?: string | null } | null,
): string {
  switch ((user?.role ?? "").toLowerCase()) {
    case "admin":
      return "/dashboard/admin";
    case "seller":
      return "/dashboard/seller";
    case "buyer":
    default:
      return "/dashboard/buyer";
  }
}

export function getProfilePath(
  user?: { role?: string | null } | null,
): string {
  const role = (user?.role ?? "buyer").toLowerCase();
  if (role === "seller") {
    return "/dashboard/seller/profile";
  }
  if (role === "admin") {
    return "/profile";
  }
  return "/dashboard/buyer/profile";
}

/**
 * Only allow in-app relative paths to avoid open redirects.
 */
export function getSafeRedirect(value?: string | null): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed.startsWith("/")) return null;
  if (trimmed.startsWith("//")) return null;
  if (trimmed.includes("\\")) return null;
  return trimmed;
}

export function getPostAuthPath(
  redirectParam: string | null | undefined,
  user?: { role?: string | null } | null,
): string {
  return getSafeRedirect(redirectParam) ?? getDashboardPath(user);
}

export function buildAuthHref(path: string, redirectParam?: string | null) {
  const redirect = getSafeRedirect(redirectParam);
  if (!redirect) return path;
  return `${path}?redirect=${encodeURIComponent(redirect)}`;
}
