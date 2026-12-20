import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

export type PrintService = Database["public"]["Tables"]["print_services"]["Row"];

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