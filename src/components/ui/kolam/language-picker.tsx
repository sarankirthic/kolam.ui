"use client";
import { cn } from "@/lib/utils";
import { useId } from "react";
import { useControlled } from "@/lib/kolam/utils";

/** The 22 languages listed in the Eighth Schedule of the Constitution, and English. `letter` is one from its script. */
export const INDIAN_LANGUAGES = [
  { code: "en", name: "English", own: "English", letter: "A" },
  { code: "hi", name: "Hindi", own: "हिन्दी", letter: "अ" },
  { code: "bn", name: "Bengali", own: "বাংলা", letter: "অ" },
  { code: "te", name: "Telugu", own: "తెలుగు", letter: "అ" },
  { code: "mr", name: "Marathi", own: "मराठी", letter: "म" },
  { code: "ta", name: "Tamil", own: "தமிழ்", letter: "அ" },
  { code: "gu", name: "Gujarati", own: "ગુજરાતી", letter: "અ" },
  { code: "ur", name: "Urdu", own: "اردو", letter: "ع", rtl: true },
  { code: "kn", name: "Kannada", own: "ಕನ್ನಡ", letter: "ಅ" },
  { code: "or", name: "Odia", own: "ଓଡ଼ିଆ", letter: "ଅ" },
  { code: "ml", name: "Malayalam", own: "മലയാളം", letter: "അ" },
  { code: "pa", name: "Punjabi", own: "ਪੰਜਾਬੀ", letter: "ਅ" },
  { code: "as", name: "Assamese", own: "অসমীয়া", letter: "ৰ" },
  { code: "mai", name: "Maithili", own: "मैथिली", letter: "अ" },
  { code: "sat", name: "Santali", own: "ᱥᱟᱱᱛᱟᱲᱤ", letter: "ᱚ" },
  { code: "ks", name: "Kashmiri", own: "کٲشُر", letter: "ک", rtl: true },
  { code: "ne", name: "Nepali", own: "नेपाली", letter: "अ" },
  { code: "sd", name: "Sindhi", own: "سنڌي", letter: "س", rtl: true },
  { code: "doi", name: "Dogri", own: "डोगरी", letter: "ड" },
  { code: "kok", name: "Konkani", own: "कोंकणी", letter: "क" },
  { code: "mni", name: "Manipuri", own: "ꯃꯩꯇꯩꯂꯣꯟ", letter: "ꯃ" },
  { code: "brx", name: "Bodo", own: "बर'", letter: "ब" },
  { code: "sa", name: "Sanskrit", own: "संस्कृतम्", letter: "अ" },
];

/** Choose an Indian language by its own name and script. */
export function LanguagePicker({
  value,
  defaultValue = "en",
  onValueChange,
  codes,
  label = "Language",
  className,
}: {
  value?: string;
  defaultValue?: string;
  onValueChange?: (code: string) => void;
  /** The languages your app has, in the order to show them. All 23 if left out. */
  codes?: string[];
  label?: string;
  className?: string;
}) {
  const name = useId();
  const [current, set] = useControlled(value, defaultValue, onValueChange);
  const list = codes ? codes.flatMap((c) => INDIAN_LANGUAGES.filter((l) => l.code === c)) : INDIAN_LANGUAGES;
  return (
    <fieldset className={cn("@container w-full", className)}>
      <legend className="sr-only">{label}</legend>
      <div className="grid grid-cols-2 gap-2.5 @md:grid-cols-3 @2xl:grid-cols-4">
        {list.map((l) => (
          <label
            key={l.code}
            className="relative flex h-18 items-center overflow-hidden rounded-lg bg-card px-4 shadow-raised transition-[background-color,color,scale] duration-200 ease-spring select-none hover:bg-muted active:scale-97 has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
          >
            <input type="radio" name={name} value={l.code} checked={current === l.code} aria-label={l.name} onChange={() => set(l.code)} className="absolute inset-0 cursor-pointer opacity-0" />
            <span aria-hidden className="min-w-0">
              <span lang={l.code} dir={l.rtl ? "rtl" : undefined} className="block truncate text-base leading-7 font-medium">
                {l.own}
              </span>
              {l.own !== l.name && <span className="block text-xs opacity-70">{l.name}</span>}
            </span>
            <span aria-hidden lang={l.code} className="absolute end-2 text-5xl leading-none opacity-10">
              {l.letter}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
