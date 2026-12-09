import assert from "node:assert/strict";
import test from "node:test";
import {
  getDashboardCreditsUrl,
  getDashboardSource,
  normalizeOrigin,
  resolveDashboardReturnOrigin,
} from "./dashboard-return.ts";

const allowedOrigins = new Set([
  "https://admin.sellerslogin.com",
  "https://demo.sellerslogin.com",
]);
const fallbackOrigin = "https://admin.sellerslogin.com";

test("keeps the trusted dashboard that launched the domain workspace", () => {
  assert.equal(
    resolveDashboardReturnOrigin(
      "https://admin.sellerslogin.com",
      allowedOrigins,
      fallbackOrigin,
    ),
    "https://admin.sellerslogin.com",
  );
  assert.equal(
    resolveDashboardReturnOrigin(
      "https://demo.sellerslogin.com",
      allowedOrigins,
      fallbackOrigin,
    ),
    "https://demo.sellerslogin.com",
  );
});

test("rejects an untrusted return origin and uses the secure fallback", () => {
  assert.equal(
    resolveDashboardReturnOrigin(
      "https://attacker.example",
      allowedOrigins,
      fallbackOrigin,
    ),
    fallbackOrigin,
  );
});

test("normalizes paths to origins and rejects non-http protocols", () => {
  assert.equal(
    normalizeOrigin("https://admin.sellerslogin.com/credits?source=domain"),
    "https://admin.sellerslogin.com",
  );
  assert.equal(normalizeOrigin("javascript:alert(1)"), "");
});

test("builds the credits URL from the selected trusted dashboard", () => {
  const previousAllowed = process.env.NEXT_PUBLIC_ALLOWED_DASHBOARD_ORIGINS;
  const previousFallback = process.env.NEXT_PUBLIC_ADMIN_URL;
  process.env.NEXT_PUBLIC_ALLOWED_DASHBOARD_ORIGINS = Array.from(allowedOrigins).join(",");
  process.env.NEXT_PUBLIC_ADMIN_URL = fallbackOrigin;

  try {
    assert.equal(
      getDashboardCreditsUrl("https://demo.sellerslogin.com"),
      "https://demo.sellerslogin.com/credits",
    );
  } finally {
    if (previousAllowed === undefined) delete process.env.NEXT_PUBLIC_ALLOWED_DASHBOARD_ORIGINS;
    else process.env.NEXT_PUBLIC_ALLOWED_DASHBOARD_ORIGINS = previousAllowed;
    if (previousFallback === undefined) delete process.env.NEXT_PUBLIC_ADMIN_URL;
    else process.env.NEXT_PUBLIC_ADMIN_URL = previousFallback;
  }
});

test("maps trusted origins to a purchase source and defaults direct access to admin", () => {
  const previousAllowed = process.env.NEXT_PUBLIC_ALLOWED_DASHBOARD_ORIGINS;
  const previousFallback = process.env.NEXT_PUBLIC_ADMIN_URL;
  process.env.NEXT_PUBLIC_ALLOWED_DASHBOARD_ORIGINS = Array.from(allowedOrigins).join(",");
  process.env.NEXT_PUBLIC_ADMIN_URL = fallbackOrigin;

  try {
    assert.equal(getDashboardSource("https://demo.sellerslogin.com"), "DEMO");
    assert.equal(getDashboardSource("https://admin.sellerslogin.com"), "ADMIN");
    assert.equal(getDashboardSource("https://untrusted.example"), "ADMIN");
  } finally {
    if (previousAllowed === undefined) delete process.env.NEXT_PUBLIC_ALLOWED_DASHBOARD_ORIGINS;
    else process.env.NEXT_PUBLIC_ALLOWED_DASHBOARD_ORIGINS = previousAllowed;
    if (previousFallback === undefined) delete process.env.NEXT_PUBLIC_ADMIN_URL;
    else process.env.NEXT_PUBLIC_ADMIN_URL = previousFallback;
  }
});
