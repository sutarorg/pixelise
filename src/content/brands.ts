/**
 * Brand-name strip. Plain text wordmarks only — no logos are reproduced.
 * `relationshipAuthorized` must stay false until the owner supplies written
 * proof that these brands are Pixelise customers/partners and authorise use.
 */
export const brandStrip = {
  relationshipAuthorized: false,
  names: ["mamaearth", "boAt", "plum", "The Derma Co.", "BEARDO", "WOW Skin Science", "THE MAN COMPANY"],
} as const;

export const brandStripEyebrow = brandStrip.relationshipAuthorized
  ? "Trusted by brands and marketers"
  : "Brands shaping India's consumer landscape";

export const brandStripDisclaimer = brandStrip.relationshipAuthorized
  ? null
  : "Brand names are shown to illustrate the Indian consumer market. They are trademarks of their respective owners, and no affiliation with or endorsement of Pixelise is implied.";
