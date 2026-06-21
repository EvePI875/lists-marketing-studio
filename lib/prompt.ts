import type { PropertyFormData } from "./types";

export const contentPackSchema = {
  type: "object",
  additionalProperties: false,
  required: [
    "listingSummary",
    "safetyChecks",
    "instagram",
    "facebook",
    "alternatives",
    "postingPlan"
  ],
  properties: {
    listingSummary: {
      type: "string",
      description: "A concise plain-English summary of the listing using only user-provided facts."
    },
    safetyChecks: {
      type: "array",
      description: "Potential compliance or accuracy checks the user should review before posting.",
      items: { type: "string" }
    },
    instagram: {
      type: "object",
      additionalProperties: false,
      required: ["caption", "shortCaption", "hashtags", "storyFrames", "carouselSlides", "reelScript"],
      properties: {
        caption: { type: "string" },
        shortCaption: { type: "string" },
        hashtags: { type: "array", "items": { type: "string" } },
        storyFrames: { type: "array", "items": { type: "string" } },
        carouselSlides: { type: "array", "items": { type: "string" } },
        reelScript: { type: "string" }
      }
    },
    facebook: {
      type: "object",
      additionalProperties: false,
      required: ["shortPost", "longPost", "hashtags"],
      properties: {
        shortPost: { type: "string" },
        longPost: { type: "string" },
        hashtags: { type: "array", "items": { type: "string" } }
      }
    },
    alternatives: {
      type: "object",
      additionalProperties: false,
      required: ["hooks", "callsToAction", "subjectLines"],
      properties: {
        hooks: { type: "array", "items": { type: "string" } },
        callsToAction: { type: "array", "items": { type: "string" } },
        subjectLines: { type: "array", "items": { type: "string" } }
      }
    },
    postingPlan: {
      type: "object",
      additionalProperties: false,
      required: ["bestUse", "suggestedSchedule"],
      properties: {
        bestUse: { type: "string" },
        suggestedSchedule: { type: "array", "items": { type: "string" } }
      }
    }
  }
} as const;

const clean = (value: string) => value.trim() || "Not provided";

export function buildPropertyPrompt(formData: PropertyFormData): string {
  return `
Create a property marketing content pack for Instagram and Facebook.

CRITICAL RULES:
- Use only the facts provided by the user.
- Do not invent school ratings, commute times, renovation history, HOA fees, property taxes, flood zone, zoning, lot size, included appliances, parking, or local amenities.
- If a detail is missing, either omit it or add it to safetyChecks as something the user should confirm.
- Keep wording compliant, careful, and not misleading.
- Use American English and U.S. real estate wording.
- Do not include fair-housing or discriminatory targeting language.
- Avoid saying "perfect" or "guaranteed". Use softer phrasing like "well suited", "ideal for buyers seeking", or "offers".
- Return polished, ready-to-copy social media content.

PROPERTY DETAILS:
Property title: ${clean(formData.propertyTitle)}
Property type: ${clean(formData.propertyType)}
Listing status: ${clean(formData.listingStatus)}
Price: ${clean(formData.price)}
Location: ${clean(formData.location)}
Bedrooms: ${clean(formData.bedrooms)}
Bathrooms: ${clean(formData.bathrooms)}
Square feet: ${clean(formData.squareFeet)}
Property details / MLS notes: ${clean(formData.propertyDetails)}
Key features: ${clean(formData.keyFeatures)}
Short description: ${clean(formData.shortDescription)}
Nearby highlights explicitly provided by user: ${clean(formData.nearbyHighlights)}
Target audience: ${clean(formData.targetAudience)}
Tone: ${clean(formData.tone)}
Brand name: ${clean(formData.brandName)}
Contact name: ${clean(formData.contactName)}
Contact phone: ${clean(formData.contactPhone)}
Contact email: ${clean(formData.contactEmail)}
Preferred call to action: ${clean(formData.callToAction)}
Photo notes: ${clean(formData.photoNotes)}
Extra instructions: ${clean(formData.extraInstructions)}

OUTPUT REQUIREMENTS:
- Instagram caption: warm, visual, scannable, with line breaks.
- Instagram short caption: under 600 characters.
- Instagram hashtags: 10 to 18 relevant hashtags, no spaces in hashtags.
- Story frames: 4 to 6 short story-card texts.
- Carousel slides: 5 to 7 slide texts, each short enough to fit on an image.
- Reel script: 20 to 35 seconds, with simple scene prompts.
- Facebook short post: concise and readable.
- Facebook long post: more descriptive, with contact details if provided.
- Alternatives: 5 hooks, 5 calls to action, 5 subject lines suitable for email/newsletter/social scheduler labels.
- Posting plan: one best-use paragraph and 3 to 5 suggested schedule items.
`.trim();
}
