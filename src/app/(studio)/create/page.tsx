"use client";

/**
 * `/create` entry: resume the wizard at the last step the user reached, or
 * start at the first step. The redirect happens after the draft is read so a
 * reload mid-wizard lands on the right step.
 */

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { WIZARD_STEPS } from "@/lib/studio/wizard";
import { loadDraft, loadReached } from "@/lib/studio/wizard-storage";
import { StudioLoading } from "@/components/studio/studio-states";

export default function CreateEntryPage() {
  const router = useRouter();

  useEffect(() => {
    const draft = loadDraft();
    const reached = loadReached();
    // Resume at the furthest step reached, but never past the script step
    // without a draft — start fresh if nothing is saved.
    const target =
      reached > 0 && reached < WIZARD_STEPS.length
        ? WIZARD_STEPS[reached].id
        : "product";
    const hasDraft =
      draft.productId || draft.objective || draft.creatorId || draft.script;
    router.replace(`/create/${hasDraft ? target : "product"}`);
  }, [router]);

  return (
    <div className="mx-auto w-full max-w-3xl">
      <StudioLoading label="Opening the create wizard…" lines={3} />
    </div>
  );
}
