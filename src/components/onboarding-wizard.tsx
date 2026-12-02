"use client";

import { useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Dumbbell,
  Gamepad2,
  GraduationCap,
  Heart,
  Plus,
  Sparkles,
  Target,
  Trash2,
  UserRound,
  WandSparkles,
  X,
  type LucideIcon,
} from "lucide-react";
import {
  DAYS_OF_WEEK,
  createEmptyProfile,
  parseProfileStorageSnapshot,
  type AcademicProfile,
  type CareerProfile,
  type GameGoal,
  type PersonalProfile,
  type SportGoal,
  type UserProfile,
} from "@/lib/profile-types";
import {
  clearProfileStorage,
  getProfileStorageSnapshot,
  saveOnboardingDraft,
  saveUserProfile,
  subscribeToProfileStorage,
} from "@/lib/profile-storage";

const EMPTY_PROFILE = createEmptyProfile();
const STEP_TITLES = [
  "About you",
  "Academic ambitions",
  "Career direction",
  "Sports & movement",
  "Gaming",
  "Personal growth",
  "Your availability",
  "Profile summary",
] as const;
const STUDY_PERIODS = ["Early morning", "Morning", "Afternoon", "Evening"] as const;
const LANGUAGES = ["English", "French", "Spanish", "German", "Italian", "Portuguese", "Other"] as const;
const TIME_ZONES = [
  "UTC",
  "Europe/London",
  "Europe/Paris",
  "Europe/Berlin",
  "America/New_York",
  "America/Chicago",
  "America/Los_Angeles",
  "America/Toronto",
  "Asia/Dubai",
  "Asia/Kolkata",
  "Asia/Tokyo",
  "Australia/Sydney",
] as const;
const LEVELS = ["Beginner", "Recreational", "Intermediate", "Advanced", "Competitive"] as const;

function createId() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Your changes could not be saved in this browser.";
}

function Field({
  label,
  hint,
  required,
  children,
}: {
  label: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="onboarding-field">
      <span className="onboarding-label">
        {label}
        {required && <span className="required-mark" aria-label="required"> *</span>}
      </span>
      {children}
      {hint && <p className="field-hint">{hint}</p>}
    </div>
  );
}

function TextInput({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  min,
  max,
  step,
  autoComplete,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  min?: number;
  max?: number;
  step?: number;
  autoComplete?: string;
}) {
  return (
    <Field label={label}>
      <input
        className="onboarding-input"
        type={type}
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        min={min}
        max={max}
        step={step}
        autoComplete={autoComplete}
      />
    </Field>
  );
}

function TextArea({
  label,
  value,
  onChange,
  placeholder,
  rows = 3,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
}) {
  return (
    <Field label={label}>
      <textarea
        className="onboarding-input onboarding-textarea"
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        rows={rows}
      />
    </Field>
  );
}

function SelectInput({
  label,
  value,
  options,
  onChange,
  placeholder = "Choose one",
}: {
  label: string;
  value: string;
  options: readonly string[];
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <Field label={label}>
      <select className="onboarding-input onboarding-select" aria-label={label} value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">{placeholder}</option>
        {options.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
    </Field>
  );
}

function TagInput({
  label,
  values,
  onChange,
  placeholder,
  hint,
}: {
  label: string;
  values: string[];
  onChange: (values: string[]) => void;
  placeholder: string;
  hint?: string;
}) {
  const [entry, setEntry] = useState("");

  function addEntry(value: string) {
    const additions = value.split(",").map((item) => item.trim()).filter(Boolean);
    if (!additions.length) return;
    const unique = additions.filter((item) => !values.some((existing) => existing.toLocaleLowerCase() === item.toLocaleLowerCase()));
    onChange([...values, ...unique]);
    setEntry("");
  }

  return (
    <Field label={label} hint={hint}>
      <div className="tag-input-wrap">
        {values.map((value, index) => (
          <span className="profile-tag" key={`${value}-${index}`}>
            {value}
            <button type="button" aria-label={`Remove ${value}`} onClick={() => onChange(values.filter((_, itemIndex) => itemIndex !== index))}>
              <X size={12} aria-hidden="true" />
            </button>
          </span>
        ))}
        <input
          className="tag-entry"
          value={entry}
          onChange={(event) => setEntry(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === ",") {
              event.preventDefault();
              addEntry(entry);
            }
          }}
          placeholder={values.length ? "Add another…" : placeholder}
          aria-label={`Add to ${label}`}
        />
        {entry.trim() && (
          <button className="tag-add-button" type="button" onClick={() => addEntry(entry)}>
            <Plus size={13} aria-hidden="true" /> Add
          </button>
        )}
      </div>
    </Field>
  );
}

function ChoiceGroup({
  label,
  values,
  options,
  onChange,
}: {
  label: string;
  values: string[];
  options: readonly string[];
  onChange: (values: string[]) => void;
}) {
  function toggle(option: string) {
    onChange(values.includes(option) ? values.filter((value) => value !== option) : [...values, option]);
  }

  return (
    <Field label={label}>
      <div className="choice-group" role="group" aria-label={label}>
        {options.map((option) => {
          const selected = values.includes(option);
          return (
            <button
              className={`choice-chip${selected ? " selected" : ""}`}
              type="button"
              key={option}
              aria-pressed={selected}
              onClick={() => toggle(option)}
            >
              {selected && <Check size={12} aria-hidden="true" />}
              {option}
            </button>
          );
        })}
      </div>
    </Field>
  );
}

function SectionIntro({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <div className="step-intro">
      <span className="onboarding-eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      <p>{description}</p>
    </div>
  );
}

function PersonalStep({
  profile,
  update,
}: {
  profile: PersonalProfile;
  update: (next: PersonalProfile) => void;
}) {
  const set = <K extends keyof PersonalProfile>(key: K, value: PersonalProfile[K]) => update({ ...profile, [key]: value });
  const zones = TIME_ZONES.includes(profile.timeZone as (typeof TIME_ZONES)[number])
    ? TIME_ZONES
    : [profile.timeZone, ...TIME_ZONES];

  return (
    <>
      <SectionIntro eyebrow="01 / THE PERSON BEHIND THE PLAN" title="Let's start with you." description="A few basics help shape a profile that feels personal. Share only what you're comfortable with." />
      <div className="form-grid">
        <TextInput label="First name" value={profile.firstName} onChange={(value) => set("firstName", value)} placeholder="How should JARVIS address you?" autoComplete="given-name" />
        <TextInput label="Age (optional)" type="number" value={profile.age} onChange={(value) => set("age", value)} min={1} max={120} placeholder="Skip if you prefer" />
        <TextInput label="Country" value={profile.country} onChange={(value) => set("country", value)} placeholder="Start typing your country" autoComplete="country-name" />
        <SelectInput label="Time zone" value={profile.timeZone} options={zones} onChange={(value) => set("timeZone", value)} />
        <SelectInput label="Preferred language" value={profile.language} options={LANGUAGES} onChange={(value) => set("language", value)} />
      </div>
      <div className="privacy-note"><Heart size={15} aria-hidden="true" /><span>Your profile stays in this browser for this prototype. Age is optional.</span></div>
    </>
  );
}

function AcademicStep({
  profile,
  update,
}: {
  profile: AcademicProfile;
  update: (next: AcademicProfile) => void;
}) {
  const set = <K extends keyof AcademicProfile>(key: K, value: AcademicProfile[K]) => update({ ...profile, [key]: value });

  return (
    <>
      <SectionIntro eyebrow="02 / LEARNING WITH INTENTION" title="Where do you want to grow?" description="Tell us what you are studying, what comes naturally, and where a little extra support could help." />
      <div className="form-grid">
        <SelectInput
          label="Current education level"
          value={profile.educationLevel}
          options={["Middle school", "High school", "College / university", "Vocational training", "Postgraduate", "Other"]}
          onChange={(value) => set("educationLevel", value)}
        />
        <TextInput label="Current school" value={profile.school} onChange={(value) => set("school", value)} placeholder="School or institution (optional)" />
        <TagInput label="Academic strengths" values={profile.strengths} onChange={(values) => set("strengths", values)} placeholder="e.g. writing, problem solving" hint="Press Enter after each subject or strength." />
        <TagInput label="Subjects to improve" values={profile.improvementSubjects} onChange={(values) => set("improvementSubjects", values)} placeholder="e.g. chemistry, calculus" />
        <TagInput label="Dream universities" values={profile.universities} onChange={(values) => set("universities", values)} placeholder="Add a university, then press Enter" />
        <TextInput label="Target grades (optional)" value={profile.targetGrades} onChange={(value) => set("targetGrades", value)} placeholder="e.g. 85% average or A grades" />
      </div>
      <TextArea label="Academic achievements you're aiming for" value={profile.achievements} onChange={(value) => set("achievements", value)} placeholder="Scholarships, competitions, a qualification, or a personal milestone…" />
    </>
  );
}

function CareerStep({
  profile,
  update,
}: {
  profile: CareerProfile;
  update: (next: CareerProfile) => void;
}) {
  const set = <K extends keyof CareerProfile>(key: K, value: CareerProfile[K]) => update({ ...profile, [key]: value });

  return (
    <>
      <SectionIntro eyebrow="03 / A DIRECTION, NOT A DEADLINE" title="What might your future look like?" description="Your interests can evolve. Think of this as a compass, not a contract." />
      <TextInput label="Career you're curious about" value={profile.desiredCareer} onChange={(value) => set("desiredCareer", value)} placeholder="e.g. software engineer, doctor, founder" />
      <div className="form-grid">
        <TagInput label="Fields of interest" values={profile.fieldsOfInterest} onChange={(values) => set("fieldsOfInterest", values)} placeholder="e.g. computer science, AI, medicine" />
        <TagInput label="Skills to develop" values={profile.skillsToDevelop} onChange={(values) => set("skillsToDevelop", values)} placeholder="e.g. public speaking, Python, leadership" />
      </div>
      <TextArea label="Long-term professional ambitions" value={profile.longTermAmbitions} onChange={(value) => set("longTermAmbitions", value)} placeholder="What kind of work or impact would feel meaningful to you?" />
    </>
  );
}

function SportsStep({
  sports,
  update,
}: {
  sports: SportGoal[];
  update: (next: SportGoal[]) => void;
}) {
  function changeSport(index: number, patch: Partial<SportGoal>) {
    update(sports.map((sport, itemIndex) => itemIndex === index ? { ...sport, ...patch } : sport));
  }

  return (
    <>
      <SectionIntro eyebrow="04 / ENERGY & MOVEMENT" title="Make room for movement." description="Add the sports you enjoy and what you hope to get from them. This step is optional if sports aren't your focus." />
      <div className="repeat-list">
        {sports.map((sport, index) => (
          <article className="repeat-card" key={sport.id}>
            <div className="repeat-card-heading">
              <span className="repeat-card-icon"><Dumbbell size={16} aria-hidden="true" /></span>
              <strong>Sport {index + 1}</strong>
              <button className="icon-remove" type="button" aria-label={`Remove ${sport.name || `sport ${index + 1}`}`} onClick={() => update(sports.filter((_, itemIndex) => itemIndex !== index))}>
                <Trash2 size={14} aria-hidden="true" />
              </button>
            </div>
            <div className="form-grid">
              <TextInput label="Sport" value={sport.name} onChange={(value) => changeSport(index, { name: value })} placeholder="e.g. football, swimming" />
              <SelectInput label="Current level" value={sport.level} options={LEVELS} onChange={(value) => changeSport(index, { level: value })} />
            </div>
            <TextArea label="What would you like to achieve?" value={sport.objectives} onChange={(value) => changeSport(index, { objectives: value })} placeholder="A goal, event, or just feeling stronger…" rows={2} />
            <ChoiceGroup label="Preferred training days" values={sport.trainingDays} options={DAYS_OF_WEEK} onChange={(values) => changeSport(index, { trainingDays: values })} />
          </article>
        ))}
      </div>
      <button className="add-item-button" type="button" onClick={() => update([...sports, { id: createId(), name: "", level: "", objectives: "", trainingDays: [] }])}>
        <Plus size={15} aria-hidden="true" /> Add a sport
      </button>
    </>
  );
}

function GamingStep({
  games,
  update,
}: {
  games: GameGoal[];
  update: (next: GameGoal[]) => void;
}) {
  function changeGame(index: number, patch: Partial<GameGoal>) {
    update(games.map((game, itemIndex) => itemIndex === index ? { ...game, ...patch } : game));
  }

  return (
    <>
      <SectionIntro eyebrow="05 / PLAY WITH PURPOSE" title="Your gaming goals." description="Track the games and goals you care about. You can leave this section empty or add more than one game." />
      <div className="repeat-list">
        {games.map((game, index) => (
          <article className="repeat-card" key={game.id}>
            <div className="repeat-card-heading">
              <span className="repeat-card-icon gaming"><Gamepad2 size={16} aria-hidden="true" /></span>
              <strong>Game {index + 1}</strong>
              <button className="icon-remove" type="button" aria-label={`Remove ${game.name || `game ${index + 1}`}`} onClick={() => update(games.filter((_, itemIndex) => itemIndex !== index))}>
                <Trash2 size={14} aria-hidden="true" />
              </button>
            </div>
            <div className="form-grid">
              <TextInput label="Game" value={game.name} onChange={(value) => changeGame(index, { name: value })} placeholder="e.g. Valorant, Rocket League" />
              <TextInput label="Current rank" value={game.currentRank} onChange={(value) => changeGame(index, { currentRank: value })} placeholder="Optional" />
              <TextInput label="Desired rank" value={game.desiredRank} onChange={(value) => changeGame(index, { desiredRank: value })} placeholder="Where would you like to get?" />
            </div>
            <TagInput label="Weaknesses to work on" values={game.weaknesses} onChange={(values) => changeGame(index, { weaknesses: values })} placeholder="e.g. consistency, positioning" />
            <TextArea label="Gaming objectives" value={game.objectives} onChange={(value) => changeGame(index, { objectives: value })} placeholder="What would progress look like for you?" rows={2} />
          </article>
        ))}
      </div>
      <button className="add-item-button" type="button" onClick={() => update([...games, { id: createId(), name: "", currentRank: "", desiredRank: "", weaknesses: [], objectives: "" }])}>
        <Plus size={15} aria-hidden="true" /> Add a game
      </button>
    </>
  );
}

function PersonalDevelopmentStep({
  goals,
  update,
}: {
  goals: string[];
  update: (next: string[]) => void;
}) {
  return (
    <>
      <SectionIntro eyebrow="06 / BECOMING, AT YOUR OWN PACE" title="What would you like to build?" description="Choose a few meaningful personal goals. These are intentions, not a productivity scorecard." />
      <div className="suggested-goals">
        {["Learn programming", "Read more books", "Learn a language", "Build a new skill", "Improve productivity"].map((goal) => {
          const selected = goals.includes(goal);
          return (
            <button
              className={`suggested-goal${selected ? " selected" : ""}`}
              type="button"
              key={goal}
              aria-pressed={selected}
              onClick={() => update(selected ? goals.filter((item) => item !== goal) : [...goals, goal])}
            >
              <span className="suggested-goal-icon">{selected ? <Check size={15} /> : <Sparkles size={15} />}</span>
              {goal}
              {selected && <CheckCircle2 className="suggested-check" size={15} aria-hidden="true" />}
            </button>
          );
        })}
      </div>
      <TagInput label="Your own goals" values={goals.filter((goal) => !["Learn programming", "Read more books", "Learn a language", "Build a new skill", "Improve productivity"].includes(goal))} onChange={(custom) => {
        const suggested = goals.filter((goal) => ["Learn programming", "Read more books", "Learn a language", "Build a new skill", "Improve productivity"].includes(goal));
        update([...suggested, ...custom]);
      }} placeholder="Add a custom goal and press Enter" hint="You can add as many custom goals as you like." />
    </>
  );
}

function AvailabilityStep({
  profile,
  update,
}: {
  profile: UserProfile["availability"];
  update: (next: UserProfile["availability"]) => void;
}) {
  const set = <K extends keyof UserProfile["availability"]>(key: K, value: UserProfile["availability"][K]) => update({ ...profile, [key]: value });

  return (
    <>
      <SectionIntro eyebrow="07 / REAL LIFE COMES FIRST" title="Design around your real week." description="These are rough limits, not commitments. JARVIS won't create schedules in this phase—this simply records your preferences." />
      <TextInput label="School or work hours" value={profile.schoolWorkHours} onChange={(value) => set("schoolWorkHours", value)} placeholder="e.g. Mon–Fri, 8:30 AM–3:30 PM" />
      <div className="form-grid">
        <TextInput label="Available hours on a typical weekday" type="number" value={profile.weekdayHours} onChange={(value) => set("weekdayHours", value)} min={0} max={16} step={0.5} placeholder="e.g. 3" />
        <TextInput label="Available hours on a typical weekend day" type="number" value={profile.weekendHours} onChange={(value) => set("weekendHours", value)} min={0} max={16} step={0.5} placeholder="e.g. 5" />
      </div>
      <ChoiceGroup label="Preferred study periods" values={profile.studyPeriods} options={STUDY_PERIODS} onChange={(values) => set("studyPeriods", values)} />
      <ChoiceGroup label="Days usually available for sport (optional)" values={profile.sportsDays} options={DAYS_OF_WEEK} onChange={(values) => set("sportsDays", values)} />
      <div className="form-grid">
        <TextInput label="Usual bedtime (optional)" type="time" value={profile.sleepStart} onChange={(value) => set("sleepStart", value)} />
        <TextInput label="Usual wake-up time (optional)" type="time" value={profile.sleepEnd} onChange={(value) => set("sleepEnd", value)} />
      </div>
      <div className="privacy-note"><Clock3 size={15} aria-hidden="true" /><span>Availability is self-reported and stored locally. No schedule is generated in this phase.</span></div>
    </>
  );
}

function SummaryValue({ label, value }: { label: string; value: string }) {
  return (
    <div className="summary-value">
      <span>{label}</span>
      <strong>{value || "Not added yet"}</strong>
    </div>
  );
}

function SummarySection({
  title,
  icon: Icon,
  step,
  onEdit,
  children,
}: {
  title: string;
  icon: LucideIcon;
  step: number;
  onEdit: (step: number) => void;
  children: ReactNode;
}) {
  return (
    <section className="summary-section">
      <div className="summary-section-heading">
        <span className="summary-icon"><Icon size={16} aria-hidden="true" /></span>
        <h3>{title}</h3>
        <button className="summary-edit" type="button" onClick={() => onEdit(step)}>Edit <ChevronRight size={13} aria-hidden="true" /></button>
      </div>
      <div className="summary-section-content">{children}</div>
    </section>
  );
}

function ProfileSummary({ profile, onEdit }: { profile: UserProfile; onEdit: (step: number) => void }) {
  const formatList = (values: string[]) => values.length ? values.join(", ") : "";
  const availability = profile.availability;
  const sports = profile.sports.map((sport) => `${sport.name}${sport.level ? ` · ${sport.level}` : ""}${sport.trainingDays.length ? ` · ${sport.trainingDays.join(", ")}` : ""}`).join("; ");
  const games = profile.gaming.games.map((game) => `${game.name}${game.currentRank ? ` · ${game.currentRank}` : ""}${game.desiredRank ? ` → ${game.desiredRank}` : ""}`).join("; ");
  const weekday = availability.weekdayHours !== "" ? `${availability.weekdayHours} hrs/day weekdays` : "";
  const weekend = availability.weekendHours !== "" ? `${availability.weekendHours} hrs/day weekends` : "";
  const time = [availability.sleepStart && `Bed ${availability.sleepStart}`, availability.sleepEnd && `Up ${availability.sleepEnd}`].filter(Boolean).join(" · ");

  return (
    <div className="summary-list">
      <SummarySection title="Personal information" icon={UserRound} step={0} onEdit={onEdit}>
        <SummaryValue label="First name" value={profile.personal.firstName} />
        {profile.personal.age && <SummaryValue label="Age" value={profile.personal.age} />}
        <SummaryValue label="Country" value={profile.personal.country} />
        <SummaryValue label="Time zone · language" value={[profile.personal.timeZone, profile.personal.language].filter(Boolean).join(" · ")} />
      </SummarySection>
      <SummarySection title="Academic ambitions" icon={GraduationCap} step={1} onEdit={onEdit}>
        <SummaryValue label="Education · school" value={[profile.academic.educationLevel, profile.academic.school].filter(Boolean).join(" · ")} />
        <SummaryValue label="Strengths" value={formatList(profile.academic.strengths)} />
        <SummaryValue label="To improve" value={formatList(profile.academic.improvementSubjects)} />
        <SummaryValue label="Universities" value={formatList(profile.academic.universities)} />
        <SummaryValue label="Target · achievements" value={[profile.academic.targetGrades, profile.academic.achievements].filter(Boolean).join(" · ")} />
      </SummarySection>
      <SummarySection title="Career direction" icon={Target} step={2} onEdit={onEdit}>
        <SummaryValue label="Career · fields" value={[profile.career.desiredCareer, ...profile.career.fieldsOfInterest].filter(Boolean).join(" · ")} />
        <SummaryValue label="Skills to develop" value={formatList(profile.career.skillsToDevelop)} />
        <SummaryValue label="Long-term ambitions" value={profile.career.longTermAmbitions} />
      </SummarySection>
      <SummarySection title="Sports & movement" icon={Dumbbell} step={3} onEdit={onEdit}>
        <SummaryValue label="Sports" value={sports} />
        <SummaryValue label="Training goals" value={profile.sports.map((sport) => sport.objectives).filter(Boolean).join("; ")} />
      </SummarySection>
      <SummarySection title="Gaming" icon={Gamepad2} step={4} onEdit={onEdit}>
        <SummaryValue label="Games · ranks" value={games} />
        <SummaryValue label="Weaknesses to work on" value={profile.gaming.games.map((game) => game.weaknesses.join(", ")).filter(Boolean).join("; ")} />
        <SummaryValue label="Objectives" value={profile.gaming.games.map((game) => game.objectives).filter(Boolean).join("; ")} />
      </SummarySection>
      <SummarySection title="Personal development" icon={BookOpen} step={5} onEdit={onEdit}>
        <SummaryValue label="Goals" value={formatList(profile.personalGoals)} />
      </SummarySection>
      <SummarySection title="Availability" icon={Clock3} step={6} onEdit={onEdit}>
        <SummaryValue label="School / work" value={availability.schoolWorkHours} />
        <SummaryValue label="Available time" value={[weekday, weekend].filter(Boolean).join(" · ")} />
        <SummaryValue label="Study periods · sport days" value={[...availability.studyPeriods, ...availability.sportsDays].join(" · ")} />
        <SummaryValue label="Sleep preference" value={time} />
      </SummarySection>
    </div>
  );
}

export default function OnboardingWizard({ mode }: { mode: "onboarding" | "settings" }) {
  const router = useRouter();
  const rawSnapshot = useSyncExternalStore(subscribeToProfileStorage, getProfileStorageSnapshot, () => "");
  const storage = parseProfileStorageSnapshot(rawSnapshot);
  const profile = storage.draft?.profile ?? storage.savedProfile ?? EMPTY_PROFILE;
  const [step, setStep] = useState(0);
  const currentStep = storage.draft?.step ?? (mode === "settings" && storage.savedProfile ? STEP_TITLES.length - 1 : step);
  const [validationMessage, setValidationMessage] = useState("");
  const [saveMessage, setSaveMessage] = useState("");
  const [storageMessage, setStorageMessage] = useState("");
  const [completed, setCompleted] = useState(false);

  function updateProfile(transform: (previous: UserProfile) => UserProfile) {
    const next = transform(profile);
    setStorageMessage("");
    setSaveMessage("");
    setValidationMessage("");
    try {
      saveOnboardingDraft(next, currentStep);
    } catch (error) {
      setStorageMessage(errorMessage(error));
    }
  }

  function goToStep(nextStep: number) {
    setValidationMessage("");
    setSaveMessage("");
    try {
      saveOnboardingDraft(profile, nextStep);
      setStep(nextStep);
    } catch (error) {
      setStorageMessage(errorMessage(error));
    }
  }

  function validationError(stepIndex: number) {
    if (stepIndex === 0) {
      if (!profile.personal.firstName.trim()) return "Add your first name to continue.";
      if (profile.personal.age && (!Number.isFinite(Number(profile.personal.age)) || Number(profile.personal.age) < 1 || Number(profile.personal.age) > 120)) {
        return "Enter an age between 1 and 120, or leave it blank.";
      }
    }
    if (stepIndex === 1 && !profile.academic.educationLevel) return "Choose your current education level.";
    if (stepIndex === 2 && !profile.career.desiredCareer.trim() && !profile.career.fieldsOfInterest.length && !profile.career.skillsToDevelop.length) {
      return "Add a career, field, or skill that interests you.";
    }
    if (stepIndex === 3 && profile.sports.some((sport) => !sport.name.trim() || !sport.level || !sport.objectives.trim() || !sport.trainingDays.length)) {
      return "Each sport needs a name, level, objective, and at least one training day. Remove any blank entries to continue.";
    }
    if (stepIndex === 4 && profile.gaming.games.some((game) => (
      !game.name.trim()
      || !game.currentRank.trim()
      || !game.desiredRank.trim()
      || !game.weaknesses.length
      || !game.objectives.trim()
    ))) {
      return "Each game needs current and desired ranks, a weakness, and an objective. Remove any blank entries to continue.";
    }
    if (stepIndex === 5 && !profile.personalGoals.length) return "Choose or add at least one personal development goal.";
    if (stepIndex === 6) {
      const { weekdayHours, weekendHours } = profile.availability;
      if (weekdayHours === "" || weekendHours === "") return "Add your typical available hours for weekdays and weekends.";
      const invalidHours = [weekdayHours, weekendHours].some((hours) => !Number.isFinite(Number(hours)) || Number(hours) < 0 || Number(hours) > 16);
      if (invalidHours) return "Enter available hours from 0 to 16 per day. You can use half-hour increments.";
      if (!profile.availability.studyPeriods.length) return "Choose at least one study period that works for you.";
    }
    return "";
  }

  function handleNext(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const issue = validationError(currentStep);
    if (issue) {
      setValidationMessage(issue);
      return;
    }
    if (currentStep === STEP_TITLES.length - 1) {
      try {
        saveUserProfile({ ...profile, updatedAt: new Date().toISOString() });
        setCompleted(true);
      } catch (error) {
        setStorageMessage(errorMessage(error));
      }
      return;
    }
    goToStep(currentStep + 1);
  }

  function saveProgress() {
    try {
      saveOnboardingDraft(profile, currentStep);
      setStorageMessage("");
      setSaveMessage("Progress saved on this device.");
    } catch (error) {
      setStorageMessage(errorMessage(error));
    }
  }

  const isEditing = mode === "settings" || Boolean(storage.savedProfile);

  return (
    <main className="onboarding-page">
      <div className="onboarding-shell">
        <header className="onboarding-topbar">
          <Link className="onboarding-brand" href="/">
            <span className="onboarding-brand-mark"><Sparkles size={17} aria-hidden="true" /></span>
            <span>NEXUS <b>AI</b><small>PERSONAL COMMAND</small></span>
          </Link>
          <div className="onboarding-topbar-right">
            <span className="local-save-indicator"><span /> LOCAL PROFILE</span>
            {storage.savedProfile
              ? <Link className="onboarding-exit" href="/">Back to dashboard</Link>
              : <span className="onboarding-exit">Progress saves automatically</span>}
          </div>
        </header>

        {storage.error ? (
          <section className="onboarding-error-panel" role="alert">
            <span className="onboarding-error-icon"><X size={20} /></span>
            <h1>We couldn&apos;t read this profile.</h1>
            <p>{storage.error}</p>
            <p>Your profile is stored only in this browser. You can remove this local copy and start a fresh profile.</p>
            <button className="onboarding-secondary-button" type="button" onClick={() => {
              try {
                clearProfileStorage();
                setStep(0);
                setStorageMessage("");
              } catch (error) {
                setStorageMessage(errorMessage(error));
              }
            }}>
              Start with a fresh profile
            </button>
          </section>
        ) : completed ? (
          <section className="onboarding-complete" aria-live="polite">
            <span className="complete-orbit"><span><Check size={34} strokeWidth={1.6} /></span></span>
            <span className="onboarding-eyebrow">PROFILE INITIALIZED</span>
            <h1>Welcome, {profile.personal.firstName}.</h1>
            <p>Profile initialized. I now have a better understanding of your ambitions. Let&apos;s build your strategy.</p>
            <p className="completion-note">Your profile is saved in this browser. Personalized recommendations are not active yet.</p>
            <button className="onboarding-primary-button" type="button" onClick={() => router.push("/")}>
              Return to dashboard <ArrowRight size={16} aria-hidden="true" />
            </button>
          </section>
        ) : (
          <>
            <div className="onboarding-heading">
              <span className="onboarding-eyebrow">{isEditing ? "PERSONAL PROFILE" : "INITIALIZING YOUR PROFILE"}</span>
              <h1>{isEditing ? "Your profile, your direction." : "Let's build your starting point."}</h1>
              <p>Move at your own pace. Your progress is saved on this device as you go.</p>
            </div>

            <div className="wizard-progress">
              <div className="wizard-progress-copy">
                <span>STEP {currentStep + 1} <span className="progress-slash">/</span> {STEP_TITLES.length}</span>
                <strong>{STEP_TITLES[currentStep]}</strong>
              </div>
              <div className="wizard-progress-track" role="progressbar" aria-label="Onboarding progress" aria-valuenow={currentStep + 1} aria-valuemin={1} aria-valuemax={STEP_TITLES.length}>
                <span style={{ width: `${((currentStep + 1) / STEP_TITLES.length) * 100}%` }} />
              </div>
              <div className="wizard-step-dots" aria-label={`Step ${currentStep + 1} of ${STEP_TITLES.length}`}>
                {STEP_TITLES.map((title, index) => (
                  <span className={index < currentStep ? "complete" : index === currentStep ? "current" : ""} key={title} aria-hidden="true" />
                ))}
              </div>
            </div>

            <form className="wizard-card" onSubmit={handleNext} key={currentStep}>
              {currentStep === 0 && (
                <PersonalStep profile={profile.personal} update={(personal) => updateProfile((previous) => ({ ...previous, personal }))} />
              )}
              {currentStep === 1 && (
                <AcademicStep profile={profile.academic} update={(academic) => updateProfile((previous) => ({ ...previous, academic }))} />
              )}
              {currentStep === 2 && (
                <CareerStep profile={profile.career} update={(career) => updateProfile((previous) => ({ ...previous, career }))} />
              )}
              {currentStep === 3 && (
                <SportsStep sports={profile.sports} update={(sports) => updateProfile((previous) => ({ ...previous, sports }))} />
              )}
              {currentStep === 4 && (
                <GamingStep games={profile.gaming.games} update={(games) => updateProfile((previous) => ({ ...previous, gaming: { games } }))} />
              )}
              {currentStep === 5 && (
                <PersonalDevelopmentStep goals={profile.personalGoals} update={(personalGoals) => updateProfile((previous) => ({ ...previous, personalGoals }))} />
              )}
              {currentStep === 6 && (
                <AvailabilityStep profile={profile.availability} update={(availability) => updateProfile((previous) => ({ ...previous, availability }))} />
              )}
              {currentStep === 7 && (
                <>
                  <SectionIntro
                    eyebrow="08 / READY WHEN YOU ARE"
                    title={profile.personal.firstName ? `Here's your profile, ${profile.personal.firstName}.` : "Here's your profile so far."}
                    description="Take a look through everything you shared. You can edit any section before saving your profile."
                  />
                  <ProfileSummary profile={profile} onEdit={goToStep} />
                  <div className="summary-disclaimer"><Sparkles size={14} aria-hidden="true" /> This profile is saved locally. JARVIS recommendations will come in a later phase.</div>
                </>
              )}

              {validationMessage && <p className="validation-message" role="alert">{validationMessage}</p>}
              {storageMessage && <p className="storage-message" role="alert">{storageMessage}</p>}
              {saveMessage && <p className="save-message" role="status"><CheckCircle2 size={14} aria-hidden="true" />{saveMessage}</p>}

              <footer className="wizard-footer">
                <button
                  className="onboarding-secondary-button"
                  type="button"
                  onClick={() => currentStep > 0 && goToStep(currentStep - 1)}
                  disabled={currentStep === 0}
                >
                  <ArrowLeft size={15} aria-hidden="true" /> Previous
                </button>
                <div className="wizard-footer-actions">
                  <button className="save-progress-button" id="save-progress" type="button" onClick={saveProgress}>
                    Save progress
                  </button>
                  <button className="onboarding-primary-button" type="submit">
                    {currentStep === 7 ? "Confirm profile" : "Continue"}
                    {currentStep === 7 ? <Check size={15} aria-hidden="true" /> : <ArrowRight size={15} aria-hidden="true" />}
                  </button>
                </div>
              </footer>
            </form>

            <p className="wizard-footnote"><WandSparkles size={13} aria-hidden="true" /> No AI recommendations or schedules are generated during setup.</p>
          </>
        )}
      </div>
    </main>
  );
}
