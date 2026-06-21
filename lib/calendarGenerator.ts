import type { CalendarItem, CalendarSettings, PropertyFormData, SocialContentPack } from "./types";

const DAY_MS = 24 * 60 * 60 * 1000;

function clean(value: string | undefined): string {
  return (value ?? "").trim();
}

function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * DAY_MS);
}

function formatDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function getStartDate(value: string): Date {
  if (!value) return new Date();
  const date = new Date(`${value}T09:00:00`);
  return Number.isNaN(date.getTime()) ? new Date() : date;
}

function getCampaignDays(value: string): number {
  const match = value.match(/\d+/);
  return match ? Number(match[0]) : 14;
}

function getCadenceDays(intensity: string): number[] {
  const normalised = intensity.toLowerCase();

  if (normalised.includes("light")) return [0, 3, 6, 10, 13, 18, 24, 29];
  if (normalised.includes("heavy")) return [0, 1, 2, 3, 5, 6, 8, 10, 12, 14, 17, 20, 24, 27, 29];

  return [0, 2, 4, 7, 10, 13, 17, 21, 24, 28];
}

function getGoalObjective(goal: string, fallback: string): string {
  const normalised = goal.toLowerCase();

  if (normalised.includes("showing")) return "Drive showing inquiries";
  if (normalised.includes("awareness")) return "Build listing awareness";
  if (normalised.includes("price")) return "Promote the price update";
  if (normalised.includes("open house")) return "Push open house attendance";
  if (normalised.includes("rental")) return "Book more rental inquiries";

  return fallback;
}

function makeCaption(base: string, cta: string, hashtags: string[] = []): string {
  const tagLine = hashtags.length > 0 ? `\n\n${hashtags.slice(0, 10).join(" ")}` : "";
  return `${base.trim()}\n\n${cta.trim()}${tagLine}`.trim();
}

function getCTA(formData: PropertyFormData): string {
  return clean(formData.callToAction) || "Book a showing";
}

function getFeatureLines(formData: PropertyFormData): string[] {
  return clean(formData.keyFeatures)
    .split(/\r?\n|,/)
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 8);
}

function buildPostTemplates(formData: PropertyFormData, contentPack: SocialContentPack, settings: CalendarSettings) {
  const cta = getCTA(formData);
  const title = clean(formData.propertyTitle) || "Property listing";
  const location = clean(formData.location);
  const features = getFeatureLines(formData);
  const goalObjective = getGoalObjective(settings.primaryGoal, "Keep the listing visible");
  const firstFeature = features[0] ?? "the main living space";
  const secondFeature = features[1] ?? "the property layout";

  return [
    {
      channel: "Instagram" as const,
      format: "Main feed post",
      objective: goalObjective,
      time: "09:00",
      caption: contentPack.instagram.caption,
      assetNotes: "Use the strongest exterior or hero image. Add 3-6 supporting photos if posting as a carousel."
    },
    {
      channel: "Facebook" as const,
      format: "Detailed listing post",
      objective: "Give buyers the full listing overview",
      time: "10:30",
      caption: contentPack.facebook.longPost,
      assetNotes: "Use 5-10 property photos. Put the exterior first, then living spaces, kitchen, bedrooms, and backyard/lot if relevant."
    },
    {
      channel: "Instagram" as const,
      format: "Story sequence",
      objective: "Create quick mobile engagement",
      time: "17:30",
      caption: contentPack.instagram.storyFrames.join("\n\n"),
      assetNotes: "Use one story slide per frame. Add a question sticker or message prompt on the final slide."
    },
    {
      channel: "Facebook" as const,
      format: "Short reminder post",
      objective: "Remind local buyers without repeating the full listing",
      time: "12:15",
      caption: makeCaption(contentPack.facebook.shortPost, cta),
      assetNotes: "Use one clean hero image and keep the post visually simple."
    },
    {
      channel: "Instagram" as const,
      format: "Carousel post",
      objective: `Highlight ${firstFeature}`,
      time: "18:00",
      caption: makeCaption(contentPack.instagram.carouselSlides.join("\n"), cta, contentPack.instagram.hashtags),
      assetNotes: "Use the carousel slide text as overlay headings. Match each slide to a relevant property photo."
    },
    {
      channel: "Instagram" as const,
      format: "Reel script",
      objective: "Turn the listing into short-form video content",
      time: "19:00",
      caption: contentPack.instagram.reelScript,
      assetNotes: "Film or use still-image clips in the order described by the script. Keep it under 30 seconds."
    },
    {
      channel: "Facebook" as const,
      format: "Feature spotlight",
      objective: `Promote ${secondFeature}`,
      time: "15:00",
      caption: makeCaption(
        `${title}${location ? ` in ${location}` : ""}.\n\nFeature spotlight: ${secondFeature}.\n\n${contentPack.listingSummary}`,
        cta
      ),
      assetNotes: `Use a photo that clearly shows ${secondFeature}.`
    },
    {
      channel: "Instagram" as const,
      format: "Alternative hook post",
      objective: "Test a different opening angle",
      time: "08:30",
      caption: makeCaption(
        `${contentPack.alternatives.hooks[1] ?? contentPack.alternatives.hooks[0]}\n\n${contentPack.instagram.shortCaption}`,
        cta,
        contentPack.instagram.hashtags
      ),
      assetNotes: "Use a different photo from the main launch post so the listing feels fresh."
    },
    {
      channel: "Facebook" as const,
      format: "Viewing push",
      objective: "Ask directly for inquiries",
      time: "18:45",
      caption: makeCaption(
        `${title} is still available to view.\n\n${contentPack.facebook.shortPost}`,
        cta
      ),
      assetNotes: "Use a warm, inviting image such as the living room, kitchen, or backyard."
    },
    {
      channel: "Instagram" as const,
      format: "Final reminder",
      objective: "Create one more low-effort touchpoint",
      time: "11:00",
      caption: makeCaption(
        `${contentPack.alternatives.hooks[2] ?? title}\n\n${contentPack.instagram.shortCaption}`,
        contentPack.alternatives.callsToAction[1] ?? cta,
        contentPack.instagram.hashtags
      ),
      assetNotes: "Use whichever image has performed best or the clearest front exterior photo."
    }
  ];
}

export function buildCalendarItems(
  formData: PropertyFormData,
  contentPack: SocialContentPack,
  settings: CalendarSettings
): CalendarItem[] {
  const startDate = getStartDate(settings.startDate);
  const campaignDays = getCampaignDays(settings.campaignLength);
  const usableCadence = getCadenceDays(settings.postingIntensity).filter((offset) => offset < campaignDays);
  const templates = buildPostTemplates(formData, contentPack, settings);

  return usableCadence.map((offset, index) => {
    const template = templates[index % templates.length];
    const date = addDays(startDate, offset);

    return {
      id: `calendar-${index}-${formatDate(date)}-${template.channel}`,
      date: formatDate(date),
      time: template.time,
      channel: template.channel,
      format: template.format,
      objective: template.objective,
      caption: template.caption,
      assetNotes: template.assetNotes,
      status: "Planned"
    };
  });
}

export function calendarItemsToCsv(items: CalendarItem[]): string {
  const headers = ["Date", "Time", "Channel", "Format", "Objective", "Caption", "Asset notes", "Status"];
  const rows = items.map((item) => [
    item.date,
    item.time,
    item.channel,
    item.format,
    item.objective,
    item.caption,
    item.assetNotes,
    item.status
  ]);

  return [headers, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
    .join("\n");
}
