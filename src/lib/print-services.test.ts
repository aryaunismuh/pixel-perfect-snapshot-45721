import { describe, expect, it } from "vitest";

import { filterPrintServices, formatRupiah, type PrintService } from "@/lib/print-services";

const services: PrintService[] = [
  { id: "1", slug: "photocopy", name: "Fotokopi", description: "Salinan dokumen", unit: "lembar", unit_price: 500, icon_key: "copy", is_active: true, display_order: 1, created_at: "2026-01-01T00:00:00Z", updated_at: "2026-01-01T00:00:00Z" },
  { id: "2", slug: "paper-binding", name: "Jilid Makalah", description: "Jilid rapi", unit: "buku", unit_price: 8000, icon_key: "book-open", is_active: true, display_order: 2, created_at: "2026-01-01T00:00:00Z", updated_at: "2026-01-01T00:00:00Z" },
  { id: "3", slug: "laminating", name: "Laminating", description: "Pelindung dokumen", unit: "lembar", unit_price: 3000, icon_key: "layers", is_active: true, display_order: 3, created_at: "2026-01-01T00:00:00Z", updated_at: "2026-01-01T00:00:00Z" },
  { id: "4", slug: "poster-print", name: "Cetak Poster", description: "Cetak ukuran besar", unit: "lembar", unit_price: 20000, icon_key: "image", is_active: true, display_order: 4, created_at: "2026-01-01T00:00:00Z", updated_at: "2026-01-01T00:00:00Z" },
];

describe("PrintQueue service catalog", () => {
  it("searches service names and descriptions without case or surrounding-space sensitivity", () => {
    expect(filterPrintServices(services, "  DOKUMEN ", "all").map((service) => service.name)).toEqual(["Fotokopi", "Laminating"]);
  });

  it("shows only finishing services for the finishing filter", () => {
    expect(filterPrintServices(services, "", "finishing").map((service) => service.name)).toEqual(["Jilid Makalah", "Laminating"]);
  });

  it("combines the category and text filters", () => {
    expect(filterPrintServices(services, "lam", "finishing").map((service) => service.name)).toEqual(["Laminating"]);
    expect(filterPrintServices(services, "tidak ada", "all")).toEqual([]);
  });

  it("formats prices as Indonesian rupiah without fractional digits", () => {
    expect(formatRupiah(20000)).toBe("Rp 20.000");
  });
});