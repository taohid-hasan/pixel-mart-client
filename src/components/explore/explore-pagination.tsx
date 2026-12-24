"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

interface ExplorePaginationProps {
  page: number;
  totalPages: number;
}

function getPageItems(page: number, totalPages: number) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }
  if (page <= 4) {
    return [1, 2, 3, 4, 5, "ellipsis", totalPages] as const;
  }
  if (page >= totalPages - 3) {
    return [
      1,
      "ellipsis",
      totalPages - 4,
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    ] as const;
  }
  return [1, "ellipsis", page - 1, page, page + 1, "ellipsis", totalPages] as const;
}

export function ExplorePagination({ page, totalPages }: ExplorePaginationProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function hrefForPage(target: number) {
    const params = new URLSearchParams(searchParams.toString());
    if (target <= 1) {
      params.delete("page");
    } else {
      params.set("page", String(target));
    }
    const queryString = params.toString();
    return queryString ? `${pathname}?${queryString}` : pathname;
  }

  function goToPage(target: number) {
    if (target < 1 || target > totalPages || target === page) return;
    router.push(hrefForPage(target), { scroll: true });
  }

  function handleLinkClick(
    event: React.MouseEvent<HTMLAnchorElement>,
    target: number,
  ) {
    if (target === page) {
      event.preventDefault();
      return;
    }
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    event.preventDefault();
    goToPage(target);
  }

  if (totalPages <= 1) return null;

  const pageItems = getPageItems(page, totalPages);

  return (
    <Pagination className="mt-8">
      <PaginationContent className="flex-wrap">
        <PaginationItem>
          {page > 1 ? (
            <PaginationPrevious
              href={hrefForPage(page - 1)}
              onClick={(event) => handleLinkClick(event, page - 1)}
            />
          ) : (
            <PaginationPrevious
              className="pointer-events-none opacity-50"
              aria-disabled="true"
              tabIndex={-1}
            />
          )}
        </PaginationItem>

        {pageItems.map((item, index) =>
          item === "ellipsis" ? (
            <PaginationItem key={`ellipsis-${index}`}>
              <PaginationEllipsis />
            </PaginationItem>
          ) : (
            <PaginationItem key={item}>
              <PaginationLink
                href={hrefForPage(item)}
                isActive={item === page}
                aria-label={`Page ${item}`}
                onClick={(event) => handleLinkClick(event, item)}
              >
                {item}
              </PaginationLink>
            </PaginationItem>
          ),
        )}

        <PaginationItem>
          {page < totalPages ? (
            <PaginationNext
              href={hrefForPage(page + 1)}
              onClick={(event) => handleLinkClick(event, page + 1)}
            />
          ) : (
            <PaginationNext
              className="pointer-events-none opacity-50"
              aria-disabled="true"
              tabIndex={-1}
            />
          )}
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
