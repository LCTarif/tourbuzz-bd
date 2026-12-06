import { z } from "zod";
import { takaToPaisa } from "./trip-format";

export const SCENES = ["hill", "river", "tent", "beach", "tea"] as const;
export type TripScene = (typeof SCENES)[number];

export type CreateTripState = {
  error?: string;
  fieldErrors?: Partial<
    Record<
      "title" | "startDate" | "endDate" | "startDistrict" | "destinations" | "budget" | "scene",
      string
    >
  >;
};

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Tarikh ta thik moto dao.")
  .optional()
  .or(z.literal("").transform(() => undefined));

const districtId = z.coerce.number().int().min(1).max(64);

export const createTripSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(2, "Trip er nam kompokkhe 2 akkhor.")
      .max(80, "Nam 80 akkhor er moddhe."),
    startDate: isoDate,
    endDate: isoDate,
    startDistrict: z
      .string()
      .optional()
      .transform((v) => (v ? Number(v) : undefined))
      .pipe(z.number().int().min(1).max(64).optional()),
    destinations: z
      .array(districtId)
      .min(1, "Kothay jabe? Kompokkhe ekta district bachai koro.")
      .max(10, "Ekta trip e 10 tar beshi district na.")
      .refine((ids) => new Set(ids).size === ids.length, "Ek district dui bar dewa jabe na."),
    scene: z.enum(SCENES, "Ekta cover scene bachai koro."),
    budget: z
      .string()
      .optional()
      .transform((v, ctx) => {
        const paisa = takaToPaisa(v ?? "");
        if (paisa !== null && (Number.isNaN(paisa) || paisa > 10_000_000_000)) {
          ctx.addIssue({
            code: "custom",
            message: "Budget ta shudhu taka te lekho (jemon 15000).",
          });
          return z.NEVER;
        }
        return paisa;
      }),
  })
  .superRefine((v, ctx) => {
    if (v.startDate && v.endDate) {
      if (v.endDate < v.startDate) {
        ctx.addIssue({
          code: "custom",
          path: ["endDate"],
          message: "Fera'r din shuru'r age hote pare na.",
        });
      } else if ((Date.parse(v.endDate) - Date.parse(v.startDate)) / 86_400_000 > 59) {
        ctx.addIssue({
          code: "custom",
          path: ["endDate"],
          message: "Trip 60 din er beshi hobe na.",
        });
      }
    }
    if (v.endDate && !v.startDate) {
      ctx.addIssue({ code: "custom", path: ["startDate"], message: "Shuru'r tarikh o dao." });
    }
  });

export type CreateTripInput = z.infer<typeof createTripSchema>;

/** Reads the create-trip form. Destinations come as repeated "destinations" fields. */
export function readCreateTripForm(formData: FormData) {
  const str = (k: string) => {
    const v = formData.get(k);
    return typeof v === "string" ? v : "";
  };
  return {
    title: str("title"),
    startDate: str("startDate"),
    endDate: str("endDate"),
    startDistrict: str("startDistrict"),
    destinations: formData.getAll("destinations").filter((v): v is string => typeof v === "string"),
    scene: str("scene"),
    budget: str("budget"),
  };
}
