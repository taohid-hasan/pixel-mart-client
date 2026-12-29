"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  ClipboardList,
  CreditCard,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  PackageCheck,
  ReceiptText,
  ShoppingBag,
  Star,
  Store,
  UserRound,
  Users,
  Wallet,
} from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import {
  getDashboardPath,
  getProfilePath,
  useAuth,
} from "@/components/providers/auth-provider";
import { cn } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

const ROLE_LABELS: Record<string, string> = {
  buyer: "Buyer",
  seller: "Seller",
  admin: "Admin",
};

const ROLE_MENUS: Record<string, NavSection[]> = {
  buyer: [
    {
      title: "Shopping",
      items: [
        {
          href: "/dashboard/buyer",
          label: "Overview",
          icon: LayoutDashboard,
        },
        {
          href: "/dashboard/buyer/purchases",
          label: "My Purchases",
          icon: Package,
        },
        {
          href: "/dashboard/buyer/reviews",
          label: "My Reviews",
          icon: MessageSquare,
        },
        { href: "/become-seller", label: "Become a Seller", icon: Store },
      ],
    },
    {
      title: "Account",
      items: [
        {
          href: "/dashboard/buyer/profile",
          label: "Profile",
          icon: UserRound,
        },
      ],
    },
  ],
  seller: [
    {
      title: "Seller",
      items: [
        { href: "/dashboard/seller", label: "Overview", icon: LayoutDashboard },
        { href: "/dashboard/seller/products", label: "My Products", icon: Package },
        { href: "/dashboard/seller/sales", label: "Sales", icon: ReceiptText },
        { href: "/dashboard/seller/earnings", label: "Earnings", icon: Wallet },
        {
          href: "/dashboard/seller/reviews",
          label: "Reviews",
          icon: MessageSquare,
        },
      ],
    },
    {
      title: "Account",
      items: [
        { href: "/dashboard/seller/profile", label: "Profile", icon: UserRound },
      ],
    },
  ],
  admin: [
    {
      title: "Administration",
      items: [
        { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
        { href: "/dashboard/admin/users", label: "Users", icon: Users },
        {
          href: "/dashboard/admin/sellers",
          label: "Seller Applications",
          icon: ClipboardList,
        },
        {
          href: "/dashboard/admin/products",
          label: "Product Approvals",
          icon: PackageCheck,
        },
        { href: "/dashboard/admin/orders", label: "Orders", icon: ReceiptText },
        { href: "/dashboard/admin/payments", label: "Payments", icon: CreditCard },
        { href: "/dashboard/admin/reviews", label: "Reviews", icon: Star },
      ],
    },
    {
      title: "Account",
      items: [{ href: "/profile", label: "Profile", icon: UserRound }],
    },
  ],
};

const OVERVIEW_PATHS = new Set([
  "/dashboard/buyer",
  "/dashboard/seller",
  "/dashboard/admin",
]);

const PAGE_TITLES: Record<string, string> = {
  "/dashboard/buyer": "Overview",
  "/dashboard/buyer/purchases": "My Purchases",
  "/dashboard/buyer/reviews": "My Reviews",
  "/dashboard/buyer/profile": "Profile",
  "/dashboard/seller": "Seller Dashboard",
  "/dashboard/seller/products": "My Products",
  "/dashboard/seller/products/add": "Add Product",
  "/dashboard/seller/sales": "Sales",
  "/dashboard/seller/earnings": "Earnings",
  "/dashboard/seller/reviews": "Reviews",
  "/dashboard/seller/profile": "Profile",
  "/dashboard/admin": "Admin Dashboard",
  "/dashboard/admin/users": "Users",
  "/dashboard/admin/sellers": "Seller Applications",
  "/dashboard/admin/products": "Product Approvals",
  "/dashboard/admin/orders": "Orders",
  "/dashboard/admin/payments": "Payments",
  "/dashboard/admin/reviews": "Reviews",
  "/profile": "Profile",
};

function normalizeRole(role?: string) {
  const value = (role ?? "buyer").toLowerCase();
  return value in ROLE_MENUS ? value : "buyer";
}

function getPageTitle(pathname: string) {
  if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname];
  if (/^\/dashboard\/seller\/products\/[^/]+\/edit$/.test(pathname)) return "Edit Product";
  if (/^\/dashboard\/seller\/products\/[^/]+$/.test(pathname)) return "Product Details";
  const match = Object.keys(PAGE_TITLES)
    .filter((path) => path !== "/" && pathname.startsWith(`${path}/`))
    .sort((a, b) => b.length - a.length)[0];
  return match ? PAGE_TITLES[match] : "Dashboard";
}

function isActive(pathname: string, href: string) {
  if (OVERVIEW_PATHS.has(href)) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function getInitials(name?: string) {
  if (!name) return "U";
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

function SidebarBody({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}) {
  const { user } = useAuth();
  const role = normalizeRole(user?.role);
  const sections = ROLE_MENUS[role] ?? ROLE_MENUS.buyer;

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-2 border-b px-4">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center gap-2 rounded-md font-heading text-lg font-semibold tracking-tight text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <ShoppingBag className="size-4" aria-hidden="true" />
          </span>
          PixelMart
        </Link>
      </div>

      <div className="px-4 pt-4">
        <Badge variant="secondary" className="capitalize">
          {ROLE_LABELS[role] ?? role} account
        </Badge>
      </div>

      <nav
        className="flex flex-1 flex-col gap-6 overflow-y-auto p-4"
        aria-label="Dashboard navigation"
      >
        {sections.map((section) => (
          <div key={section.title} className="flex flex-col gap-2">
            <p className="px-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {section.title}
            </p>
            <ul className="flex flex-col gap-1">
              {section.items.map((item) => {
                const active = isActive(pathname, item.href);
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                        active
                          ? "bg-accent text-accent-foreground"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground",
                      )}
                    >
                      <Icon className="size-4 shrink-0" aria-hidden="true" />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t p-4">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <Home className="size-4 shrink-0" aria-hidden="true" />
          Back to Store
        </Link>
      </div>
    </div>
  );
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, ready, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const role = normalizeRole(user?.role);
  const title = getPageTitle(pathname);
  const initials = getInitials(user?.name);

  if (!ready || !user) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Spinner className="size-6" aria-hidden="true" />
          <Skeleton className="h-4 w-32" />
          <span className="sr-only">
            {ready ? "Redirecting to login..." : "Loading dashboard..."}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full bg-muted/20">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r bg-background md:flex md:flex-col">
        <SidebarBody pathname={pathname} />
      </aside>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent
          side="left"
          className="w-72 gap-0 p-0 sm:max-w-xs"
        >
          <SheetHeader className="sr-only">
            <SheetTitle>Dashboard navigation</SheetTitle>
            <SheetDescription>Navigation for your account</SheetDescription>
          </SheetHeader>
          <SidebarBody
            pathname={pathname}
            onNavigate={() => setMobileOpen(false)}
          />
        </SheetContent>
      </Sheet>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 w-full items-center gap-3 border-b bg-background px-4 sm:px-6">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label="Open dashboard navigation"
            onClick={() => setMobileOpen(true)}
          >
            <Menu aria-hidden="true" />
          </Button>

          <h1 className="min-w-0 flex-1 truncate text-lg font-semibold sm:text-xl">
            {title}
          </h1>

          <ThemeToggle />

          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  className="h-10 gap-2 px-2"
                  aria-label="Open user menu"
                />
              }
            >
              <Avatar size="sm">
                {user.avatar ? (
                  <AvatarImage src={user.avatar} alt={user.name} />
                ) : null}
                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>
              <span className="hidden min-w-0 flex-col items-start text-left sm:flex">
                <span className="max-w-36 truncate text-sm font-medium leading-tight">
                  {user.name}
                </span>
                <span className="max-w-36 truncate text-xs font-normal leading-tight text-muted-foreground">
                  {user.email}
                </span>
              </span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuGroup>
                <DropdownMenuLabel>
                  <div className="flex flex-col gap-0.5">
                    <span className="truncate text-sm font-medium text-foreground">
                      {user.name}
                    </span>
                    <span className="truncate font-normal text-muted-foreground">
                      {user.email}
                    </span>
                    <Badge
                      variant="secondary"
                      className="mt-1 w-fit capitalize text-[10px]"
                    >
                      {ROLE_LABELS[role] ?? role}
                    </Badge>
                  </div>
                </DropdownMenuLabel>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem
                  onClick={() => router.push(getProfilePath(user))}
                >
                  <UserRound aria-hidden="true" />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => router.push(getDashboardPath(user))}
                >
                  <LayoutDashboard aria-hidden="true" />
                  Dashboard
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                onClick={() => void logout()}
              >
                <LogOut aria-hidden="true" />
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>

        <main className="w-full flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
