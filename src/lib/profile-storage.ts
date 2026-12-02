import type { OnboardingDraft, UserProfile } from "@/lib/profile-types";

const PROFILE_KEY = "nexus-ai.profile.v1";
const DRAFT_KEY = "nexus-ai.onboarding-draft.v1";
const PROFILE_EVENT = "nexus-ai-profile-change";

export function subscribeToProfileStorage(onChange: () => void) {
  const handleChange = () => onChange();
  window.addEventListener("storage", handleChange);
  window.addEventListener(PROFILE_EVENT, handleChange);
  return () => {
    window.removeEventListener("storage", handleChange);
    window.removeEventListener(PROFILE_EVENT, handleChange);
  };
}

export function getProfileStorageSnapshot() {
  try {
    return JSON.stringify({
      profile: window.localStorage.getItem(PROFILE_KEY),
      draft: window.localStorage.getItem(DRAFT_KEY),
    });
  } catch (error) {
    return JSON.stringify({
      storageError: error instanceof Error ? error.message : "Browser storage is unavailable.",
    });
  }
}

export function saveOnboardingDraft(profile: UserProfile, step: number) {
  const draft: OnboardingDraft = { profile, step };
  window.localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  window.dispatchEvent(new Event(PROFILE_EVENT));
}

export function saveUserProfile(profile: UserProfile) {
  window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  window.localStorage.removeItem(DRAFT_KEY);
  window.dispatchEvent(new Event(PROFILE_EVENT));
}

export function clearProfileStorage() {
  window.localStorage.removeItem(PROFILE_KEY);
  window.localStorage.removeItem(DRAFT_KEY);
  window.dispatchEvent(new Event(PROFILE_EVENT));
}
