"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { LayoutDashboard, LogOut, Menu, ShoppingBag, ShoppingCart, UserRound } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  getDashboardPath,
  getProfilePath,
  useAuth,
} from "@/components/providers/auth-provider";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Explore Products" },
  { href: "/recommendations", label: "AI Picks" },
  { href: "/become-seller", label: "Become a Seller" },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Navbar() {
  const pathname = usePathname();
  const { user, ready, logout } = useAuth();
  const [open, setOpen] = useState(false);

  const dashboardHref = getDashboardPath(user);
  const profileHref = getProfilePath(user);
  const isBuyer =
    Boolean(user) &&
    (user?.role ?? "buyer").toLowerCase() === "buyer";

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-md font-heading text-lg font-semibold tracking-tight text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <ShoppingBag className="size-4" aria-hidden="true" />
          </span>
          PixelMart
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {navLinks.map((link) => {
            const active = isActive(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-md px-3 py-2 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  active
                    ? "bg-accent text-accent-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <ThemeToggle />
          {ready && user ? (
            <>
              {isBuyer ? (
                <Button
                  variant="ghost"
                  size="sm"
                  render={<Link href="/cart" />}
                >
                  <ShoppingCart aria-hidden="true" />
                  Cart
                </Button>
              ) : null}
              <Button variant="ghost" size="sm" render={<Link href={profileHref} />}>
                <UserRound aria-hidden="true" />
                Profile
              </Button>
              <Button
                variant="ghost"
                size="sm"
                render={<Link href={dashboardHref} />}
              >
                <LayoutDashboard aria-hidden="true" />
                Dashboard
              </Button>
              <Button variant="outline" size="sm" onClick={logout}>
                <LogOut aria-hidden="true" />
                Logout
              </Button>
            </>
          ) : ready ? (
            <>
              <Button variant="ghost" size="sm" render={<Link href="/cart" />}>
                <ShoppingCart aria-hidden="true" />
                Cart
              </Button>
              <Button variant="ghost" size="sm" render={<Link href="/login" />}>
                Login
              </Button>
              <Button size="sm" render={<Link href="/register" />}>
                Register
              </Button>
            </>
          ) : null}
        </div>

        <div className="flex items-center gap-1 md:hidden">
          <ThemeToggle />
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  className="md:hidden"
                  aria-label="Open navigation menu"
                />
              }
            >
              <Menu aria-hidden="true" />
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <SheetHeader>
                <SheetTitle>PixelMart</SheetTitle>
                <SheetDescription className="sr-only">
                  Site navigation
                </SheetDescription>
              </SheetHeader>
              <nav className="flex flex-col gap-1 px-4" aria-label="Mobile">
                {navLinks.map((link) => {
                  const active = isActive(pathname, link.href);
                  return (
                    <SheetClose
                      key={link.href}
                      render={
                        <Link
                          href={link.href}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "rounded-md px-3 py-2 text-sm font-medium transition-colors",
                            active
                              ? "bg-accent text-accent-foreground"
                              : "text-muted-foreground hover:bg-muted hover:text-foreground",
                          )}
                        />
                      }
                    >
                      {link.label}
                    </SheetClose>
                  );
                })}
              </nav>
              <div className="mt-auto flex flex-col gap-2 border-t p-4">
                {ready && user ? (
                  <>
                    <p className="truncate text-sm text-muted-foreground">
                      Signed in as{" "}
                      <span className="font-medium text-foreground">
                        {user.name}
                      </span>
                    </p>
                    {isBuyer ? (
                      <SheetClose
                        render={
                          <Button
                            variant="ghost"
                            className="w-full"
                            render={<Link href="/cart" />}
                          />
                        }
                      >
                        <ShoppingCart aria-hidden="true" />
                        Cart
                      </SheetClose>
                    ) : null}
                    <SheetClose
                      render={
                        <Button
                          variant="ghost"
                          className="w-full"
                          render={<Link href={profileHref} />}
                        />
                      }
                    >
                      <UserRound aria-hidden="true" />
                      Profile
                    </SheetClose>
                    <SheetClose
                      render={
                        <Button
                          variant="outline"
                          className="w-full"
                          render={<Link href={dashboardHref} />}
                        />
                      }
                    >
                      <LayoutDashboard aria-hidden="true" />
                      Dashboard
                    </SheetClose>
                    <Button
                      variant="secondary"
                      className="w-full"
                      onClick={() => {
                        setOpen(false);
                        logout();
                      }}
                    >
                      <LogOut aria-hidden="true" />
                      Logout
                    </Button>
                  </>
                ) : ready ? (
                  <>
                    <SheetClose
                      render={
                        <Button
                          variant="ghost"
                          className="w-full"
                          render={<Link href="/cart" />}
                        />
                      }
                    >
                      <ShoppingCart aria-hidden="true" />
                      Cart
                    </SheetClose>
                    <SheetClose
                      render={
                        <Button
                          variant="outline"
                          className="w-full"
                          render={<Link href="/login" />}
                        />
                      }
                    >
                      Login
                    </SheetClose>
                    <SheetClose
                      render={
                        <Button
                          className="w-full"
                          render={<Link href="/register" />}
                        />
                      }
                    >
                      Register
                    </SheetClose>
                  </>
                ) : null}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
