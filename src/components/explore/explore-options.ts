import type { PublicProductSort } from "@/lib/marketplace-types";

export const PAGE_SIZE = 12;

export const SORT_OPTIONS: { value: PublicProductSort; label: string }[] = [
  { value: "newest", label: "Newest" },
  { value: "best_selling", label: "Best selling" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
];

export const RATING_OPTIONS = [
  { value: "4", label: "4+ stars" },
  { value: "3", label: "3+ stars" },
  { value: "2", label: "2+ stars" },
  { value: "1", label: "1+ star" },
];

export const FILE_TYPE_OPTIONS = [
  { value: "fig", label: "Figma (.fig)" },
  { value: "sketch", label: "Sketch (.sketch)" },
  { value: "psd", label: "Photoshop (.psd)" },
  { value: "ai", label: "Illustrator (.ai)" },
  { value: "svg", label: "SVG (.svg)" },
  { value: "eps", label: "EPS (.eps)" },
  { value: "pdf", label: "PDF (.pdf)" },
  { value: "zip", label: "ZIP archive (.zip)" },
  { value: "rar", label: "RAR archive (.rar)" },
  { value: "7z", label: "7-Zip archive (.7z)" },
  { value: "tar", label: "TAR archive (.tar)" },
  { value: "gz", label: "GZIP archive (.gz)" },
  { value: "pptx", label: "PowerPoint (.pptx)" },
  { value: "ppt", label: "PowerPoint (.ppt)" },
  { value: "key", label: "Keynote (.key)" },
  { value: "docx", label: "Word (.docx)" },
  { value: "xlsx", label: "Excel (.xlsx)" },
  { value: "epub", label: "EPUB (.epub)" },
  { value: "json", label: "JSON (.json)" },
  { value: "html", label: "HTML (.html)" },
  { value: "css", label: "CSS (.css)" },
  { value: "js", label: "JavaScript (.js)" },
  { value: "ts", label: "TypeScript (.ts)" },
  { value: "md", label: "Markdown (.md)" },
  { value: "txt", label: "Plain text (.txt)" },
];

export const FILE_TYPE_VALUES = new Set<string>(
  FILE_TYPE_OPTIONS.map((option) => option.value),
);

export function isPublicProductSort(
  value: string | null,
): value is PublicProductSort {
  return SORT_OPTIONS.some((option) => option.value === value);
}

export function getFileTypeLabel(value: string) {
  return (
    FILE_TYPE_OPTIONS.find((option) => option.value === value)?.label ??
    value.toUpperCase()
  );
}
