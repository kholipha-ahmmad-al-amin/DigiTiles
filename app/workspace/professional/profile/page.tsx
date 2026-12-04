"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useApp } from "@/components/providers/AppProvider";
import { getVerificationLabel, VERIFICATION_COPY } from "@/lib/i18n";
import { BANGLADESH_DISTRICTS } from "@/lib/seed-data";
import { ProfessionalProfile, ProfessionalTrade } from "@/lib/types";

const TRADES: { value: ProfessionalTrade; en: string; bn: string }[] = [
  { value: "ENGINEER", en: "Engineer", bn: "ইঞ্জিনিয়ার" },
  { value: "ARCHITECT", en: "Architect", bn: "আর্কিটেক্ট" },
  { value: "CONTRACTOR", en: "Contractor", bn: "ঠিকাদার" },
  { value: "INTERIOR_DESIGNER", en: "Interior Designer", bn: "ইন্টেরিয়র ডিজাইনার" },
  { value: "SKILLED_WORKER", en: "Skilled Worker / Mistry", bn: "দক্ষ শ্রমিক / মিস্ত্রি" },
];

export default function ProfessionalProfilePage() {
  const { locale } = useApp();
  const [profile, setProfile] = useState<ProfessionalProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<"saved" | "failed" | null>(null);
  const [skillsText, setSkillsText] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/professional/profile", { cache: "no-store" });
      const json = (await res.json()) as { ok?: boolean; data?: { profile?: ProfessionalProfile | null } };
      if (json.ok) {
        setProfile(json.data?.profile ?? null);
        setSkillsText((json.data?.profile?.skills ?? []).join(", "));
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const save = async (submit = false) => {
    setFeedback(null);
    if (submit) setSubmitting(true);
    else setSaving(true);
    try {
      const form = document.getElementById("professional-profile-form") as HTMLFormElement;
      const data = new FormData(form);
      const districts = data.getAll("districts").map(String);
      const res = await fetch("/api/professional/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          trade: String(data.get("trade") || "SKILLED_WORKER"),
          titleEn: String(data.get("titleEn") || ""),
          titleBn: String(data.get("titleBn") || ""),
          bioEn: String(data.get("bioEn") || ""),
          bioBn: String(data.get("bioBn") || ""),
          districts,
          skills: skillsText.split(",").map((s) => s.trim()).filter(Boolean),
          yearsExperience: Number(data.get("yearsExperience") || 0),
          rateBdt: data.get("rateBdt") ? Number(data.get("rateBdt")) : null,
          rateUnit: String(data.get("rateUnit") || "DAY"),
          ...(submit ? { action: "submit" } : {}),
        }),
      });
      const json = (await res.json()) as { ok?: boolean; data?: { profile?: ProfessionalProfile }; error?: { message?: string } };
      if (!res.ok || !json.ok) throw new Error(json?.error?.message);
      setProfile(json.data.profile);
      setFeedback("saved");
    } catch {
      setFeedback("failed");
    } finally {
      setSaving(false);
      setSubmitting(false);
    }
  };

  if (loading) {
    return <p className="text-sm text-secondary">Loading profile...</p>;
  }

  const inputCls =
    "mt-1 block min-h-[44px] w-full rounded border border-hairline bg-canvas px-3 py-2 text-sm text-ink";
  const labelCls = "block text-xs font-semibold text-ink";

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">
          {locale === "bn" ? "পেশাজীবী প্রোফাইল" : "Professional Profile"}
        </h1>
        <p className="text-sm text-secondary mt-1">
          {locale === "bn"
            ? "এই তথ্যটি আপনার যাচাইকৃত প্রোফাইল এবং ডিরেক্টরি কার্ডে প্রদর্শিত হবে।"
            : "This information powers your verified profile and directory card."}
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

      {profile && (
        <div className="rounded-lg border border-hairline bg-surface px-4 py-3 text-sm">
          <span className="text-subtle">{locale === "bn" ? "যাচাইকরণের অবস্থা: " : "Verification: "}</span>
          <span className="font-semibold text-ink">{getVerificationLabel(profile.verificationStatus, locale)}</span>
          {profile.verificationNote && (
            <span className="block text-xs text-secondary mt-1">{profile.verificationNote}</span>
          )}
        </div>
      )}

      <form
        id="professional-profile-form"
        className="bg-surface border border-hairline rounded-lg p-6 space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          void save(false);
        }}
      >
        <div className="grid sm:grid-cols-2 gap-4">
          <label className={labelCls}>
            {locale === "bn" ? "পেশা" : "Trade"}
            <select name="trade" defaultValue={profile?.trade ?? "SKILLED_WORKER"} className={inputCls}>
              {TRADES.map((t) => (
                <option key={t.value} value={t.value}>
                  {locale === "bn" ? t.bn : t.en}
                </option>
              ))}
            </select>
          </label>
          <label className={labelCls}>
            {locale === "bn" ? "অভিজ্ঞতা (বছর)" : "Experience (years)"}
            <input
              name="yearsExperience"
              type="number"
              min={0}
              max={60}
              defaultValue={profile?.yearsExperience ?? 0}
              className={inputCls}
            />
          </label>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <label className={labelCls}>
            {locale === "bn" ? "পেশাগত শিরোনাম (EN)" : "Professional title (EN)"}
            <input
              name="titleEn"
              defaultValue={profile?.titleEn ?? ""}
              maxLength={120}
              className={inputCls}
              placeholder="e.g. Structural & Tiling Engineer"
            />
          </label>
          <label className={labelCls}>
            {locale === "bn" ? "পেশাগত শিরোনাম (বাং)" : "Professional title (BN)"}
            <input
              name="titleBn"
              defaultValue={profile?.titleBn ?? ""}
              maxLength={120}
              className={inputCls}
            />
          </label>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <label className={labelCls}>
            {locale === "bn" ? "সংক্ষিপ্ত বিবরণ (EN)" : "Bio (EN)"}
            <textarea
              name="bioEn"
              defaultValue={profile?.bioEn ?? ""}
              maxLength={800}
              rows={3}
              className={inputCls}
            />
          </label>
          <label className={labelCls}>
            {locale === "bn" ? "সংক্ষিপ্ত বিবরণ (বাং)" : "Bio (BN)"}
            <textarea
              name="bioBn"
              defaultValue={profile?.bioBn ?? ""}
              maxLength={800}
              rows={3}
              className={inputCls}
            />
          </label>
        </div>

        <fieldset>
          <legend className={labelCls}>{locale === "bn" ? "সার্ভিস এলাকা" : "Service districts"}</legend>
          <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 gap-2">
            {BANGLADESH_DISTRICTS.map((district) => (
              <label
                key={district}
                className="flex items-center gap-2 rounded border border-hairline px-3 py-2 text-xs text-ink"
              >
                <input
                  type="checkbox"
                  name="districts"
                  value={district}
                  defaultChecked={profile?.districts.includes(district)}
                />
                {district}
              </label>
            ))}
          </div>
        </fieldset>

        <label className={labelCls}>
          {locale === "bn" ? "দক্ষতা (কমা দিয়ে আলাদা করুন)" : "Skills (comma separated)"}
          <input
            value={skillsText}
            onChange={(e) => setSkillsText(e.target.value)}
            maxLength={300}
            className={inputCls}
            placeholder="LARGE_FORMAT, WATERPROOFING, SUBSTRATE_PREP"
          />
        </label>

        <div className="grid sm:grid-cols-2 gap-4">
          <label className={labelCls}>
            {locale === "bn" ? "সেবা হার (৳, ঐচ্ছিক)" : "Service rate (৳, optional)"}
            <input
              name="rateBdt"
              type="number"
              min={0}
              defaultValue={profile?.rateBdt ?? ""}
              className={inputCls}
            />
          </label>
          <label className={labelCls}>
            {locale === "bn" ? "হারের একক" : "Rate unit"}
            <select name="rateUnit" defaultValue={profile?.rateUnit ?? "DAY"} className={inputCls}>
              <option value="DAY">{locale === "bn" ? "দিন" : "Day"}</option>
              <option value="SQFT">{locale === "bn" ? "বর্গফুট" : "Sq.ft"}</option>
              <option value="PROJECT">{locale === "bn" ? "প্রকল্প" : "Project"}</option>
            </select>
          </label>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="submit"
            disabled={saving || submitting}
            className="min-h-[44px] px-6 rounded bg-accent hover:bg-accent-hover text-white text-sm font-semibold disabled:opacity-50"
          >
            {saving
              ? locale === "bn" ? "সংরক্ষণ হচ্ছে..." : "Saving..."
              : locale === "bn" ? "প্রোফাইল সংরক্ষণ করুন" : "Save Profile"}
          </button>
          <button
            type="button"
            disabled={saving || submitting}
            onClick={() => void save(true)}
            className="min-h-[44px] px-6 rounded border border-accent text-accent text-sm font-semibold hover:bg-muted disabled:opacity-50"
          >
            {submitting
              ? locale === "bn" ? "জমা হচ্ছে..." : "Submitting..."
              : locale === "bn" ? "যাচাইয়ের জন্য জমা দিন" : "Submit for Verification"}
          </button>
        </div>
      </form>
    </div>
  );
}
