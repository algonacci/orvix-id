import { captureAttributionCookie } from "@/lib/attributionCookie";

captureAttributionCookie(window.location.search, window.location.pathname);
