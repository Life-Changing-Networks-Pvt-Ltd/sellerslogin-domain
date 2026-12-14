"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CheckCircle2, LoaderCircle, ShieldCheck, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { contactActionErrorMessage, publicDomainApi } from "@/lib/domain-api";

type ApprovalResult = { domainName: string; status: string; completedAt?: string | null };

export default function ContactUpdateConfirmationPage() {
  const [token, setToken] = useState("");
  const [ready, setReady] = useState(false);
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<ApprovalResult | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const value = new URLSearchParams(window.location.hash.replace(/^#/, "")).get("token") || "";
    window.history.replaceState(null, "", window.location.pathname);
    const timer = window.setTimeout(() => {
      setToken(value);
      setReady(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const approve = async () => {
    if (!token || pending) return;
    setPending(true);
    setError("");
    try {
      const value = await publicDomainApi<ApprovalResult>("/v1/domain/contact-changes/approve", {
        method: "POST",
        body: JSON.stringify({ token }),
      });
      setResult(value);
      setToken("");
    } catch (cause) {
      setError(contactActionErrorMessage(cause, "This contact update could not be approved. Please try again.", "This approval link is invalid. Request a new link from the Contacts page."));
    } finally {
      setPending(false);
    }
  };

  return <main className="flex min-h-screen items-center justify-center bg-muted/30 p-4"><Card className="w-full max-w-xl"><CardHeader className="text-center"><div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary"><ShieldCheck className="size-6" /></div><CardTitle className="text-2xl">Approve Contact Update</CardTitle><CardDescription>Confirm the requested domain contact changes. No details are updated until you approve.</CardDescription></CardHeader><CardContent className="space-y-5">{!ready ? <div className="flex items-center justify-center py-8 text-sm text-muted-foreground"><LoaderCircle className="mr-2 size-4 animate-spin" />Loading approval request...</div> : result ? <div className="rounded-lg border border-emerald-300 bg-emerald-50 p-5 text-emerald-950"><div className="flex items-start gap-3"><CheckCircle2 className="mt-0.5 size-5 shrink-0" /><div><p className="font-semibold">Contact update approved</p><p className="mt-1 text-sm">The contact update for {result.domainName} was submitted successfully.</p></div></div></div> : <><div className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"><p className="font-medium">Check before approving</p><p className="mt-1">Approve only if you requested or authorised this change. This link expires 10 minutes after it is sent and can be used only once.</p></div>{error && <div className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"><TriangleAlert className="mt-0.5 size-4 shrink-0" /><p>{error}</p></div>}{token ? <Button className="w-full" size="lg" disabled={pending} onClick={approve}>{pending ? <LoaderCircle className="animate-spin" /> : null}{pending ? "Applying Contact Update..." : "Approve Changes"}</Button> : <div className="rounded-lg border p-4 text-center text-sm text-muted-foreground">This approval link is missing, expired or has already been used.</div>}</>}<Button asChild className="w-full" variant="outline"><Link href="/">Open SellersLogin Domains</Link></Button><p className="text-center text-xs text-muted-foreground">SellersLogin Domains · Secure domain management</p></CardContent></Card></main>;
}
