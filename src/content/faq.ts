import { creatorRoster, videoSpec } from "@/config/product";
import { creditPackages, formatPrice } from "@/config/packages";

/**
 * FAQ content. Answers must match actual product policy. Anything that
 * depends on an owner decision (credit validity, refunds) defers to the
 * single policy source instead of inventing a rule.
 */
export type FaqItem = {
  id: string;
  question: string;
  answer: string[];
  links?: { label: string; href: string }[];
  /** Shown in the homepage FAQ (6–8 items). */
  home?: boolean;
};

export type FaqGroup = { id: string; title: string; items: FaqItem[] };

const priceList = creditPackages
  .map((p) => `${p.name} ${formatPrice(p.pricePaise)} for ${p.credits} videos`)
  .join(", ");

export const faqGroups: FaqGroup[] = [
  {
    id: "about",
    title: "About Pixelise",
    items: [
      {
        id: "what-is-pixelise",
        home: true,
        question: "What is Pixelise and how does it work?",
        answer: [
          "Pixelise is a self-serve tool for creating short, creator-style video ads for Indian businesses. You add your product, choose one of our fictional Indian AI creators, approve an AI-drafted script, and Pixelise generates a vertical video ad you can preview and download.",
          "It is built for D2C and ecommerce sellers, performance marketers, agencies and small businesses that need more ad creative without booking a shoot for every variation.",
        ],
        links: [{ label: "See the 5-step workflow", href: "/how-it-works" }],
      },
      {
        id: "who-is-it-for",
        question: "Who is Pixelise for?",
        answer: [
          "Indian D2C brands, marketplace and Shopify sellers, performance marketers who test many hooks, agencies producing creative for several clients, and small businesses that want a video ad without hiring a production team.",
        ],
      },
      {
        id: "need-skills",
        question: "Do I need video editing skills?",
        answer: [
          "No. You work through a guided flow: product details, creator, script and generation. There is no timeline editor to learn. You review the finished video before downloading it.",
        ],
      },
    ],
  },
  {
    id: "creators",
    title: "AI creators",
    items: [
      {
        id: "how-many-creators",
        home: true,
        question: "How many AI creators are available?",
        answer: [
          `Pixelise's default roster is ${creatorRoster.total} fictional adult Indian AI creators across ${creatorRoster.categories} categories, with ${creatorRoster.perCategory} creators in each — from beauty and fashion to tech, food, travel and family products.`,
          "Every creator is an AI-generated persona, not a real person or influencer. Their profiles are labelled as AI-generated.",
        ],
        links: [{ label: "Browse the creators", href: "/creators" }],
      },
      {
        id: "real-people",
        question: "Are the creators real people?",
        answer: [
          "No. All default creators are fictional and AI-generated. They are not modelled on celebrities, influencers or private individuals, and all are depicted as adults aged 21 or older.",
        ],
        links: [{ label: "Read our AI disclosure", href: "/ai-disclosure" }],
      },
      {
        id: "same-face",
        question: "Will the creator look exactly the same in every video?",
        answer: [
          "Each video starts from the creator's approved portrait, which helps keep the look consistent. AI video models can still introduce small differences in appearance, expression or detail between generations, so we do not promise perfect identity continuity. You always preview a video before you download it.",
        ],
      },
    ],
  },
  {
    id: "videos",
    title: "Videos and output",
    items: [
      {
        id: "resolution-duration",
        home: true,
        question: "What resolution and duration do I get?",
        answer: [
          `Each standard Pixelise ad is ${videoSpec.durationSeconds} seconds long, ${videoSpec.resolution}, in ${videoSpec.aspectRatio} vertical format, delivered as an ${videoSpec.format} file — sized for Reels, Shorts and Stories placements.`,
        ],
      },
      {
        id: "languages",
        home: true,
        question: "Which languages are supported?",
        answer: [
          "We only offer a language after we have tested it end-to-end with the video model, including how the speech sounds and how well it lines up with the creator's mouth movements.",
          "Each creator profile lists only the languages verified for that creator, and the script step shows the languages available before you spend a credit. If a language isn't listed, it isn't supported yet.",
        ],
      },
      {
        id: "generation-time",
        home: true,
        question: "How long does video generation take?",
        answer: [
          "Videos are generated in the background by our AI video provider, so timing depends on their queue at that moment. Pixelise shows the real status of your job — queued, generating, ready or failed — rather than a simulated progress bar.",
          "We do not guarantee a fixed turnaround time.",
        ],
      },
      {
        id: "exact-words",
        question: "Will the creator say my script word for word?",
        answer: [
          "The video model is guided by your approved script, but AI-generated speech is not always word-perfect and lip-sync can vary. Review each video before downloading it. Short, clear sentences tend to work best within 15 seconds.",
        ],
      },
      {
        id: "product-accuracy",
        question: "Will my product packaging look exactly right?",
        answer: [
          "We use your product details and images to guide the video, but AI generation can alter small details such as label text, logos or packaging shape. Check every video carefully before publishing it, especially for regulated products.",
        ],
      },
    ],
  },
  {
    id: "credits",
    title: "Credits and pricing",
    items: [
      {
        id: "how-credits-work",
        home: true,
        question: "How do credits work?",
        answer: [
          `One credit equals one successfully delivered ${videoSpec.durationSeconds}-second, ${videoSpec.resolution}, ${videoSpec.aspectRatio} video ad. Packs are one-time purchases: ${priceList}.`,
          "There is no subscription and nothing renews automatically.",
        ],
        links: [{ label: "Compare packs", href: "/pricing" }],
      },
      {
        id: "credit-validity",
        question: "Do unused credits expire?",
        answer: [
          "Any validity period for credits is stated on the pricing and checkout pages and in our Refund Policy before you pay. The terms shown at the time of your purchase apply to that purchase.",
        ],
        links: [{ label: "Refund policy", href: "/refund-policy" }],
      },
      {
        id: "gst",
        question: "Are prices inclusive of GST?",
        answer: [
          "Prices are listed in Indian Rupees. Any applicable tax, such as GST, is calculated by our payment provider at checkout and shown clearly before you confirm payment.",
        ],
      },
      {
        id: "payment-methods",
        question: "How do I pay?",
        answer: [
          "Payments are processed securely by our payment provider at checkout. The payment methods available to you are shown on the checkout page. Pixelise never sees or stores your full card details.",
        ],
      },
    ],
  },
  {
    id: "refunds",
    title: "Refunds and failed videos",
    items: [
      {
        id: "failed-video",
        home: true,
        question: "What happens if a video fails to generate?",
        answer: [
          "A credit is only used when a video is successfully delivered to your account. If generation fails or the video cannot be delivered, the credit is not consumed and returns to your balance.",
          "Refunds for purchased packs are handled under our Refund Policy.",
        ],
        links: [{ label: "Read the refund policy", href: "/refund-policy" }],
      },
      {
        id: "dont-like-video",
        question: "What if I don't like a delivered video?",
        answer: [
          "Because generation consumes real AI compute, a successfully delivered video uses its credit even if you choose not to publish it. If a video has a clear technical defect — for example it is corrupted, silent when audio was expected, or the wrong format — contact us and we will review it under the Refund Policy.",
        ],
        links: [{ label: "Contact us", href: "/contact" }],
      },
    ],
  },
  {
    id: "rights",
    title: "Rights and responsible AI",
    items: [
      {
        id: "commercial-rights",
        home: true,
        question: "Can I use the videos commercially?",
        answer: [
          "Yes. Videos you generate can be used to advertise your own products or services, or your clients' if you are an agency, subject to our Terms of Service. You are responsible for the claims your ads make and for complying with advertising rules such as ASCI guidelines.",
        ],
        links: [{ label: "Terms of service", href: "/terms" }],
      },
      {
        id: "disclose-ai",
        question: "Do I need to disclose that the ad is AI-generated?",
        answer: [
          "We recommend clear disclosure and require that you don't present AI creators as real customers or real people endorsing your product. Advertising platforms and Indian advertising standards may also require disclosure of synthetic or AI-generated content.",
        ],
        links: [{ label: "AI disclosure", href: "/ai-disclosure" }],
      },
      {
        id: "what-not-allowed",
        question: "What can't I create?",
        answer: [
          "You may not use Pixelise for misleading health or financial claims, impersonation of real people, content involving minors, sexual content, hate, harassment, or anything illegal. See the Terms of Service for the full acceptable-use rules.",
        ],
      },
    ],
  },
  {
    id: "privacy",
    title: "Privacy and data",
    items: [
      {
        id: "my-uploads",
        question: "What happens to the product photos I upload?",
        answer: [
          "Uploads and generated videos are kept in private storage linked to your account and are accessed through short-lived secure links. We use them to provide the service and do not sell them.",
        ],
        links: [{ label: "Privacy policy", href: "/privacy-policy" }],
      },
    ],
  },
];

export const allFaqItems = faqGroups.flatMap((g) => g.items);
export const homeFaqItems = allFaqItems.filter((i) => i.home);
