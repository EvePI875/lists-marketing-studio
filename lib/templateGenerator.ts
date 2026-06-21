import type { PropertyFormData, SocialContentPack } from "./types";

const DEFAULT_CTA = "Schedule a showing";

function clean(value: string | undefined): string {
  return (value ?? "").trim();
}

function has(value: string | undefined): boolean {
  return clean(value).length > 0;
}

function splitLines(value: string | undefined): string[] {
  return clean(value)
    .split(/\r?\n|,/)
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 12);
}

function lowerFirst(value: string): string {
  if (!value) return value;
  return value.charAt(0).toLowerCase() + value.slice(1);
}

function joinList(items: string[]): string {
  if (items.length === 0) return "";
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
}

function safeHashtag(value: string): string | null {
  const cleaned = value
    .replace(/&/g, " and ")
    .replace(/[^a-zA-Z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join("");

  return cleaned ? `#${cleaned}` : null;
}

function unique(items: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const item of items) {
    const normalised = item.trim();
    const key = normalised.toLowerCase();
    if (!normalised || seen.has(key)) continue;
    seen.add(key);
    result.push(normalised);
  }

  return result;
}

function compactText(value: string, maxLength: number): string {
  const text = value.replace(/\s+/g, " ").trim();
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength - 1).trim()}…`;
}

function getPropertyPhrase(formData: PropertyFormData): string {
  const bedrooms = clean(formData.bedrooms);
  const propertyType = clean(formData.propertyType) || "property";

  if (bedrooms) {
    return `${bedrooms}-bedroom ${lowerFirst(propertyType)}`;
  }

  return lowerFirst(propertyType);
}

function getContactLine(formData: PropertyFormData): string {
  const parts = [clean(formData.contactName), clean(formData.contactPhone), clean(formData.contactEmail)].filter(Boolean);

  if (parts.length > 0) {
    return parts.join(" | ");
  }

  const brand = clean(formData.brandName);
  return brand || "Contact us";
}

function getCTA(formData: PropertyFormData): string {
  return clean(formData.callToAction) || DEFAULT_CTA;
}

function getStatusIntro(status: string): string {
  const normalised = status.toLowerCase();

  if (normalised.includes("price reduced")) return "Price reduced";
  if (normalised.includes("open house")) return "Open house opportunity";
  if (normalised.includes("coming soon")) return "Coming soon";
  if (normalised.includes("under contract")) return "Under contract";
  if (normalised.includes("pending")) return "Pending";
  if (normalised.includes("sold")) return "Sold";
  if (normalised.includes("rent")) return "For rent";
  if (normalised.includes("active")) return "Active listing";
  if (normalised.includes("sale")) return "For sale";

  return "Just listed";
}

function getAudienceLine(formData: PropertyFormData): string {
  const audience = clean(formData.targetAudience);
  if (!audience) return "buyers looking for a well-presented home";
  return audience;
}

function getFeatureSentence(features: string[]): string {
  if (features.length === 0) return "The listing details highlight a practical layout and a comfortable setting.";
  return `Key features include ${joinList(features.slice(0, 5).map(lowerFirst))}.`;
}

function getFactsLine(formData: PropertyFormData): string {
  const facts = [
    has(formData.price) ? clean(formData.price) : "",
    has(formData.squareFeet) ? clean(formData.squareFeet) : "",
    has(formData.propertyDetails) ? clean(formData.propertyDetails) : "",
    has(formData.bathrooms) ? `${clean(formData.bathrooms)} bathroom${clean(formData.bathrooms) === "1" ? "" : "s"}` : ""
  ].filter(Boolean);

  return facts.length > 0 ? facts.join(" • ") : "";
}

function getLocationLine(formData: PropertyFormData): string {
  const location = clean(formData.location);
  return location ? `in ${location}` : "";
}

function buildHashtags(formData: PropertyFormData, features: string[]): string[] {
  const location = clean(formData.location);
  const propertyType = clean(formData.propertyType);
  const status = clean(formData.listingStatus);

  const base = [
    "#RealEstate",
    "#RealEstateAgent",
    "#HomeForSale",
    "#HouseHunting",
    "#HomeSearch",
    "#NewListing",
    safeHashtag(location),
    safeHashtag(`${location} Property`),
    safeHashtag(propertyType),
    safeHashtag(status),
    ...features.slice(0, 5).map(safeHashtag)
  ].filter((tag): tag is string => Boolean(tag));

  return unique(base).slice(0, 16);
}

function buildSafetyChecks(formData: PropertyFormData): string[] {
  const checks = [
    "Confirm the list price, listing status, bedroom count, bathroom count, square footage, and any MLS/HOA details before posting.",
    "Check that every nearby highlight is genuinely verified and not assumed.",
    "Make sure the photos match the features mentioned in the copy.",
    "Avoid adding claims about school ratings, commute times, renovations, HOA fees, property taxes, flood zone, zoning, included appliances, or local amenities unless they are confirmed."
  ];

  if (!has(formData.price)) checks.push("Price is missing, so the generated copy avoids quoting a price.");
  if (!has(formData.propertyDetails)) checks.push("Optional MLS/HOA/property details are missing; add them only if they should appear in marketing copy.");
  if (!has(formData.squareFeet)) checks.push("Square footage is missing; add it if the size should be promoted.");
  if (!has(formData.contactPhone) && !has(formData.contactEmail)) {
    checks.push("No phone number or email was provided, so the copy uses a general call to action.");
  }

  return checks;
}

export function buildTemplateContentPack(formData: PropertyFormData): SocialContentPack {
  const propertyPhrase = getPropertyPhrase(formData);
  const locationLine = getLocationLine(formData);
  const statusIntro = getStatusIntro(clean(formData.listingStatus));
  const features = splitLines(formData.keyFeatures);
  const nearbyHighlights = splitLines(formData.nearbyHighlights);
  const factsLine = getFactsLine(formData);
  const featureSentence = getFeatureSentence(features);
  const audience = getAudienceLine(formData);
  const cta = getCTA(formData);
  const brand = clean(formData.brandName);
  const contactLine = getContactLine(formData);
  const shortDescription = clean(formData.shortDescription);
  const photoNotes = clean(formData.photoNotes);

  const titleLine = `${statusIntro}: ${propertyPhrase}${locationLine ? ` ${locationLine}` : ""}`;
  const brandLine = brand ? `Listed by ${brand}.` : "";
  const nearbyLine = nearbyHighlights.length > 0 ? `Nearby highlights include ${joinList(nearbyHighlights.slice(0, 4).map(lowerFirst))}.` : "";

  const listingSummary = [
    `${propertyPhrase}${locationLine ? ` ${locationLine}` : ""}.`,
    factsLine,
    featureSentence,
    shortDescription
  ]
    .filter(Boolean)
    .join(" ");

  const instagramCaption = [
    `🏡 ${titleLine}`,
    "",
    factsLine ? factsLine : null,
    "",
    shortDescription,
    "",
    featureSentence,
    nearbyLine,
    `Well suited to ${audience}.`,
    "",
    `📩 ${cta}`,
    contactLine ? `Contact: ${contactLine}` : null,
    brandLine
  ]
    .filter((line): line is string => Boolean(line))
    .join("\n");

  const facebookShort = [
    `${titleLine}.`,
    shortDescription,
    featureSentence,
    nearbyLine,
    `${cta}. ${contactLine ? `Contact: ${contactLine}` : ""}`.trim()
  ]
    .filter(Boolean)
    .join("\n\n");

  const facebookLong = [
    titleLine,
    factsLine,
    shortDescription,
    featureSentence,
    nearbyLine,
    `This could be a strong option for ${audience}.`,
    photoNotes ? `Photo notes: ${photoNotes}` : "",
    `${cta}.`,
    contactLine ? `Contact: ${contactLine}` : "",
    brandLine
  ]
    .filter(Boolean)
    .join("\n\n");

  const carouselSlides = unique([
    titleLine,
    factsLine || `${propertyPhrase}${locationLine ? ` ${locationLine}` : ""}`,
    features[0] ? `Feature highlight: ${features[0]}` : "A comfortable home with practical living space",
    features[1] ? `Also includes: ${features[1]}` : "Designed for everyday living",
    nearbyHighlights[0] ? `Nearby: ${nearbyHighlights[0]}` : `Location: ${clean(formData.location) || "See listing details"}`,
    `Ideal for ${audience}`,
    `${cta}`
  ]).slice(0, 7);

  const storyFrames = unique([
    `🏡 ${statusIntro}`,
    `${propertyPhrase}${locationLine ? ` ${locationLine}` : ""}`,
    features[0] ? `Highlight: ${features[0]}` : shortDescription,
    factsLine || `Find out more about this ${propertyPhrase}`,
    `${cta}`,
    contactLine ? `Contact: ${contactLine}` : "Message us for details"
  ]).slice(0, 6);

  const reelScript = [
    `Opening shot: exterior or best hero image. Text on screen: "${statusIntro}".`,
    `Scene 2: show the main living space. Voiceover: "Take a look at this ${propertyPhrase}${locationLine ? ` ${locationLine}` : ""}."`,
    features[0] ? `Scene 3: highlight ${lowerFirst(features[0])}.` : "Scene 3: highlight the main living area.",
    features[1] ? `Scene 4: show ${lowerFirst(features[1])}.` : "Scene 4: show another key room or feature.",
    nearbyHighlights[0] ? `Scene 5: mention ${lowerFirst(nearbyHighlights[0])}.` : `Scene 5: remind viewers this home is aimed at ${audience}.`,
    `Final shot: call-to-action screen. Text on screen: "${cta}".`
  ].join("\n");

  const hashtags = buildHashtags(formData, features);

  return {
    listingSummary,
    safetyChecks: buildSafetyChecks(formData),
    instagram: {
      caption: instagramCaption,
      shortCaption: compactText(`${statusIntro}: ${propertyPhrase}${locationLine ? ` ${locationLine}` : ""}. ${featureSentence} ${cta}.`, 580),
      hashtags,
      storyFrames,
      carouselSlides,
      reelScript
    },
    facebook: {
      shortPost: facebookShort,
      longPost: facebookLong,
      hashtags: hashtags.slice(0, 10)
    },
    alternatives: {
      hooks: unique([
        `${statusIntro}: ${propertyPhrase}${locationLine ? ` ${locationLine}` : ""}`,
        `Looking for a ${propertyPhrase}${locationLine ? ` ${locationLine}` : ""}?`,
        `A well-presented ${propertyPhrase} with features worth seeing`,
        features[0] ? `${features[0]} is just one of the highlights here` : `A fresh property opportunity ${locationLine}`,
        `${clean(formData.location) || "New listing"}: ${propertyPhrase} now available`
      ]),
      callsToAction: unique([
        cta,
        "Message us to find out more.",
        "Get in touch to schedule a showing.",
        "Contact the team for full details.",
        "Save this listing and share it with someone who may be interested."
      ]),
      subjectLines: unique([
        `${statusIntro}: ${propertyPhrase}${locationLine ? ` ${locationLine}` : ""}`,
        `New property content: ${clean(formData.propertyTitle) || propertyPhrase}`,
        `Showing opportunity: ${propertyPhrase}`,
        `${clean(formData.location) || "Property"} listing ready to share`,
        `Social post draft for ${clean(formData.propertyTitle) || propertyPhrase}`
      ])
    },
    postingPlan: {
      bestUse:
        "Use the Instagram caption for the main listing post, the carousel slides for a swipeable property overview, the story frames for quick mobile updates, and the Facebook long post where more detail is useful.",
      suggestedSchedule: [
        "Day 1 morning: publish the main Instagram caption and Facebook long post.",
        "Day 1 evening: share the story frames with a showing call to action.",
        "Day 2: post the carousel slide sequence focusing on the strongest property features.",
        "Day 3 or 4: use one alternative hook with the short caption as a reminder post.",
        "After any update: regenerate using the new listing status, such as price reduced, open house, under contract, pending, or sold."
      ]
    }
  };
}
