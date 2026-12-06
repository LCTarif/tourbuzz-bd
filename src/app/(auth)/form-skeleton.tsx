import { PaperSkeleton } from "@/components/jungle/loaders";

/** Placeholder while a form that reads the URL streams in. */
export function FormSkeleton() {
  return (
    <div className="flex flex-col gap-5" aria-busy="true">
      <PaperSkeleton className="h-12" />
      <PaperSkeleton className="h-12" />
      <PaperSkeleton className="h-13" />
    </div>
  );
}
