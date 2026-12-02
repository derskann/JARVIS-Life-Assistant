export const DAYS_OF_WEEK = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

export type SportGoal = {
  id: string;
  name: string;
  level: string;
  objectives: string;
  trainingDays: string[];
};

export type GameGoal = {
  id: string;
  name: string;
  currentRank: string;
  desiredRank: string;
  weaknesses: string[];
  objectives: string;
};

export type PersonalProfile = {
  firstName: string;
  age: string;
  country: string;
  timeZone: string;
  language: string;
};

export type AcademicProfile = {
  educationLevel: string;
  school: string;
  strengths: string[];
  improvementSubjects: string[];
  targetGrades: string;
  universities: string[];
  achievements: string;
};

export type CareerProfile = {
  desiredCareer: string;
  fieldsOfInterest: string[];
  skillsToDevelop: string[];
  longTermAmbitions: string;
};

export type GamingProfile = {
  games: GameGoal[];
};

export type AvailabilityProfile = {
  schoolWorkHours: string;
  weekdayHours: string;
  weekendHours: string;
  studyPeriods: string[];
  sportsDays: string[];
  sleepStart: string;
  sleepEnd: string;
};

export type UserProfile = {
  personal: PersonalProfile;
  academic: AcademicProfile;
  career: CareerProfile;
  sports: SportGoal[];
  gaming: GamingProfile;
  personalGoals: string[];
  availability: AvailabilityProfile;
  updatedAt: string;
};

export type OnboardingDraft = {
  step: number;
  profile: UserProfile;
};

export type ProfileStorageSnapshot = {
  savedProfile: UserProfile | null;
  draft: OnboardingDraft | null;
  error: string | null;
};

export function createEmptyProfile(): UserProfile {
  return {
    personal: {
      firstName: "",
      age: "",
      country: "",
      timeZone: "UTC",
      language: "English",
    },
    academic: {
      educationLevel: "",
      school: "",
      strengths: [],
      improvementSubjects: [],
      targetGrades: "",
      universities: [],
      achievements: "",
    },
    career: {
      desiredCareer: "",
      fieldsOfInterest: [],
      skillsToDevelop: [],
      longTermAmbitions: "",
    },
    sports: [],
    gaming: { games: [] },
    personalGoals: [],
    availability: {
      schoolWorkHours: "",
      weekdayHours: "",
      weekendHours: "",
      studyPeriods: [],
      sportsDays: [],
      sleepStart: "",
      sleepEnd: "",
    },
    updatedAt: "",
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasStringArray(value: unknown) {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function isSportGoal(value: unknown): value is SportGoal {
  return isRecord(value)
    && typeof value.id === "string"
    && typeof value.name === "string"
    && typeof value.level === "string"
    && typeof value.objectives === "string"
    && hasStringArray(value.trainingDays);
}

function isGameGoal(value: unknown): value is GameGoal {
  return isRecord(value)
    && typeof value.id === "string"
    && typeof value.name === "string"
    && typeof value.currentRank === "string"
    && typeof value.desiredRank === "string"
    && hasStringArray(value.weaknesses)
    && typeof value.objectives === "string";
}

export function isUserProfile(value: unknown): value is UserProfile {
  if (!isRecord(value)) return false;
  const personal = value.personal;
  const academic = value.academic;
  const career = value.career;
  const gaming = value.gaming;
  const availability = value.availability;

  return isRecord(personal)
    && ["firstName", "age", "country", "timeZone", "language"].every((key) => typeof personal[key] === "string")
    && isRecord(academic)
    && ["educationLevel", "school", "targetGrades", "achievements"].every((key) => typeof academic[key] === "string")
    && hasStringArray(academic.strengths)
    && hasStringArray(academic.improvementSubjects)
    && hasStringArray(academic.universities)
    && isRecord(career)
    && ["desiredCareer", "longTermAmbitions"].every((key) => typeof career[key] === "string")
    && hasStringArray(career.fieldsOfInterest)
    && hasStringArray(career.skillsToDevelop)
    && Array.isArray(value.sports)
    && value.sports.every(isSportGoal)
    && isRecord(gaming)
    && Array.isArray(gaming.games)
    && gaming.games.every(isGameGoal)
    && hasStringArray(value.personalGoals)
    && isRecord(availability)
    && ["schoolWorkHours", "weekdayHours", "weekendHours", "sleepStart", "sleepEnd"].every((key) => typeof availability[key] === "string")
    && hasStringArray(availability.studyPeriods)
    && hasStringArray(availability.sportsDays)
    && typeof value.updatedAt === "string";
}

function parseJson(value: string | null): unknown | null {
  if (!value) return null;
  return JSON.parse(value) as unknown;
}

export function parseProfileStorageSnapshot(raw: string): ProfileStorageSnapshot {
  if (!raw) return { savedProfile: null, draft: null, error: null };
  try {
    const snapshot: unknown = JSON.parse(raw);
    if (!isRecord(snapshot)) throw new Error("Stored profile data is invalid.");
    if (typeof snapshot.storageError === "string") throw new Error(snapshot.storageError);

    const savedValue = parseJson(typeof snapshot.profile === "string" ? snapshot.profile : null);
    const draftValue = parseJson(typeof snapshot.draft === "string" ? snapshot.draft : null);

    if (savedValue !== null && !isUserProfile(savedValue)) {
      throw new Error("The saved profile data could not be read. Please clear it and start again.");
    }

    let draft: OnboardingDraft | null = null;
    if (draftValue !== null) {
      if (
        !isRecord(draftValue)
        || typeof draftValue.step !== "number"
        || !Number.isInteger(draftValue.step)
        || draftValue.step < 0
        || draftValue.step > 7
        || !isUserProfile(draftValue.profile)
      ) {
        throw new Error("The saved onboarding progress could not be read. Please start again.");
      }
      draft = { step: draftValue.step, profile: draftValue.profile };
    }

    return {
      savedProfile: savedValue as UserProfile | null,
      draft,
      error: null,
    };
  } catch (error) {
    return {
      savedProfile: null,
      draft: null,
      error: error instanceof Error ? error.message : "The saved profile could not be read.",
    };
  }
}
