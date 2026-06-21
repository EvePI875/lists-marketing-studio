import type { DesignAsset, DesignSettings, PropertyFormData, SocialContentPack } from "./types";

function clean(value: string | undefined): string {
  return (value ?? "").trim();
}

function splitLines(value: string | undefined): string[] {
  return clean(value)
    .split(/\r?\n|,/)
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 8);
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function slugify(value: string): string {
  const slug = clean(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "property-social-asset";
}

function normaliseHex(value: string): string {
  const trimmed = clean(value);
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed;
  return "#8f5d3f";
}

function getTheme(settings: DesignSettings) {
  const accent = normaliseHex(settings.brandColor);
  const theme = settings.theme.toLowerCase();

  if (theme.includes("dark")) {
    return {
      background: "#181511",
      panel: "#2b211b",
      panelAlt: "#f8efe2",
      ink: "#fffaf2",
      muted: "#d8c6b4",
      accent,
      photoFill: "#3b2d24",
      photoStroke: "#f8efe2"
    };
  }

  if (theme.includes("clean")) {
    return {
      background: "#ffffff",
      panel: "#f4f1ec",
      panelAlt: "#251f1a",
      ink: "#251f1a",
      muted: "#64594f",
      accent,
      photoFill: "#e8e0d7",
      photoStroke: "#251f1a"
    };
  }

  return {
    background: "#f6f1e8",
    panel: "#fffaf2",
    panelAlt: "#251f1a",
    ink: "#251f1a",
    muted: "#6d6257",
    accent,
    photoFill: "#e5d8c8",
    photoStroke: "#8f5d3f"
  };
}

function textLines(text: string, maxChars: number, maxLines: number): string[] {
  const words = clean(text).split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length > maxChars && current) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }

    if (lines.length === maxLines) break;
  }

  if (current && lines.length < maxLines) lines.push(current);
  return lines;
}

function svgText(lines: string[], x: number, y: number, size: number, fill: string, weight = 800, lineHeight = 1.14): string {
  return lines
    .map((line, index) => `<text x="${x}" y="${y + index * size * lineHeight}" fill="${fill}" font-family="Inter, Arial, sans-serif" font-size="${size}" font-weight="${weight}">${escapeXml(line)}</text>`)
    .join("\n");
}

function photoPlaceholder(x: number, y: number, width: number, height: number, radius: number, theme: ReturnType<typeof getTheme>, label: string): string {
  return `
    <rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${radius}" fill="${theme.photoFill}" stroke="${theme.photoStroke}" stroke-width="3" opacity="0.95" />
    <path d="M ${x + 40} ${y + height - 70} L ${x + width * 0.35} ${y + height * 0.55} L ${x + width * 0.55} ${y + height * 0.72} L ${x + width - 40} ${y + height * 0.42}" fill="none" stroke="${theme.photoStroke}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" opacity="0.55" />
    <circle cx="${x + width - 95}" cy="${y + 95}" r="34" fill="${theme.photoStroke}" opacity="0.55" />
    <text x="${x + 34}" y="${y + 56}" fill="${theme.muted}" font-family="Inter, Arial, sans-serif" font-size="26" font-weight="800">${escapeXml(label)}</text>
  `;
}

function photoBlock(
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
  theme: ReturnType<typeof getTheme>,
  label: string,
  imageDataUrl?: string,
  clipId?: string
): string {
  const cleaned = clean(imageDataUrl);
  if (!cleaned) {
    return photoPlaceholder(x, y, width, height, radius, theme, label);
  }

  const safeClip = clipId ?? `clip-${Math.random().toString(36).slice(2, 9)}`;
  return `
    <defs>
      <clipPath id="${safeClip}">
        <rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${radius}" ry="${radius}" />
      </clipPath>
    </defs>
    <rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${radius}" fill="${theme.photoFill}" stroke="${theme.photoStroke}" stroke-width="3" opacity="0.95" />
    <image href="${escapeXml(cleaned)}" xlink:href="${escapeXml(cleaned)}" x="${x}" y="${y}" width="${width}" height="${height}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${safeClip})" />
  `;
}

function shell(width: number, height: number, theme: ReturnType<typeof getTheme>, body: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    <rect width="${width}" height="${height}" fill="${theme.background}" />
    <rect x="28" y="28" width="${width - 56}" height="${height - 56}" rx="36" fill="none" stroke="${theme.accent}" stroke-width="4" opacity="0.38" />
    ${body}
  </svg>`;
}

function getPropertyPhrase(formData: PropertyFormData): string {
  const bedrooms = clean(formData.bedrooms);
  const propertyType = clean(formData.propertyType) || "Property";
  return bedrooms ? `${bedrooms}-bedroom ${propertyType.toLowerCase()}` : propertyType;
}

function getFacts(formData: PropertyFormData, settings: DesignSettings): string[] {
  return [
    settings.includePrice && clean(formData.price) ? clean(formData.price) : "",
    clean(formData.location),
    clean(formData.squareFeet),
    clean(formData.propertyDetails)
  ].filter(Boolean);
}

function getContact(formData: PropertyFormData, settings: DesignSettings): string {
  if (!settings.includeContact) return "";
  return [clean(formData.contactPhone), clean(formData.contactEmail)].filter(Boolean).join("  •  ");
}

function getBrand(formData: PropertyFormData, settings: DesignSettings): string {
  return settings.includeBrandName ? clean(formData.brandName) : "";
}

function asset(
  partial: Omit<DesignAsset, "id" | "fileName">,
  formData: PropertyFormData
): DesignAsset {
  const base = slugify(`${formData.propertyTitle}-${partial.title}-${partial.format}`);
  return {
    ...partial,
    id: base,
    fileName: `${base}.svg`
  };
}

function buildSquareLaunch(
  formData: PropertyFormData,
  settings: DesignSettings,
  contentPack: SocialContentPack,
  theme: ReturnType<typeof getTheme>,
  imageDataUrl?: string
): DesignAsset {
  const width = 1080;
  const height = 1080;
  const title = clean(formData.propertyTitle) || getPropertyPhrase(formData);
  const status = clean(formData.listingStatus) || "Just listed";
  const facts = getFacts(formData, settings).join(" • ");
  const brand = getBrand(formData, settings);
  const contact = getContact(formData, settings);
  const overlay = [status.toUpperCase(), title, facts, clean(formData.callToAction) || "Schedule a showing", contact].filter(Boolean);

  const body = `
    ${photoBlock(78, 78, 924, 560, 30, theme, "Main property photo", imageDataUrl, `${slugify(formData.propertyTitle)}-square-photo`)}
    <rect x="78" y="690" width="924" height="300" rx="32" fill="${theme.panel}" />
    <rect x="108" y="720" width="220" height="52" rx="26" fill="${theme.accent}" />
    <text x="138" y="755" fill="#ffffff" font-family="Inter, Arial, sans-serif" font-size="24" font-weight="900">${escapeXml(status.toUpperCase())}</text>
    ${svgText(textLines(title, 26, 2), 108, 830, 54, theme.ink, 900, 1.05)}
    ${facts ? svgText(textLines(facts, 42, 2), 108, 930, 28, theme.muted, 750, 1.18) : ""}
    ${brand ? `<text x="108" y="1018" fill="${theme.accent}" font-family="Inter, Arial, sans-serif" font-size="25" font-weight="900">${escapeXml(brand)}</text>` : ""}
    ${contact ? `<text x="1002" y="1018" text-anchor="end" fill="${theme.muted}" font-family="Inter, Arial, sans-serif" font-size="22" font-weight="700">${escapeXml(contact)}</text>` : ""}
  `;

  return asset({
    title: "Launch square graphic",
    platform: "Instagram",
    format: "1080 x 1080 square",
    width,
    height,
    overlayText: overlay,
    usageNote: imageDataUrl
      ? "Uses the selected uploaded property photo automatically. Ideal for the main Instagram feed graphic."
      : "Use this as the main Instagram feed graphic. Replace the placeholder with the best exterior or hero property photo in Canva, Figma, or any editor.",
    svg: shell(width, height, theme, body)
  }, formData);
}

function buildStory(formData: PropertyFormData, settings: DesignSettings, theme: ReturnType<typeof getTheme>, imageDataUrl?: string): DesignAsset {
  const width = 1080;
  const height = 1920;
  const title = clean(formData.propertyTitle) || getPropertyPhrase(formData);
  const cta = clean(formData.callToAction) || "Schedule a showing";
  const facts = getFacts(formData, settings).slice(0, 3);
  const contact = getContact(formData, settings);
  const brand = getBrand(formData, settings);
  const overlay = [clean(formData.listingStatus) || "Just listed", title, ...facts, cta, contact].filter(Boolean);

  const body = `
    ${photoBlock(70, 70, 940, 1120, 40, theme, "Story hero photo", imageDataUrl, `${slugify(formData.propertyTitle)}-story-photo`)}
    <rect x="70" y="1240" width="940" height="560" rx="46" fill="${theme.panel}" />
    ${svgText(textLines(clean(formData.listingStatus) || "Just listed", 20, 1), 118, 1314, 34, theme.accent, 900)}
    ${svgText(textLines(title, 19, 3), 118, 1410, 72, theme.ink, 950, 1.02)}
    ${facts.map((fact, index) => `<rect x="118" y="${1610 + index * 72}" width="844" height="52" rx="26" fill="${theme.background}" /><text x="150" y="${1645 + index * 72}" fill="${theme.muted}" font-family="Inter, Arial, sans-serif" font-size="27" font-weight="800">${escapeXml(fact)}</text>`).join("\n")}
    <rect x="118" y="1762" width="420" height="68" rx="34" fill="${theme.accent}" />
    <text x="328" y="1806" text-anchor="middle" fill="#ffffff" font-family="Inter, Arial, sans-serif" font-size="28" font-weight="900">${escapeXml(cta)}</text>
    ${brand ? `<text x="70" y="1868" fill="${theme.muted}" font-family="Inter, Arial, sans-serif" font-size="24" font-weight="800">${escapeXml(brand)}</text>` : ""}
    ${contact ? `<text x="1010" y="1868" text-anchor="end" fill="${theme.muted}" font-family="Inter, Arial, sans-serif" font-size="24" font-weight="800">${escapeXml(contact)}</text>` : ""}
  `;

  return asset({
    title: "Instagram story graphic",
    platform: "Instagram",
    format: "1080 x 1920 story",
    width,
    height,
    overlayText: overlay,
    usageNote: imageDataUrl
      ? "Uses the selected uploaded property photo automatically. Great for Instagram and Facebook Stories."
      : "Use this for Instagram and Facebook stories. Replace the placeholder with a portrait crop of the strongest property image.",
    svg: shell(width, height, theme, body)
  }, formData);
}

function buildCarouselCover(formData: PropertyFormData, settings: DesignSettings, contentPack: SocialContentPack, theme: ReturnType<typeof getTheme>): DesignAsset {
  const width = 1080;
  const height = 1080;
  const title = contentPack.alternatives.hooks[0] ?? clean(formData.propertyTitle) ?? "Property spotlight";
  const features = splitLines(formData.keyFeatures).slice(0, 3);
  const cta = clean(formData.callToAction) || "Swipe to view";
  const overlay = [title, ...features, cta];

  const body = `
    <rect x="78" y="78" width="924" height="924" rx="42" fill="${theme.panel}" />
    <circle cx="918" cy="168" r="86" fill="${theme.accent}" opacity="0.9" />
    <text x="918" y="177" text-anchor="middle" fill="#fff" font-family="Inter, Arial, sans-serif" font-size="26" font-weight="950">SWIPE</text>
    ${svgText(textLines(title, 23, 4), 126, 205, 68, theme.ink, 950, 1.03)}
    <line x1="126" y1="530" x2="954" y2="530" stroke="${theme.accent}" stroke-width="6" stroke-linecap="round" opacity="0.55" />
    ${features.map((feature, index) => `<text x="154" y="${620 + index * 90}" fill="${theme.ink}" font-family="Inter, Arial, sans-serif" font-size="38" font-weight="850">${index + 1}. ${escapeXml(feature)}</text>`).join("\n")}
    <rect x="126" y="884" width="430" height="66" rx="33" fill="${theme.panelAlt}" />
    <text x="341" y="927" text-anchor="middle" fill="${theme.background}" font-family="Inter, Arial, sans-serif" font-size="28" font-weight="900">${escapeXml(cta)}</text>
  `;

  return asset({
    title: "Carousel cover",
    platform: "Instagram",
    format: "1080 x 1080 carousel cover",
    width,
    height,
    overlayText: overlay,
    usageNote: "Use this as slide 1 of a carousel. The next slides can use the carousel text generated in the content pack.",
    svg: shell(width, height, theme, body)
  }, formData);
}

function buildFeatureCard(formData: PropertyFormData, settings: DesignSettings, theme: ReturnType<typeof getTheme>, imageDataUrl?: string): DesignAsset {
  const width = 1080;
  const height = 1080;
  const feature = splitLines(formData.keyFeatures)[0] || "Feature spotlight";
  const location = clean(formData.location);
  const brand = getBrand(formData, settings);
  const overlay = ["Feature spotlight", feature, location, brand].filter(Boolean);

  const body = `
    ${photoBlock(78, 78, 924, 620, 34, theme, "Feature photo", imageDataUrl, `${slugify(formData.propertyTitle)}-feature-photo`)}
    <rect x="118" y="628" width="844" height="344" rx="38" fill="${theme.panel}" />
    <text x="158" y="710" fill="${theme.accent}" font-family="Inter, Arial, sans-serif" font-size="31" font-weight="950">FEATURE SPOTLIGHT</text>
    ${svgText(textLines(feature, 23, 3), 158, 810, 62, theme.ink, 950, 1.04)}
    ${location ? `<text x="158" y="940" fill="${theme.muted}" font-family="Inter, Arial, sans-serif" font-size="28" font-weight="800">${escapeXml(location)}</text>` : ""}
    ${brand ? `<text x="922" y="940" text-anchor="end" fill="${theme.accent}" font-family="Inter, Arial, sans-serif" font-size="28" font-weight="950">${escapeXml(brand)}</text>` : ""}
  `;

  return asset({
    title: "Feature spotlight graphic",
    platform: "Universal",
    format: "1080 x 1080 square",
    width,
    height,
    overlayText: overlay,
    usageNote: imageDataUrl
      ? "Uses the selected uploaded property photo automatically. Great for highlighting a standout room or feature."
      : "Use this to highlight a backyard, kitchen, garage, bedroom, or any standout selling point.",
    svg: shell(width, height, theme, body)
  }, formData);
}

function buildFacebookBanner(formData: PropertyFormData, settings: DesignSettings, theme: ReturnType<typeof getTheme>, imageDataUrl?: string): DesignAsset {
  const width = 1200;
  const height = 630;
  const title = clean(formData.propertyTitle) || getPropertyPhrase(formData);
  const facts = getFacts(formData, settings).join(" • ");
  const cta = clean(formData.callToAction) || "Schedule a showing";
  const brand = getBrand(formData, settings);
  const contact = getContact(formData, settings);
  const contactLines = textLines(contact, 34, 2);
  const overlay = [title, facts, cta, brand, contact].filter(Boolean);

  const body = `
    ${photoBlock(48, 48, 520, 534, 30, theme, "Facebook image", imageDataUrl, `${slugify(formData.propertyTitle)}-facebook-photo`)}
    <rect x="606" y="48" width="546" height="534" rx="32" fill="${theme.panel}" />
    ${svgText(textLines(title, 23, 3), 646, 150, 50, theme.ink, 950, 1.04)}
    ${facts ? svgText(textLines(facts, 34, 2), 646, 320, 27, theme.muted, 800, 1.2) : ""}
    <rect x="646" y="420" width="310" height="60" rx="30" fill="${theme.accent}" />
    <text x="801" y="460" text-anchor="middle" fill="#ffffff" font-family="Inter, Arial, sans-serif" font-size="25" font-weight="950">${escapeXml(cta)}</text>
    ${brand ? `<text x="646" y="522" fill="${theme.accent}" font-family="Inter, Arial, sans-serif" font-size="22" font-weight="950">${escapeXml(brand)}</text>` : ""}
    ${contactLines.length ? svgText(contactLines, 646, 552, 20, theme.muted, 800, 1.16) : ""}
  `;

  return asset({
    title: "Facebook banner graphic",
    platform: "Facebook",
    format: "1200 x 630 landscape",
    width,
    height,
    overlayText: overlay,
    usageNote: imageDataUrl
      ? "Uses the selected uploaded property photo automatically. Good for Facebook posts, link previews, and wider placements. The contact area is stacked to avoid overlap."
      : "Use this for Facebook posts, link previews, and wider social placements.",
    svg: shell(width, height, theme, body)
  }, formData);
}

export function buildDesignAssets(
  formData: PropertyFormData,
  contentPack: SocialContentPack,
  settings: DesignSettings,
  imageDataUrl?: string
): DesignAsset[] {
  const theme = getTheme(settings);
  return [
    buildSquareLaunch(formData, settings, contentPack, theme, imageDataUrl),
    buildStory(formData, settings, theme, imageDataUrl),
    buildCarouselCover(formData, settings, contentPack, theme),
    buildFeatureCard(formData, settings, theme, imageDataUrl),
    buildFacebookBanner(formData, settings, theme, imageDataUrl)
  ];
}
