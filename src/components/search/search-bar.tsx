"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface SearchBarProps {
  defaultValue?: string;
  placeholder?: string;
  size?: "default" | "lg";
  className?: string;
  inputClassName?: string;
  buttonLabel?: string;
  showButtonLabel?: boolean;
  id?: string;
  onSearch?: (query: string) => void;
}

export const SEARCH_PLACEHOLDER =
  "Search products, creators, software, or asset types...";

export function SearchBar({
  defaultValue = "",
  placeholder = SEARCH_PLACEHOLDER,
  size = "default",
  className,
  inputClassName,
  buttonLabel = "Search",
  showButtonLabel = true,
  id = "site-search",
  onSearch,
}: SearchBarProps) {
  const router = useRouter();
  const [query, setQuery] = useState(defaultValue);
  const large = size === "lg";

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = query.trim();
    onSearch?.(trimmed);
    router.push(`/explore?q=${encodeURIComponent(trimmed)}`);
  }

  function handleClear() {
    setQuery("");
    const input = document.getElementById(id) as HTMLInputElement | null;
    input?.focus();
  }

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className={cn("flex w-full items-center gap-2", className)}
    >
      <div className="relative min-w-0 flex-1">
        <label htmlFor={id} className="sr-only">
          Search products, creators, software, or asset types
        </label>
        <Search
          className={cn(
            "pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground",
            large ? "size-5" : "size-4",
          )}
          aria-hidden="true"
        />
        <Input
          id={id}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={placeholder}
          autoComplete="off"
          className={cn(
            "pr-10 [&::-webkit-search-cancel-button]:hidden",
            large ? "h-12 pl-11 text-base sm:h-13" : "pl-9",
            inputClassName,
          )}
        />
        {query ? (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear search"
            className="absolute inset-y-0 right-0 flex w-9 items-center justify-center rounded-r-lg text-muted-foreground transition-colors hover:text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>
      <Button
        type="submit"
        size={large ? "lg" : "default"}
        className={cn(
          large && "h-12 px-5 text-base sm:h-13",
          !showButtonLabel && "w-12 px-0 sm:w-12",
        )}
        aria-label={showButtonLabel ? undefined : buttonLabel}
      >
        {showButtonLabel ? (
          <>
            {buttonLabel}
            <ArrowRight aria-hidden="true" />
          </>
        ) : (
          <Search aria-hidden="true" />
        )}
      </Button>
    </form>
  );
}
