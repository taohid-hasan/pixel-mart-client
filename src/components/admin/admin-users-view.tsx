"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Check,
  MoreHorizontal,
  RefreshCw,
  Search,
  SearchX,
  UserCheck,
  UserX,
  Users,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "@/components/ui/toast";
import { useAuth } from "@/components/providers/auth-provider";
import {
  ApiError,
  blockAdminUser,
  getAdminUsers,
  unblockAdminUser,
  updateAdminUserRole,
  type AdminRole,
  type AdminUser,
  type AdminUserListMeta,
  type AdminUserStatus,
} from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/format";

const PAGE_SIZE = 10;

const ROLE_LABELS: Record<string, string> = {
  buyer: "Buyer",
  seller: "Seller",
  admin: "Admin",
};

const ROLE_BADGE_VARIANTS: Record<
  string,
  "default" | "secondary" | "outline"
> = {
  admin: "default",
  seller: "secondary",
  buyer: "outline",
};

const ROLE_OPTIONS: { value: AdminRole; label: string }[] = [
  { value: "buyer", label: "Buyer" },
  { value: "seller", label: "Seller" },
  { value: "admin", label: "Admin" },
];

const ROLE_FILTERS = [
  { value: "all", label: "All roles" },
  ...ROLE_OPTIONS,
];

const STATUS_FILTERS: { value: string; label: string }[] = [
  { value: "all", label: "All statuses" },
  { value: "active", label: "Active" },
  { value: "blocked", label: "Blocked" },
];

function getUserName(user: AdminUser) {
  return user.name?.trim() || "Unnamed user";
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function UsersTableSkeleton() {
  return (
    <Card aria-busy="true" aria-label="Loading users">
      <CardHeader>
        <div className="flex flex-col gap-2">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-3.5 w-64" />
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="flex items-center justify-between gap-4"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <Skeleton className="size-8 shrink-0 rounded-full" />
              <div className="flex min-w-0 flex-col gap-1.5">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-44 max-w-full" />
              </div>
            </div>
            <Skeleton className="hidden h-5 w-16 rounded-full sm:block" />
            <Skeleton className="hidden h-5 w-16 rounded-full md:block" />
            <Skeleton className="size-7 rounded-lg" />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

export function AdminUsersView() {
  const { user: currentUser } = useAuth();
  const currentUserId = currentUser?.id ?? null;

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [meta, setMeta] = useState<AdminUserListMeta>({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);

  const [roleUpdatingId, setRoleUpdatingId] = useState<string | null>(null);
  const [statusTarget, setStatusTarget] = useState<AdminUser | null>(null);
  const [statusSaving, setStatusSaving] = useState(false);

  const requestIdRef = useRef(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadUsers = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    setLoading(true);
    setError(null);
    try {
      const result = await getAdminUsers({
        page,
        limit: PAGE_SIZE,
        search: debouncedSearch || undefined,
        role:
          roleFilter === "all" ? undefined : (roleFilter as AdminRole),
        status:
          statusFilter === "all"
            ? undefined
            : (statusFilter as AdminUserStatus),
      });
      if (requestId !== requestIdRef.current) return;

      if (
        result.items.length === 0 &&
        page > 1 &&
        result.meta.totalPages < page
      ) {
        setPage(result.meta.totalPages);
        return;
      }

      setUsers(result.items);
      setMeta(result.meta);
    } catch (err) {
      if (requestId !== requestIdRef.current) return;
      setError(
        err instanceof ApiError
          ? err.message
          : "Could not load users. Please try again.",
      );
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [page, debouncedSearch, roleFilter, statusFilter]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers, refreshKey]);

  const hasFilters =
    searchInput.trim() !== "" ||
    debouncedSearch !== "" ||
    roleFilter !== "all" ||
    statusFilter !== "all";

  function clearFilters() {
    setSearchInput("");
    setDebouncedSearch("");
    setRoleFilter("all");
    setStatusFilter("all");
    setPage(1);
  }

  function applyUserUpdate(updated: AdminUser) {
    const matchesRole =
      roleFilter === "all" || roleFilter === updated.role;
    const matchesStatus =
      statusFilter === "all" || statusFilter === updated.status;
    if (matchesRole && matchesStatus) {
      setUsers((previous) =>
        previous.map((item) =>
          item.id === updated.id ? { ...item, ...updated } : item,
        ),
      );
    } else {
      setRefreshKey((value) => value + 1);
    }
  }

  async function handleRoleChange(member: AdminUser, role: AdminRole) {
    if (member.id === currentUserId || member.role === role) return;
    setRoleUpdatingId(member.id);
    try {
      const updated = await updateAdminUserRole(member.id, role);
      applyUserUpdate(updated);
      toast.add({
        title: "Role updated",
        description: `${getUserName(updated)} is now ${
          ROLE_LABELS[role] ?? role
        }.`,
        type: "success",
      });
    } catch (err) {
      toast.add({
        title: "Could not update role",
        description:
          err instanceof ApiError
            ? err.message
            : "Something went wrong. Please try again.",
        type: "error",
      });
    } finally {
      setRoleUpdatingId(null);
    }
  }

  async function handleStatusChange() {
    const target = statusTarget;
    if (!target || target.id === currentUserId || statusSaving) return;
    const blocking = target.status !== "blocked";
    setStatusSaving(true);
    try {
      const updated = blocking
        ? await blockAdminUser(target.id)
        : await unblockAdminUser(target.id);
      setStatusTarget(null);
      applyUserUpdate(updated);
      toast.add({
        title: blocking ? "User blocked" : "User unblocked",
        description: blocking
          ? `${getUserName(updated)} can no longer sign in and their sessions were revoked.`
          : `${getUserName(updated)} can sign in and use PixelMart again.`,
        type: "success",
      });
    } catch (err) {
      toast.add({
        title: blocking ? "Could not block user" : "Could not unblock user",
        description:
          err instanceof ApiError
            ? err.message
            : "Something went wrong. Please try again.",
        type: "error",
      });
    } finally {
      setStatusSaving(false);
    }
  }

  const blockingTarget = Boolean(statusTarget && statusTarget.status !== "blocked");

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl">Users</h2>
        <p className="text-muted-foreground">
          Search accounts, update roles, and block or unblock access across
          PixelMart.
        </p>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="relative w-full sm:min-w-56 sm:flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={searchInput}
            onChange={(event) => {
              setSearchInput(event.target.value);
              setPage(1);
            }}
            placeholder="Search by name or email"
            aria-label="Search users by name or email"
            className="pl-8"
          />
        </div>

        <Select
          value={roleFilter}
          onValueChange={(value) => {
            setRoleFilter(typeof value === "string" ? value : "all");
            setPage(1);
          }}
        >
          <SelectTrigger
            className="w-full sm:w-40"
            aria-label="Filter users by role"
          >
            <SelectValue placeholder="All roles" />
          </SelectTrigger>
          <SelectContent>
            {ROLE_FILTERS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={statusFilter}
          onValueChange={(value) => {
            setStatusFilter(typeof value === "string" ? value : "all");
            setPage(1);
          }}
        >
          <SelectTrigger
            className="w-full sm:w-40"
            aria-label="Filter users by status"
          >
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            {STATUS_FILTERS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {hasFilters ? (
          <Button
            type="button"
            variant="outline"
            onClick={clearFilters}
            className="self-start sm:self-auto"
          >
            Clear filters
          </Button>
        ) : null}
      </div>

      {loading ? (
        <UsersTableSkeleton />
      ) : error ? (
        <Alert variant="destructive">
          <AlertTitle>Could not load users</AlertTitle>
          <AlertDescription className="flex flex-col gap-3">
            <span>{error}</span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="self-start"
              onClick={() => setRefreshKey((value) => value + 1)}
            >
              <RefreshCw aria-hidden="true" />
              Try again
            </Button>
          </AlertDescription>
        </Alert>
      ) : users.length === 0 ? (
        <Empty className="border border-dashed bg-background py-12">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              {hasFilters ? (
                <SearchX aria-hidden="true" />
              ) : (
                <Users aria-hidden="true" />
              )}
            </EmptyMedia>
            <EmptyTitle>
              {hasFilters ? "No matching users" : "No users yet"}
            </EmptyTitle>
            <EmptyDescription>
              {hasFilters
                ? "No users match your search and filters. Try changing or clearing them."
                : "Registered buyers, sellers, and admins will appear here."}
            </EmptyDescription>
          </EmptyHeader>
          {hasFilters ? (
            <EmptyContent>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={clearFilters}
              >
                Clear filters
              </Button>
            </EmptyContent>
          ) : null}
        </Empty>
      ) : (
        <>
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <CardTitle>
                    <h3>All users</h3>
                  </CardTitle>
                  <CardDescription>
                    Manage roles and account access. You cannot change your
                    own account here.
                  </CardDescription>
                </div>
                <Badge variant="secondary">
                  {meta.total.toLocaleString()}{" "}
                  {meta.total === 1 ? "user" : "users"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <Table className="min-w-[560px] md:min-w-[760px]">
                <TableCaption className="sr-only">
                  PixelMart users with role, status, earnings, and join date
                </TableCaption>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="hidden lg:table-cell">
                      Earnings
                    </TableHead>
                    <TableHead className="hidden md:table-cell">
                      Joined
                    </TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((member) => {
                    const displayName = getUserName(member);
                    const isSelf = member.id === currentUserId;
                    const isBlocked = member.status === "blocked";
                    const roleBusy = roleUpdatingId === member.id;
                    const actionDisabled = isSelf || roleBusy || statusSaving;
                    return (
                      <TableRow key={member.id}>
                        <TableCell>
                          <div className="flex min-w-0 items-center gap-2.5">
                            <Avatar size="sm">
                              {member.image ? (
                                <AvatarImage
                                  src={member.image}
                                  alt={displayName}
                                />
                              ) : null}
                              <AvatarFallback>
                                {getInitials(displayName)}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex min-w-0 flex-col">
                              <div className="flex items-center gap-1.5">
                                <span className="max-w-40 truncate text-sm font-medium sm:max-w-56">
                                  {displayName}
                                </span>
                                {isSelf ? (
                                  <Badge
                                    variant="secondary"
                                    className="text-[10px]"
                                  >
                                    You
                                  </Badge>
                                ) : null}
                              </div>
                              <span className="max-w-44 truncate text-xs text-muted-foreground sm:max-w-64">
                                {member.email || "No email"}
                              </span>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              ROLE_BADGE_VARIANTS[member.role] ?? "outline"
                            }
                            className="capitalize"
                          >
                            {member.role || "buyer"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {isBlocked ? (
                            <Badge variant="destructive">Blocked</Badge>
                          ) : (
                            <Badge
                              variant="outline"
                              className="border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                            >
                              Active
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell className="hidden lg:table-cell">
                          <div className="flex flex-col">
                            <span className="text-sm font-medium">
                              {formatCurrency(member.totalEarnings)}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {member.totalSales.toLocaleString()}{" "}
                              {member.totalSales === 1 ? "sale" : "sales"}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="hidden text-sm text-muted-foreground md:table-cell">
                          {formatDate(member.createdAt)}
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger
                              disabled={actionDisabled}
                              render={
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon-sm"
                                  aria-label={
                                    isSelf
                                      ? "Cannot modify your own account"
                                      : `Actions for ${displayName}`
                                  }
                                  title={
                                    isSelf
                                      ? "You cannot modify your own account"
                                      : undefined
                                  }
                                />
                              }
                            >
                              {roleBusy ? (
                                <Spinner aria-hidden="true" />
                              ) : (
                                <MoreHorizontal aria-hidden="true" />
                              )}
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                              align="end"
                              className="w-48"
                            >
                              <DropdownMenuGroup>
                                <DropdownMenuLabel>
                                  Change role
                                </DropdownMenuLabel>
                                {ROLE_OPTIONS.map((option) => (
                                  <DropdownMenuItem
                                    key={option.value}
                                    disabled={
                                      roleBusy ||
                                      statusSaving ||
                                      member.role === option.value
                                    }
                                    onClick={() =>
                                      void handleRoleChange(
                                        member,
                                        option.value,
                                      )
                                    }
                                  >
                                    {option.label}
                                    {member.role === option.value ? (
                                      <Check
                                        className="ml-auto"
                                        aria-hidden="true"
                                      />
                                    ) : null}
                                  </DropdownMenuItem>
                                ))}
                              </DropdownMenuGroup>
                              <DropdownMenuSeparator />
                              {isBlocked ? (
                                <DropdownMenuItem
                                  disabled={roleBusy || statusSaving}
                                  onClick={() => setStatusTarget(member)}
                                >
                                  <UserCheck aria-hidden="true" />
                                  Unblock user
                                </DropdownMenuItem>
                              ) : (
                                <DropdownMenuItem
                                  variant="destructive"
                                  disabled={roleBusy || statusSaving}
                                  onClick={() => setStatusTarget(member)}
                                >
                                  <UserX aria-hidden="true" />
                                  Block user
                                </DropdownMenuItem>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <div className="flex flex-col items-center justify-between gap-3 rounded-xl border bg-background px-4 py-3 sm:flex-row">
            <p className="text-xs text-muted-foreground">
              Showing {users.length} of {meta.total.toLocaleString()} user
              {meta.total === 1 ? "" : "s"}
            </p>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page <= 1 || loading}
                onClick={() => setPage((value) => Math.max(1, value - 1))}
              >
                Previous
              </Button>
              <span className="text-xs text-muted-foreground">
                Page {meta.page} of {meta.totalPages}
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page >= meta.totalPages || loading}
                onClick={() => setPage((value) => value + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        </>
      )}

      <AlertDialog
        open={Boolean(statusTarget)}
        onOpenChange={(open) => {
          if (!open && !statusSaving) setStatusTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {blockingTarget ? "Block user?" : "Unblock user?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {statusTarget
                ? blockingTarget
                  ? `Block ${getUserName(statusTarget)}? They will be signed out immediately, their sessions will be revoked, and they will not be able to sign in until unblocked.`
                  : `Unblock ${getUserName(statusTarget)}? They will be able to sign in and use PixelMart again.`
                : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={statusSaving}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              variant={blockingTarget ? "destructive" : "default"}
              disabled={statusSaving}
              onClick={(event) => {
                event.preventDefault();
                void handleStatusChange();
              }}
            >
              {statusSaving
                ? blockingTarget
                  ? "Blocking..."
                  : "Unblocking..."
                : blockingTarget
                  ? "Block user"
                  : "Unblock user"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
