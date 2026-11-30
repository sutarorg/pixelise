import { Clapperboard, Download, FileText, Package, UserRound, type LucideIcon } from "lucide-react";
import { creatorRoster, videoSpec } from "@/config/product";

export type WorkflowStep = { n: string; icon: LucideIcon; title: string; body: string; detail: string[] };

export const workflowSteps: WorkflowStep[] = [
  {
    n: "01",
    icon: Package,
    title: "Add your product",
    body: "Upload product photos or enter a product URL.",
    detail: [
      "Add clear product photos and a short description: what it is, who it's for and why it's different.",
      "If you paste a product page URL, review the details we extract before moving on — you stay in control of every claim.",
    ],
  },
  {
    n: "02",
    icon: UserRound,
    title: "Choose your creator",
    body: `Select one of the ${creatorRoster.total} fictional Indian AI creators.`,
    detail: [
      `Browse ${creatorRoster.categories} categories with ${creatorRoster.perCategory} creators each and pick a persona that fits your audience and product.`,
      "Every creator is an AI-generated adult persona, clearly labelled as fictional.",
    ],
  },
  {
    n: "03",
    icon: FileText,
    title: "Create your script",
    body: "Choose language, objective and tone, then approve the dialogue.",
    detail: [
      "Pixelise drafts a short script with a hook, key benefit and call to action, sized to fit the video length.",
      "Edit anything, choose from languages verified for that creator, and approve it. Nothing is generated until you approve.",
    ],
  },
  {
    n: "04",
    icon: Clapperboard,
    title: "Generate your video",
    body: `${videoSpec.durationSeconds}-second ${videoSpec.resolution} vertical video via Grok Imagine 1.5 Lite.`,
    detail: [
      `Your approved script and the creator's portrait are sent to xAI's Grok Imagine Video 1.5 Lite model to produce a ${videoSpec.durationSeconds}-second, ${videoSpec.resolution}, ${videoSpec.aspectRatio} video with audio.`,
      "Generation runs in the background and you see its real status. A credit is used only when the video is delivered successfully.",
    ],
  },
  {
    n: "05",
    icon: Download,
    title: "Download your ad",
    body: "Preview and download the MP4.",
    detail: [
      "Watch the result before downloading. AI video can vary, so check speech, product details and on-screen look.",
      `Download the ${videoSpec.format} and upload it to Meta, YouTube Shorts or anywhere vertical video runs.`,
    ],
  },
];
