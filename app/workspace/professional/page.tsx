"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Briefcase, MapPin, Star } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { formatBdt, getVerificationLabel, VERIFICATION_COPY } from "@/lib/i18n";
import { ProfessionalProfile } from "@/lib/types";

export default function ProfessionalOverviewPage() {
  const { locale, user, refreshSession } = useApp();
  const [profile, setProfile] = useState<ProfessionalProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<"saved" | "failed" | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/professional/profile", { cache: "no-store" });
      const json = (await res.json()) as { ok?: boolean; data?: { profile?: ProfessionalProfile | null }; error?: { message?: string } };
      if (json.ok) setProfile(json.data?.profile ?? null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const submitForReview = async () => {
    setFeedback(null);
    setBusy(true);
    try {
      const res = await fetch("/api/professional/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "submit" }),
      });
      const json = (await res.json()) as { ok?: boolean; data?: { profile?: ProfessionalProfile }; error?: { message?: string } };
      if (!res.ok || !json.ok) throw new Error(json?.error?.message);
      setProfile(json.data.profile);
      setFeedback("saved");
      await refreshSession();
    } catch {
      setFeedback("failed");
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return <p className="text-sm text-secondary">Loading workspace...</p>;
  }

  const status = profile?.verificationStatus ?? "DRAFT";
  const canSubmit = ["DRAFT", "REJECTED", "SUSPENDED"].includes(status);

  return (
    <div className="space-y-8">
      <div className="bg-surface border border-hairline rounded-lg p-6">
        <span className="text-xs font-mono uppercase tracking-wider text-accent font-bold">
          PROFESSIONAL WORKSPACE
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold text-ink mt-1">
          {locale === "bn" ? "পেশাজীবী ওয়ার্কস্পেস" : "Professional Workspace"}
        </h1>
        <p className="text-sm text-secondary mt-1">
          {locale === "bn"
            ? "আপনার প্রোফাইল সম্পূর্ণ করুন, যাচাই করুন এবং কাস্টমারদের কাছে দৃশ্যমান হোন।"
            : "Complete your profile, pass verification, and get discovered by customers across Bangladesh."}
        </p>
      </div>

      {feedback && (
        <div
          role={feedback === "failed" ? "alert" : "status"}
          className="rounded-lg border border-hairline bg-muted p-4 text-sm font-semibold text-ink"
        >
          {VERIFICATION_COPY[feedback][locale]}
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-lg bg-surface border border-hairline space-y-1">
          <span className="text-[11px] font-mono uppercase text-subtle block">
            {locale === "bn" ? "যাচাইয়ের অবস্থা" : "Verification"}
          </span>
          <div className="text-lg font-bold text-ink">
            {getVerificationLabel(status, locale)}
          </div>
        </div>
        <div className="p-4 rounded-lg bg-surface border border-hairline space-y-1">
          <span className="text-[11px] font-mono uppercase text-subtle block">
            {locale === "bn" ? "সার্ভিস এলাকা" : "Service Areas"}
          </span>
          <div className="text-lg font-bold text-ink tabular-nums">
            {profile?.districts.length ?? 0}
          </div>
        </div>
        <div className="p-4 rounded-lg bg-surface border border-hairline space-y-1">
          <span className="text-[11px] font-mono uppercase text-subtle block">
            {locale === "bn" ? "অভিজ্ঞতা" : "Experience"}
          </span>
          <div className="text-lg font-bold text-ink tabular-nums">
            {profile?.yearsExperience ?? 0} {locale === "bn" ? "বছর" : "yrs"}
          </div>
        </div>
        <div className="p-4 rounded-lg bg-surface border border-hairline space-y-1">
          <span className="text-[11px] font-mono uppercase text-subtle block">
            {locale === "bn" ? "দর" : "Rate"}
          </span>
          <div className="text-lg font-bold text-ink tabular-nums">
            {profile?.rateBdt
              ? `${formatBdt(profile.rateBdt, locale)}/${profile.rateUnit ?? "DAY"}`
              : "-"}
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <section className="bg-surface border border-hairline rounded-lg p-6 space-y-3">
          <h2 className="text-base font-bold text-ink flex items-center gap-2">
            <BadgeCheck className="w-5 h-5 text-accent-teal" />
            {locale === "bn" ? "যাচাইকরণ প্রক্রিয়া" : "Verification Flow"}
          </h2>
          <ol className="text-sm text-secondary space-y-2 list-decimal list-inside">
            <li>
              {locale === "bn"
                ? "প্রোফাইল তথ্য পূরণ করুন (পেশা, এলাকা, দক্ষতা, অভিজ্ঞতা)।"
                : "Complete your profile (trade, districts, skills, experience)."}
            </li>
            <li>
              {locale === "bn"
                ? "পর্যালোচনার জন্য জমা দিন, আমাদের টিম তথ্য যাচাই করবে।"
                : "Submit for review, our team verifies your credentials."}
            </li>
            <li>
              {locale === "bn"
                ? "অনুমোদিত হলে আপনার প্রোফাইল পেশাজীবী ডিরেক্টরিতে দৃশ্যমান হবে।"
                : "Once approved, your profile appears in the professionals directory."}
            </li>
          </ol>
          {canSubmit && (
            <button
              type="button"
              onClick={submitForReview}
              disabled={busy}
              className="min-h-[44px] px-5 rounded bg-accent hover:bg-accent-hover text-white text-sm font-semibold disabled:opacity-50"
            >
              {busy
                ? locale === "bn" ? "জমা হচ্ছে..." : "Submitting..."
                : locale === "bn"
                  ? "পর্যালোচনার জন্য জমা দিন"
                  : "Submit for Review"}
            </button>
          )}
          {profile?.verificationNote && (
            <p className="text-xs text-secondary border-t border-hairline pt-3">
              {locale === "bn" ? "নোট: " : "Note: "}
              {profile.verificationNote}
            </p>
          )}
        </section>

        <section className="bg-surface border border-hairline rounded-lg p-6 space-y-3">
          <h2 className="text-base font-bold text-ink flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-accent" />
            {locale === "bn" ? "দ্রুত অ্যাকশন" : "Quick Actions"}
          </h2>
          <div className="space-y-2">
            <Link
              href="/workspace/professional/profile"
              className="flex items-center justify-between rounded border border-hairline px-4 py-3 text-sm font-semibold text-ink hover:bg-muted"
            >
              <span>{locale === "bn" ? "প্রোফাইল সম্পূর্ণ করুন" : "Edit public profile"}</span>
              <ArrowRight className="w-4 h-4 text-accent" />
            </Link>
            <Link
              href="/professionals"
              className="flex items-center justify-between rounded border border-hairline px-4 py-3 text-sm font-semibold text-ink hover:bg-muted"
            >
              <span>{locale === "bn" ? "পেশাজীবী ডিরেক্টরি দেখুন" : "View professionals directory"}</span>
              <ArrowRight className="w-4 h-4 text-accent" />
            </Link>
            <Link
              href="/marketplace"
              className="flex items-center justify-between rounded border border-hairline px-4 py-3 text-sm font-semibold text-ink hover:bg-muted"
            >
              <span className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-accent-teal" />
                {locale === "bn" ? "টাইল ক্যাটালগ ব্রাউজ করুন" : "Browse tile catalogue"}
              </span>
              <ArrowRight className="w-4 h-4 text-accent" />
            </Link>
          </div>
          {status === "VERIFIED" && (
            <p className="text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5 pt-2">
              <Star className="w-3.5 h-3.5" />
              {locale === "bn"
                ? "আপনি যাচাইকৃত পেশাজীবী, কাস্টমাররা আপনাকে খুঁজে পেতে পারবেন।"
                : "You are a verified professional, customers can find you."}
            </p>
          )}
        </section>
      </div>

      <p className="text-xs text-subtle">
        {locale === "bn"
          ? `সদস্য: ${user?.fullName} (${user?.activeRole})`
          : `Member: ${user?.fullName} (${user?.activeRole})`}
      </p>
    </div>
  );
}
