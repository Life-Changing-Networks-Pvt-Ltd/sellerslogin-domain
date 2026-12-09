const DASHBOARD_RETURN_ORIGIN_KEY = "sellerslogin-domain-return-origin";

export type DashboardSource = "ADMIN" | "DEMO";

const normalizeOrigin = (value = "") => {
  try {
    const url = new URL(String(value || "").trim());
    if (!['http:', 'https:'].includes(url.protocol)) return "";
    return url.origin;
  } catch {
    return "";
  }
};

export const getDashboardFallbackOrigin = () =>
  normalizeOrigin(
    process.env.NEXT_PUBLIC_ADMIN_URL ||
      (process.env.NODE_ENV === "production"
        ? "https://admin.sellerslogin.com"
        : "http://localhost:5173"),
  );

const getConfiguredDashboardOrigins = () => {
  const configured = String(process.env.NEXT_PUBLIC_ALLOWED_DASHBOARD_ORIGINS || "")
    .split(",")
    .map(normalizeOrigin)
    .filter(Boolean);
  return new Set([...configured, getDashboardFallbackOrigin()].filter(Boolean));
};

export const resolveDashboardReturnOrigin = (
  candidate = "",
  allowedOrigins: ReadonlySet<string> = getConfiguredDashboardOrigins(),
  fallbackOrigin = getDashboardFallbackOrigin(),
) => {
  const normalizedCandidate = normalizeOrigin(candidate);
  return normalizedCandidate && allowedOrigins.has(normalizedCandidate)
    ? normalizedCandidate
    : fallbackOrigin;
};

export const writeDashboardReturnOrigin = (candidate = "") => {
  const resolved = resolveDashboardReturnOrigin(candidate);
  if (typeof window !== "undefined" && resolved) {
    window.sessionStorage.setItem(DASHBOARD_RETURN_ORIGIN_KEY, resolved);
  }
  return resolved;
};

export const readDashboardReturnOrigin = () => {
  if (typeof window === "undefined") return getDashboardFallbackOrigin();
  const stored = window.sessionStorage.getItem(DASHBOARD_RETURN_ORIGIN_KEY) || "";
  return resolveDashboardReturnOrigin(stored);
};

export const getDashboardSource = (origin = readDashboardReturnOrigin()): DashboardSource => {
  const normalized = resolveDashboardReturnOrigin(origin);
  return new URL(normalized).hostname.toLowerCase() === "demo.sellerslogin.com"
    ? "DEMO"
    : "ADMIN";
};

export const getDashboardCreditsUrl = (origin: string) =>
  new URL("/credits", `${resolveDashboardReturnOrigin(origin)}/`).toString().replace(/\/$/, "");

export { normalizeOrigin };
