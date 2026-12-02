"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import Dashboard from "@/components/dashboard";
import OnboardingWizard from "@/components/onboarding-wizard";
import {
  getProfileStorageSnapshot,
  subscribeToProfileStorage,
} from "@/lib/profile-storage";
import { parseProfileStorageSnapshot } from "@/lib/profile-types";

export default function DashboardEntry() {
  const router = useRouter();
  const rawSnapshot = useSyncExternalStore(subscribeToProfileStorage, getProfileStorageSnapshot, () => "");
  const storage = parseProfileStorageSnapshot(rawSnapshot);

  useEffect(() => {
    if (rawSnapshot && !storage.savedProfile && !storage.error) router.replace("/onboarding");
  }, [rawSnapshot, router, storage.error, storage.savedProfile]);

  if (!rawSnapshot) {
    return (
      <main className="dashboard-loading" aria-live="polite">
        <span className="onboarding-brand-mark"><span className="loading-pulse" /></span>
        <p>Preparing your personal command center…</p>
      </main>
    );
  }
  if (storage.error) return <OnboardingWizard mode="onboarding" />;
  if (!storage.savedProfile) {
    return (
      <main className="dashboard-loading" aria-live="polite">
        <span className="onboarding-brand-mark"><span className="loading-pulse" /></span>
        <p>Preparing your personal command center…</p>
      </main>
    );
  }

  return <Dashboard profileName={storage.savedProfile.personal.firstName} />;
}
