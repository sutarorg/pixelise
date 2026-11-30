/**
 * Testimonial records supplied by the owner (exact copy, 30 Nov 2026).
 *
 * PUBLICATION RULE: a testimonial may render publicly only when
 * `status === "verified"`, meaning the owner has confirmed the reviewer is a
 * real customer, the statement is authentic, and written consent for public
 * use is on file (`consentReference`). Do not add company names, job titles,
 * photos, star ratings or results that were not supplied. Prompt 5's admin
 * approval workflow will move these records into the database.
 */
export type TestimonialStatus = "pending_verification" | "verified" | "rejected";

export type Testimonial = {
  id: string;
  name: string;
  quote: string;
  status: TestimonialStatus;
  /** Star rating only if genuinely supplied by the reviewer. */
  rating: number | null;
  consentReference: string | null;
  verifiedOn: string | null;
};

export const testimonials: Testimonial[] = [
  {
    id: "t-aarav-malhotra",
    name: "Aarav Malhotra",
    quote:
      "Honestly, I wasn't expecting such a great experience! Everything felt effortless, the team was amazing, and I'm genuinely happy with the results.",
    status: "pending_verification",
    rating: null,
    consentReference: null,
    verifiedOn: null,
  },
  {
    id: "t-priya-desai",
    name: "Priya Desai",
    quote:
      "Where do I even begin? From the first interaction to the final result, everything was just WOW! Totally worth it.",
    status: "pending_verification",
    rating: null,
    consentReference: null,
    verifiedOn: null,
  },
  {
    id: "t-rohan-mehta",
    name: "Rohan Mehta",
    quote:
      "No exaggeration, these guys really know what they're doing! Super smooth experience, great communication, and results that speak for themselves.",
    status: "pending_verification",
    rating: null,
    consentReference: null,
    verifiedOn: null,
  },
  {
    id: "t-sneha-kulkarni",
    name: "Sneha Kulkarni",
    quote:
      "I usually don't leave reviews, but this experience deserves one! Loved the attention to detail and the way everything was handled.",
    status: "pending_verification",
    rating: null,
    consentReference: null,
    verifiedOn: null,
  },
  {
    id: "t-kabir-shah",
    name: "Kabir Shah",
    quote:
      "A big thumbs up from my side! The whole process was hassle-free, the support was fantastic, and the experience felt genuinely personal.",
    status: "pending_verification",
    rating: null,
    consentReference: null,
    verifiedOn: null,
  },
];

export const publishedTestimonials = testimonials.filter(
  (t) => t.status === "verified" && t.consentReference !== null,
);
