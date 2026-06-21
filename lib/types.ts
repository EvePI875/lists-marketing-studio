export type PropertyFormData = {
  propertyTitle: string;
  propertyType: string;
  listingStatus: string;
  price: string;
  location: string;
  bedrooms: string;
  bathrooms: string;
  squareFeet: string;
  propertyDetails: string;
  keyFeatures: string;
  shortDescription: string;
  nearbyHighlights: string;
  targetAudience: string;
  tone: string;
  brandName: string;
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  callToAction: string;
  extraInstructions: string;
  photoNotes: string;
};

export type SocialContentPack = {
  listingSummary: string;
  safetyChecks: string[];
  instagram: {
    caption: string;
    shortCaption: string;
    hashtags: string[];
    storyFrames: string[];
    carouselSlides: string[];
    reelScript: string;
  };
  facebook: {
    shortPost: string;
    longPost: string;
    hashtags: string[];
  };
  alternatives: {
    hooks: string[];
    callsToAction: string[];
    subjectLines: string[];
  };
  postingPlan: {
    bestUse: string;
    suggestedSchedule: string[];
  };
};

export type CalendarSettings = {
  startDate: string;
  campaignLength: string;
  postingIntensity: string;
  primaryGoal: string;
};

export type CalendarItemStatus = "Planned" | "Done" | "Skipped";

export type CalendarItem = {
  id: string;
  date: string;
  time: string;
  channel: "Instagram" | "Facebook";
  format: string;
  objective: string;
  caption: string;
  assetNotes: string;
  status: CalendarItemStatus;
};

export type DesignSettings = {
  theme: string;
  brandColor: string;
  includePrice: boolean;
  includeContact: boolean;
  includeBrandName: boolean;
};

export type DesignAsset = {
  id: string;
  title: string;
  platform: "Instagram" | "Facebook" | "Universal";
  format: string;
  width: number;
  height: number;
  fileName: string;
  overlayText: string[];
  usageNote: string;
  svg: string;
};

export type UploadedPhoto = {
  id: string;
  name: string;
  dataUrl: string;
};
