import { useEffect, useState } from "react";
import type { Province } from "@/data/wilayah/types";
import { loadProvince } from "./wilayahData";

export function useProvinceData(slug?: string) {
  const [state, setState] = useState<{ loading: boolean; data: Province | null }>({ loading: true, data: null });
  useEffect(() => {
    let active = true;
    setState({ loading: true, data: null });
    if (!slug) {
      setState({ loading: false, data: null });
      return;
    }
    loadProvince(slug)
      .then((data) => { if (active) setState({ loading: false, data }); })
      .catch(() => { if (active) setState({ loading: false, data: null }); });
    return () => { active = false; };
  }, [slug]);
  return state;
}
