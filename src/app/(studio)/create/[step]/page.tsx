import { notFound } from "next/navigation";
import { CreateWizard } from "@/components/studio/create/create-wizard";
import { WIZARD_STEPS, type WizardStepId } from "@/lib/studio/wizard";

export const metadata = {
  title: "Create ad",
};

export default async function CreateStepPage({
  params,
}: {
  params: Promise<{ step: string }>;
}) {
  const { step } = await params;
  const validSteps = WIZARD_STEPS.map((s) => s.id) as WizardStepId[];
  if (!validSteps.includes(step as WizardStepId)) {
    notFound();
  }
  return <CreateWizard step={step as WizardStepId} />;
}
