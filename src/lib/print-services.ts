import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

export type PrintService = Database["public"]["Tables"]["print_services"]["Row"];

export function filterPrintServices(services: PrintService[], query: string, category: string) {
  const normalizedQuery = query.trim().toLocaleLowerCase("id-ID");
  return services.filter((service) => {
    const matchesQuery = !normalizedQuery ||
      `${service.name} ${service.description}`.toLocaleLowerCase("id-ID").includes(normalizedQuery);
    const serviceCategory = service.slug === "paper-binding" || service.slug === "laminating"
      ? "finishing"
      : service.slug === "poster-print" ? "large" : "print";
    return matchesQuery && (category === "all" || serviceCategory === category);
  });
}

export function formatRupiah(amount: number) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(amount);
}

export const printServicesQueryOptions = queryOptions({
  queryKey: ["print-services"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("print_services")
      .select("*")
      .eq("is_active", true)
      .order("display_order", { ascending: true });

    if (error) throw error;
    return data ?? [];
  },
});