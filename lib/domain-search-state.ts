export type SearchOrderItem = {
  status: string;
  liveVerified?: boolean;
  badges?: string[];
};

export type PreparedDomainSearchInput = {
  cleaned: string;
  extensionCandidates: string[];
  error: "" | "INVALID_DOMAIN";
};

const DOMAIN_LABEL = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i;

export function prepareDomainSearchInput(input: string): PreparedDomainSearchInput {
  const cleaned = String(input || "")
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .split(/[/?#]/)[0]
    .replace(/\.$/, "");

  if (!cleaned || cleaned.length > 253 || /[\s@\\]/.test(cleaned)) {
    return { cleaned, extensionCandidates: [], error: "INVALID_DOMAIN" };
  }

  if (!cleaned.includes(".")) {
    return DOMAIN_LABEL.test(cleaned)
      ? { cleaned, extensionCandidates: [], error: "" }
      : { cleaned, extensionCandidates: [], error: "INVALID_DOMAIN" };
  }

  let ascii = "";
  try {
    ascii = new URL(`http://${cleaned}`).hostname.toLowerCase().replace(/\.$/, "");
  } catch {
    return { cleaned, extensionCandidates: [], error: "INVALID_DOMAIN" };
  }
  const labels = ascii.split(".");
  if (labels.length < 2 || labels.some((label) => !DOMAIN_LABEL.test(label))) {
    return { cleaned, extensionCandidates: [], error: "INVALID_DOMAIN" };
  }

  return {
    cleaned,
    extensionCandidates: labels.slice(1).map((_, index) => labels.slice(index + 1).join(".")),
    error: "",
  };
}

export function shouldStartDomainSearch(activeQuery: string | null, active: boolean, nextQuery: string) {
  return !(active && activeQuery === nextQuery);
}

export function isCurrentDomainSearch(latestSearchId: number, searchId: number, aborted: boolean) {
  return latestSearchId === searchId && !aborted;
}

export function domainSearchRank(item: SearchOrderItem) {
  if ((item.badges || []).includes("EXACT_MATCH")) return -1;
  if (item.status === "AVAILABLE" && item.liveVerified === true) return 0;
  if (item.liveVerified === true) return 1;
  if (item.status === "PREVIEW") return 2;
  return 3;
}

export function isSuggestionCheckFailed(item: { liveVerified?: boolean; checkFailed?: boolean }) {
  return item.liveVerified !== true || Boolean(item.checkFailed);
}

export function isVerifiedAvailable(item: { status?: string; liveVerified?: boolean } | undefined) {
  return item?.status === "AVAILABLE" && item.liveVerified === true;
}

export function boundedSearchSignal(parent: AbortSignal, timeoutMs: number) {
  return AbortSignal.any([parent, AbortSignal.timeout(timeoutMs)]);
}
