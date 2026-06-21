"use client";

import { ChangeEvent, FormEvent, useMemo, useState } from "react";
import { buildCalendarItems, calendarItemsToCsv } from "@/lib/calendarGenerator";
import { buildDesignAssets } from "@/lib/designGenerator";
import { buildTemplateContentPack } from "@/lib/templateGenerator";
import type {
  CalendarItem,
  CalendarItemStatus,
  CalendarSettings,
  DesignAsset,
  DesignSettings,
  PropertyFormData,
  SocialContentPack,
  UploadedPhoto
} from "@/lib/types";

const initialFormData: PropertyFormData = {
  propertyTitle: "",
  propertyType: "Single-family home",
  listingStatus: "Just listed",
  price: "",
  location: "",
  bedrooms: "",
  bathrooms: "",
  squareFeet: "",
  propertyDetails: "",
  keyFeatures: "",
  shortDescription: "",
  nearbyHighlights: "",
  targetAudience: "First-time homebuyers and families",
  tone: "Professional and friendly",
  brandName: "",
  contactName: "",
  contactPhone: "",
  contactEmail: "",
  callToAction: "Schedule a showing",
  extraInstructions: "",
  photoNotes: ""
};

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

function getInitialCalendarSettings(): CalendarSettings {
  return {
    startDate: todayIsoDate(),
    campaignLength: "14 days",
    postingIntensity: "Standard",
    primaryGoal: "Book more showings"
  };
}

function getInitialDesignSettings(): DesignSettings {
  return {
    theme: "Warm real estate",
    brandColor: "#8f5d3f",
    includePrice: true,
    includeContact: true,
    includeBrandName: true
  };
}

function FieldLabel({ label, required = false }: { label: string; required?: boolean }) {
  return (
    <label className="fieldLabel">
      {label}
      {required ? <span aria-label="required"> *</span> : null}
    </label>
  );
}

function TextInput({
  label,
  name,
  value,
  onChange,
  placeholder,
  required = false,
  type = "text"
}: {
  label: string;
  name: keyof PropertyFormData;
  value: string;
  onChange: (name: keyof PropertyFormData, value: string) => void;
  placeholder?: string;
  required?: boolean;
  type?: string;
}) {
  return (
    <div className="field">
      <FieldLabel label={label} required={required} />
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(name, event.target.value)}
        placeholder={placeholder}
        required={required}
      />
    </div>
  );
}

function SelectInput({
  label,
  name,
  value,
  onChange,
  options
}: {
  label: string;
  name: keyof PropertyFormData;
  value: string;
  onChange: (name: keyof PropertyFormData, value: string) => void;
  options: string[];
}) {
  return (
    <div className="field">
      <FieldLabel label={label} />
      <select value={value} onChange={(event) => onChange(name, event.target.value)}>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );
}

function CalendarTextInput({
  label,
  name,
  value,
  onChange,
  type = "text"
}: {
  label: string;
  name: keyof CalendarSettings;
  value: string;
  onChange: (name: keyof CalendarSettings, value: string) => void;
  type?: string;
}) {
  return (
    <div className="field">
      <FieldLabel label={label} />
      <input type={type} value={value} onChange={(event) => onChange(name, event.target.value)} />
    </div>
  );
}

function CalendarSelectInput({
  label,
  name,
  value,
  onChange,
  options
}: {
  label: string;
  name: keyof CalendarSettings;
  value: string;
  onChange: (name: keyof CalendarSettings, value: string) => void;
  options: string[];
}) {
  return (
    <div className="field">
      <FieldLabel label={label} />
      <select value={value} onChange={(event) => onChange(name, event.target.value)}>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );
}

function DesignSelectInput({
  label,
  name,
  value,
  onChange,
  options
}: {
  label: string;
  name: keyof DesignSettings;
  value: string;
  onChange: (name: keyof DesignSettings, value: string | boolean) => void;
  options: string[];
}) {
  return (
    <div className="field">
      <FieldLabel label={label} />
      <select value={value} onChange={(event) => onChange(name, event.target.value)}>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );
}

function DesignColorInput({
  label,
  name,
  value,
  onChange
}: {
  label: string;
  name: keyof DesignSettings;
  value: string;
  onChange: (name: keyof DesignSettings, value: string | boolean) => void;
}) {
  return (
    <div className="field">
      <FieldLabel label={label} />
      <div className="colorInputRow">
        <input type="color" value={value} onChange={(event) => onChange(name, event.target.value)} />
        <input type="text" value={value} onChange={(event) => onChange(name, event.target.value)} />
      </div>
    </div>
  );
}

function ToggleInput({
  label,
  name,
  checked,
  onChange
}: {
  label: string;
  name: keyof DesignSettings;
  checked: boolean;
  onChange: (name: keyof DesignSettings, value: string | boolean) => void;
}) {
  return (
    <label className="toggleInput">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(name, event.target.checked)} />
      <span>{label}</span>
    </label>
  );
}

function TextArea({
  label,
  name,
  value,
  onChange,
  placeholder,
  required = false,
  rows = 4
}: {
  label: string;
  name: keyof PropertyFormData;
  value: string;
  onChange: (name: keyof PropertyFormData, value: string) => void;
  placeholder?: string;
  required?: boolean;
  rows?: number;
}) {
  return (
    <div className="field fullWidth">
      <FieldLabel label={label} required={required} />
      <textarea
        value={value}
        onChange={(event) => onChange(name, event.target.value)}
        placeholder={placeholder}
        required={required}
        rows={rows}
      />
    </div>
  );
}

function SectionTitle({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <div className="sectionTitle">
      <p>{eyebrow}</p>
      <h2>{title}</h2>
      {description ? <span>{description}</span> : null}
    </div>
  );
}

async function copyText(text: string) {
  await navigator.clipboard.writeText(text);
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await copyText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  }

  return (
    <button type="button" className="secondaryButton compact" onClick={handleCopy}>
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

function ContentCard({ title, children, copyValue }: { title: string; children: React.ReactNode; copyValue?: string }) {
  return (
    <article className="contentCard">
      <div className="cardHeader">
        <h3>{title}</h3>
        {copyValue ? <CopyButton text={copyValue} /> : null}
      </div>
      {children}
    </article>
  );
}

function TextBlock({ value }: { value: string }) {
  return <pre className="textBlock">{value}</pre>;
}

function ListBlock({ items }: { items: string[] }) {
  return (
    <ul className="listBlock">
      {items.map((item, index) => (
        <li key={`${item}-${index}`}>{item}</li>
      ))}
    </ul>
  );
}

function CalendarCard({
  item,
  onStatusChange
}: {
  item: CalendarItem;
  onStatusChange: (id: string, status: CalendarItemStatus) => void;
}) {
  return (
    <article className="calendarCard">
      <div className="calendarMeta">
        <span>{new Date(`${item.date}T12:00:00`).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })}</span>
        <strong>{item.time}</strong>
      </div>
      <div className="calendarBody">
        <div className="calendarHeader">
          <div>
            <p className="calendarChannel">{item.channel} • {item.format}</p>
            <h3>{item.objective}</h3>
          </div>
          <select
            className="statusSelect"
            value={item.status}
            onChange={(event) => onStatusChange(item.id, event.target.value as CalendarItemStatus)}
          >
            <option value="Planned">Planned</option>
            <option value="Done">Done</option>
            <option value="Skipped">Skipped</option>
          </select>
        </div>
        <TextBlock value={item.caption} />
        <div className="assetNote">
          <strong>Asset note:</strong> {item.assetNotes}
        </div>
        <div className="buttonRow">
          <CopyButton text={item.caption} />
          <CopyButton text={`${item.date} ${item.time} - ${item.channel} ${item.format}\n\n${item.caption}\n\nAsset note: ${item.assetNotes}`} />
        </div>
      </div>
    </article>
  );
}

function svgDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error(`Failed to read ${file.name}`));
    reader.readAsDataURL(file);
  });
}

function downloadBlob(filename: string, body: BlobPart, type: string) {
  const blob = new Blob([body], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

async function svgToPngBlob(svg: string, width: number, height: number): Promise<Blob> {
  const image = new Image();
  image.decoding = "async";
  const src = svgDataUrl(svg);

  await new Promise<void>((resolve, reject) => {
    image.onload = () => resolve();
    image.onerror = () => reject(new Error("Failed to render SVG as an image."));
    image.src = src;
  });

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Canvas is not available in this browser.");
  }

  context.drawImage(image, 0, 0, width, height);

  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error("Failed to export PNG."));
        return;
      }
      resolve(blob);
    }, "image/png");
  });
}

function downloadSvg(asset: DesignAsset) {
  downloadBlob(asset.fileName, asset.svg, "image/svg+xml");
}

async function downloadPng(asset: DesignAsset) {
  const pngBlob = await svgToPngBlob(asset.svg, asset.width, asset.height);
  const pngName = asset.fileName.replace(/\.svg$/i, ".png");
  downloadBlob(pngName, pngBlob, "image/png");
}

function DesignCard({ asset, onDownloadPng }: { asset: DesignAsset; onDownloadPng: (asset: DesignAsset) => Promise<void> }) {
  return (
    <article className="designCard">
      <div className="designPreviewWrap">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={svgDataUrl(asset.svg)} alt={asset.title} className="designPreview" />
      </div>
      <div className="designCardBody">
        <div className="cardHeader">
          <div>
            <p className="calendarChannel">{asset.platform} • {asset.format}</p>
            <h3>{asset.title}</h3>
          </div>
          <div className="buttonRow compactWrap">
            <button type="button" className="secondaryButton compact" onClick={() => onDownloadPng(asset)}>
              Download PNG
            </button>
            <button type="button" className="secondaryButton compact" onClick={() => downloadSvg(asset)}>
              Download SVG
            </button>
          </div>
        </div>
        <p className="assetNote">{asset.usageNote}</p>
        <ListBlock items={asset.overlayText} />
        <div className="buttonRow">
          <CopyButton text={asset.overlayText.join("\n")} />
          <CopyButton text={asset.svg} />
        </div>
      </div>
    </article>
  );
}

function downloadJson(filename: string, data: unknown) {
  downloadBlob(filename, JSON.stringify(data, null, 2), "application/json");
}


type PortableSession = {
  app: "Listing Marketing Studio";
  version: 1;
  exportedAt: string;
  formData: PropertyFormData;
  calendarSettings: CalendarSettings;
  designSettings: DesignSettings;
  contentPack: SocialContentPack | null;
  calendarItems: CalendarItem[];
  designAssets: DesignAsset[];
  uploadedPhotos: UploadedPhoto[];
  selectedPhotoId: string | null;
};

function safeFileSlug(value: string): string {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "listing-session";
}

function readJsonFile(file: File): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        resolve(JSON.parse(String(reader.result ?? "{}")));
      } catch {
        reject(new Error("That file is not valid JSON."));
      }
    };
    reader.onerror = () => reject(new Error(`Unable to read ${file.name}.`));
    reader.readAsText(file);
  });
}

export default function Home() {
  const [formData, setFormData] = useState<PropertyFormData>(initialFormData);
  const [calendarSettings, setCalendarSettings] = useState<CalendarSettings>(() => getInitialCalendarSettings());
  const [designSettings, setDesignSettings] = useState<DesignSettings>(() => getInitialDesignSettings());
  const [contentPack, setContentPack] = useState<SocialContentPack | null>(null);
  const [calendarItems, setCalendarItems] = useState<CalendarItem[]>([]);
  const [designAssets, setDesignAssets] = useState<DesignAsset[]>([]);
  const [uploadedPhotos, setUploadedPhotos] = useState<UploadedPhoto[]>([]);
  const [selectedPhotoId, setSelectedPhotoId] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);


  const selectedPhoto = useMemo(
    () => uploadedPhotos.find((photo) => photo.id === selectedPhotoId) ?? uploadedPhotos[0] ?? null,
    [uploadedPhotos, selectedPhotoId]
  );

  const requiredComplete = useMemo(() => {
    return Boolean(
      formData.propertyTitle.trim() && formData.location.trim() && formData.shortDescription.trim()
    );
  }, [formData]);

  const calendarSummary = useMemo(() => {
    const planned = calendarItems.filter((item) => item.status === "Planned").length;
    const done = calendarItems.filter((item) => item.status === "Done").length;
    const skipped = calendarItems.filter((item) => item.status === "Skipped").length;
    return { planned, done, skipped, total: calendarItems.length };
  }, [calendarItems]);

  function updateField(name: keyof PropertyFormData, value: string) {
    setFormData((previous) => ({ ...previous, [name]: value }));
  }

  function updateCalendarSetting(name: keyof CalendarSettings, value: string) {
    setCalendarSettings((previous) => ({ ...previous, [name]: value }));
  }

  function updateDesignSetting(name: keyof DesignSettings, value: string | boolean) {
    setDesignSettings((previous) => ({ ...previous, [name]: value }));
  }

  async function handlePhotos(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []).slice(0, 8);
    if (files.length === 0) {
      setUploadedPhotos([]);
      setSelectedPhotoId(null);
      return;
    }

    setError(null);

    try {
      const nextPhotos = await Promise.all(
        files.map(async (file, index) => ({
          id: `${Date.now()}-${index}-${file.name}`,
          name: file.name,
          dataUrl: await fileToDataUrl(file)
        }))
      );
      setUploadedPhotos(nextPhotos);
      setSelectedPhotoId(nextPhotos[0]?.id ?? null);

      if (!formData.photoNotes.trim()) {
        updateField(
          "photoNotes",
          nextPhotos.map((photo, index) => `Photo ${index + 1}: ${photo.name}`).join("\n")
        );
      }
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Failed to read the selected photos.");
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);
    setIsGenerating(true);

    try {
      const generatedPack = buildTemplateContentPack(formData);
      const generatedCalendar = buildCalendarItems(formData, generatedPack, calendarSettings);
      const generatedDesignAssets = buildDesignAssets(formData, generatedPack, designSettings, selectedPhoto?.dataUrl);

      setContentPack(generatedPack);
      setCalendarItems(generatedCalendar);
      setDesignAssets(generatedDesignAssets);
      setNotice(
        selectedPhoto
          ? "Your campaign is ready. The selected photo has been placed into the applicable designs."
          : "Your campaign is ready. Add a photo and update the designs whenever you want the artwork to include a property image."
      );
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Unable to create the campaign.");
    } finally {
      setIsGenerating(false);
    }
  }

  function rebuildCalendar() {
    if (!contentPack) return;
    setCalendarItems(buildCalendarItems(formData, contentPack, calendarSettings));
    setNotice("Calendar rebuilt using the current campaign settings.");
  }

  function rebuildDesignAssets() {
    if (!contentPack) return;
    setDesignAssets(buildDesignAssets(formData, contentPack, designSettings, selectedPhoto?.dataUrl));
    setNotice(selectedPhoto ? "Designs updated with the selected property photo." : "Designs updated with the current settings.");
  }

  function downloadSession() {
    const session: PortableSession = {
      app: "Listing Marketing Studio",
      version: 1,
      exportedAt: new Date().toISOString(),
      formData,
      calendarSettings,
      designSettings,
      contentPack,
      calendarItems,
      designAssets,
      uploadedPhotos,
      selectedPhotoId
    };

    downloadJson(`${safeFileSlug(formData.propertyTitle || formData.location)}-session.json`, session);
    setNotice("Session file downloaded. Nothing has been saved by the app.");
  }

  async function importSession(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    try {
      const imported = await readJsonFile(file) as Partial<PortableSession>;

      if (!imported.formData) {
        throw new Error("This file does not look like a Listing Marketing Studio session.");
      }

      const nextFormData = { ...initialFormData, ...imported.formData };
      const nextCalendarSettings = { ...getInitialCalendarSettings(), ...(imported.calendarSettings ?? {}) };
      const nextDesignSettings = { ...getInitialDesignSettings(), ...(imported.designSettings ?? {}) };
      const nextPhotos = imported.uploadedPhotos ?? [];
      const nextSelectedPhotoId = imported.selectedPhotoId ?? nextPhotos[0]?.id ?? null;
      const nextContentPack = imported.contentPack ?? null;

      setFormData(nextFormData);
      setCalendarSettings(nextCalendarSettings);
      setDesignSettings(nextDesignSettings);
      setUploadedPhotos(nextPhotos);
      setSelectedPhotoId(nextSelectedPhotoId);
      setContentPack(nextContentPack);
      setCalendarItems(imported.calendarItems ?? []);

      if (imported.designAssets?.length) {
        setDesignAssets(imported.designAssets);
      } else if (nextContentPack) {
        const selectedImage = nextPhotos.find((photo) => photo.id === nextSelectedPhotoId)?.dataUrl ?? nextPhotos[0]?.dataUrl;
        setDesignAssets(buildDesignAssets(nextFormData, nextContentPack, nextDesignSettings, selectedImage));
      } else {
        setDesignAssets([]);
      }

      setError(null);
      setNotice("Session imported. Review the details before downloading or posting anything.");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Unable to import that session file.");
    }
  }

  function resetForm() {
    setFormData(initialFormData);
    setCalendarSettings(getInitialCalendarSettings());
    setDesignSettings(getInitialDesignSettings());
    setContentPack(null);
    setCalendarItems([]);
    setDesignAssets([]);
    setError(null);
    setNotice(null);
    setUploadedPhotos([]);
    setSelectedPhotoId(null);
  }

  function updateCalendarStatus(id: string, status: CalendarItemStatus) {
    setCalendarItems((previous) => previous.map((item) => item.id === id ? { ...item, status } : item));
  }

  async function handleDownloadPng(asset: DesignAsset) {
    try {
      setError(null);
      await downloadPng(asset);
      setNotice(`${asset.title} downloaded as PNG.`);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Failed to download PNG.");
    }
  }

  async function handleDownloadAllPngs() {
    try {
      setError(null);
      for (const asset of designAssets) {
        await downloadPng(asset);
      }
      setNotice("All PNG files downloaded.");
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Failed to download PNG files.");
    }
  }

  return (
    <main>
      <section className="hero">
        <div>
                    <h1>Listing Marketing Studio</h1>
          <div className="heroActions">
            <a href="#generator" className="primaryButton">
              Create listing campaign
            </a>
            <a href="#designs" className="secondaryButton">
              Designs
            </a>
            <a href="#calendar" className="secondaryButton">
              Schedule
            </a>
            <a href="#import" className="secondaryButton">
              Import session
            </a>
          </div>
        </div>
      </section>

      <section id="generator" className="layoutGrid">
        <form onSubmit={handleSubmit} className="panel formPanel">
          <SectionTitle
            eyebrow="Step 1"
            title="Property details"
            description=""
          />

          <div className="formGrid">
            <TextInput
              label="Property title"
              name="propertyTitle"
              value={formData.propertyTitle}
              onChange={updateField}
              placeholder="e.g. 3-bedroom single-family home with fenced backyard"
              required
            />
            <SelectInput
              label="Listing status"
              name="listingStatus"
              value={formData.listingStatus}
              onChange={updateField}
              options={["Just listed", "Coming soon", "Active", "For sale", "For rent", "Price reduced", "Open house", "Under contract", "Pending", "Sold"]}
            />
            <SelectInput
              label="Property type"
              name="propertyType"
              value={formData.propertyType}
              onChange={updateField}
              options={[
                "Single-family home",
                "Condo",
                "Townhouse",
                "Multi-family home",
                "Apartment",
                "Ranch-style home",
                "New construction",
                "Luxury home",
                "Commercial property",
                "Land"
              ]}
            />
            <TextInput label="Price" name="price" value={formData.price} onChange={updateField} placeholder="e.g. $425,000" />
            <TextInput
              label="Address / location"
              name="location"
              value={formData.location}
              onChange={updateField}
              placeholder="e.g. Austin, TX 78704"
              required
            />
            <TextInput label="Bedrooms" name="bedrooms" value={formData.bedrooms} onChange={updateField} placeholder="e.g. 3" />
            <TextInput label="Bathrooms" name="bathrooms" value={formData.bathrooms} onChange={updateField} placeholder="e.g. 2" />
            <TextInput label="Square feet" name="squareFeet" value={formData.squareFeet} onChange={updateField} placeholder="e.g. 1,250 sq ft" />
            <TextInput label="MLS / property details" name="propertyDetails" value={formData.propertyDetails} onChange={updateField} placeholder="e.g. MLS #123456 • HOA $150/mo • 0.25-acre lot" />
            <SelectInput
              label="Tone"
              name="tone"
              value={formData.tone}
              onChange={updateField}
              options={[
                "Professional and friendly",
                "Luxury and polished",
                "Warm and family-focused",
                "Modern and concise",
                "Investor-focused",
                "Urgent and energetic"
              ]}
            />
          </div>

          <TextArea
            label="Key features"
            name="keyFeatures"
            value={formData.keyFeatures}
            onChange={updateField}
            placeholder={"e.g. 2-car garage\nFenced backyard\nUpdated kitchen\nClose to downtown"}
            rows={5}
          />

          <TextArea
            label="Short description"
            name="shortDescription"
            value={formData.shortDescription}
            onChange={updateField}
            placeholder="Write the factual real estate listing description here."
            required
            rows={5}
          />

          <TextArea
            label="Nearby highlights already verified"
            name="nearbyHighlights"
            value={formData.nearbyHighlights}
            onChange={updateField}
            placeholder="Only include verified facts, e.g. near Zilker Park, minutes from I-35, close to downtown."
            rows={3}
          />

          <div className="formGrid">
            <TextInput
              label="Target audience"
              name="targetAudience"
              value={formData.targetAudience}
              onChange={updateField}
              placeholder="e.g. first-time homebuyers, families, investors, downsizers"
            />
            <TextInput label="Brand name" name="brandName" value={formData.brandName} onChange={updateField} placeholder="e.g. Oak & Key Realty" />
            <TextInput label="Contact name" name="contactName" value={formData.contactName} onChange={updateField} placeholder="e.g. Alex Morgan" />
            <TextInput label="Contact phone" name="contactPhone" value={formData.contactPhone} onChange={updateField} placeholder="e.g. (512) 555-0198" />
            <TextInput label="Contact email" name="contactEmail" value={formData.contactEmail} onChange={updateField} placeholder="e.g. agent@example.com" />
            <TextInput
              label="Preferred CTA"
              name="callToAction"
              value={formData.callToAction}
              onChange={updateField}
              placeholder="e.g. Schedule a showing"
            />
          </div>

          <div className="field fullWidth">
            <FieldLabel label="Photos for your reference" />
            <input type="file" accept="image/*" multiple onChange={handlePhotos} />
            <small>
              Upload up to 8 property photos, then choose the main image to use in your designs.
            </small>
            {uploadedPhotos.length > 0 ? (
              <div className="photoSelectionBox">
                <p className="photoSelectionTitle">Choose the photo to use in your listing designs:</p>
                <div className="photoGrid">
                  {uploadedPhotos.map((photo) => {
                    const isSelected = (selectedPhotoId ?? uploadedPhotos[0]?.id) === photo.id;
                    return (
                      <figure key={photo.id} className={isSelected ? "selectedFigure" : undefined}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={photo.dataUrl} alt={photo.name} />
                        <figcaption>{photo.name}</figcaption>
                        <label className="photoSelector">
                          <input
                            type="radio"
                            name="selectedDesignPhoto"
                            checked={isSelected}
                            onChange={() => setSelectedPhotoId(photo.id)}
                          />
                          <span>{isSelected ? "Used in design" : "Use in design"}</span>
                        </label>
                      </figure>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>

          <TextArea
            label="Photo notes"
            name="photoNotes"
            value={formData.photoNotes}
            onChange={updateField}
            placeholder="e.g. Photo 1 shows the front exterior; photo 2 shows the kitchen; photo 3 shows the backyard."
            rows={4}
          />

          <TextArea
            label="Extra instructions"
            name="extraInstructions"
            value={formData.extraInstructions}
            onChange={updateField}
            placeholder="e.g. Avoid emojis, make it more premium, mention showings this Saturday."
            rows={3}
          />

          <div className="campaignBox">
            <SectionTitle
              eyebrow="Calendar"
              title="Posting schedule"
              description="Choose how long the listing should be promoted and how often you want to post."
            />
            <div className="formGrid">
              <CalendarTextInput
                label="Campaign start date"
                name="startDate"
                value={calendarSettings.startDate}
                onChange={updateCalendarSetting}
                type="date"
              />
              <CalendarSelectInput
                label="Campaign length"
                name="campaignLength"
                value={calendarSettings.campaignLength}
                onChange={updateCalendarSetting}
                options={["7 days", "14 days", "21 days", "30 days"]}
              />
              <CalendarSelectInput
                label="Posting intensity"
                name="postingIntensity"
                value={calendarSettings.postingIntensity}
                onChange={updateCalendarSetting}
                options={["Light", "Standard", "Heavy"]}
              />
              <CalendarSelectInput
                label="Primary goal"
                name="primaryGoal"
                value={calendarSettings.primaryGoal}
                onChange={updateCalendarSetting}
                options={[
                  "Book more showings",
                  "Build listing awareness",
                  "Promote price reduction",
                  "Push open house attendance",
                  "Book more rental inquiries"
                ]}
              />
            </div>
            <small>
              Light creates a simple reminder schedule. Standard is balanced. Heavy creates more frequent posts for high-priority listings.
            </small>
          </div>

          <div className="campaignBox">
            <SectionTitle
              eyebrow="Visual assets"
              title="Design settings"
              description="Choose the look of your listing graphics and decide which details to show."
            />
            <div className="formGrid">
              <DesignSelectInput
                label="Design theme"
                name="theme"
                value={designSettings.theme}
                onChange={updateDesignSetting}
                options={["Warm real estate", "Clean white", "Premium dark"]}
              />
              <DesignColorInput
                label="Brand color"
                name="brandColor"
                value={designSettings.brandColor}
                onChange={updateDesignSetting}
              />
            </div>
            <div className="toggleGrid">
              <ToggleInput label="Include price" name="includePrice" checked={designSettings.includePrice} onChange={updateDesignSetting} />
              <ToggleInput label="Include contact details" name="includeContact" checked={designSettings.includeContact} onChange={updateDesignSetting} />
              <ToggleInput label="Include brand name" name="includeBrandName" checked={designSettings.includeBrandName} onChange={updateDesignSetting} />
            </div>
            <small>Use PNG for ready-to-post graphics. Use SVG only if you want to edit the artwork further.</small>
          </div>

          {error ? <div className="alert error">{error}</div> : null}
          {notice ? <div className="alert success">{notice}</div> : null}

          <div className="buttonRow">
            <button className="primaryButton" type="submit" disabled={!requiredComplete || isGenerating}>
              {isGenerating ? "Creating..." : "Create campaign"}
            </button>
            <button className="secondaryButton" type="button" onClick={resetForm}>
              Reset
            </button>
            {contentPack ? (
              <>
                <button className="secondaryButton" type="button" onClick={rebuildCalendar}>
                  Update schedule only
                </button>
                <button className="secondaryButton" type="button" onClick={rebuildDesignAssets}>
                  Update designs only
                </button>
              </>
            ) : null}
          </div>
        </form>

        <aside className="panel outputPanel">
          <SectionTitle
            eyebrow="Step 2"
            title="Marketing copy"
            description="Review the listing copy, download the schedule, or keep a private session file for later."
          />

          {!contentPack ? (
            <div className="emptyState">
              <h3>Ready when you are</h3>
              <p>Fill in the listing details and create your first campaign.</p>
            </div>
          ) : (
            <div className="resultsStack">
              <div className="buttonRow stickyActions">
                <button type="button" className="secondaryButton" onClick={downloadSession}>
                  Download session
                </button>
                <button
                  type="button"
                  className="secondaryButton"
                  onClick={() => downloadBlob("property-social-calendar.csv", calendarItemsToCsv(calendarItems), "text/csv")}
                  disabled={calendarItems.length === 0}
                >
                  Export schedule
                </button>
              </div>

              <div className="miniStats">
                <div><strong>{calendarSummary.total}</strong><span>calendar posts</span></div>
                <div><strong>{designAssets.length}</strong><span>designs</span></div>
                <div><strong>{selectedPhoto ? 1 : 0}</strong><span>photo in use</span></div>
                <div><strong>{calendarSummary.done}</strong><span>done</span></div>
                <div><strong>{calendarSummary.skipped}</strong><span>skipped</span></div>
              </div>

              <ContentCard title="Listing summary" copyValue={contentPack.listingSummary}>
                <TextBlock value={contentPack.listingSummary} />
              </ContentCard>

              <ContentCard title="Review before posting">
                <ListBlock items={contentPack.safetyChecks} />
              </ContentCard>

              <ContentCard title="Instagram caption" copyValue={contentPack.instagram.caption}>
                <TextBlock value={contentPack.instagram.caption} />
              </ContentCard>

              <ContentCard title="Instagram hashtags" copyValue={contentPack.instagram.hashtags.join(" ")}>
                <div className="tagCloud">
                  {contentPack.instagram.hashtags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
              </ContentCard>

              <ContentCard title="Story frames" copyValue={contentPack.instagram.storyFrames.join("\n\n")}>
                <ListBlock items={contentPack.instagram.storyFrames} />
              </ContentCard>

              <ContentCard title="Carousel slides" copyValue={contentPack.instagram.carouselSlides.join("\n\n")}>
                <ListBlock items={contentPack.instagram.carouselSlides} />
              </ContentCard>

              <ContentCard title="Reel script" copyValue={contentPack.instagram.reelScript}>
                <TextBlock value={contentPack.instagram.reelScript} />
              </ContentCard>

              <ContentCard title="Facebook short post" copyValue={contentPack.facebook.shortPost}>
                <TextBlock value={contentPack.facebook.shortPost} />
              </ContentCard>

              <ContentCard title="Facebook long post" copyValue={contentPack.facebook.longPost}>
                <TextBlock value={contentPack.facebook.longPost} />
              </ContentCard>

              <ContentCard title="Alternative hooks" copyValue={contentPack.alternatives.hooks.join("\n")}>
                <ListBlock items={contentPack.alternatives.hooks} />
              </ContentCard>

              <ContentCard title="Suggested posting plan" copyValue={[contentPack.postingPlan.bestUse, ...contentPack.postingPlan.suggestedSchedule].join("\n")}>
                <TextBlock value={contentPack.postingPlan.bestUse} />
                <ListBlock items={contentPack.postingPlan.suggestedSchedule} />
              </ContentCard>
            </div>
          )}
        </aside>
      </section>

      <section id="designs" className="panel designPanel">
        <SectionTitle
          eyebrow="Step 3"
          title="Listing designs"
          description="Download polished PNG graphics for posting, or SVG files if you want to edit the artwork further."
        />

        {designAssets.length === 0 ? (
          <div className="emptyState compactEmpty">
            <h3>No designs yet</h3>
            <p>Create a campaign above and this section will fill with listing graphics.</p>
          </div>
        ) : (
          <>
            <div className="buttonRow sectionActions">
              <button type="button" className="secondaryButton" onClick={() => designAssets.forEach(downloadSvg)}>
                Download all SVGs
              </button>
              <button type="button" className="secondaryButton" onClick={handleDownloadAllPngs}>
                Download all PNGs
              </button>
              <button type="button" className="secondaryButton" onClick={rebuildDesignAssets}>
                Update designs
              </button>
            </div>
            <div className="designGrid">
              {designAssets.map((asset) => (
                <DesignCard key={asset.id} asset={asset} onDownloadPng={handleDownloadPng} />
              ))}
            </div>
          </>
        )}
      </section>

      <section id="calendar" className="panel calendarPanel">
        <SectionTitle
          eyebrow="Step 4"
          title="Posting schedule"
          description="Use this as a simple scheduling checklist. Copy each caption into Instagram, Facebook, Meta Business Suite, or your preferred scheduler."
        />

        {calendarItems.length === 0 ? (
          <div className="emptyState compactEmpty">
            <h3>No schedule yet</h3>
            <p>Create a campaign above and this section will fill with dated posts.</p>
          </div>
        ) : (
          <div className="calendarGrid">
            {calendarItems.map((item) => (
              <CalendarCard key={item.id} item={item} onStatusChange={updateCalendarStatus} />
            ))}
          </div>
        )}
      </section>

      <section id="import" className="panel savedPanel">
        <SectionTitle
          eyebrow="Private sessions"
          title="No account, no database"
          description="Nothing is saved by the app. Download a session file when you want to keep your work, then import it next time to continue."
        />

        <div className="privacyGrid">
          <article className="contentCard">
            <h3>Keep a copy for later</h3>
            <p className="assetNote">
              Downloading a session file saves the current listing details, design settings, schedule, generated copy, and uploaded photos into a JSON file on your own device.
            </p>
            <button type="button" className="secondaryButton" onClick={downloadSession}>
              Download session file
            </button>
          </article>

          <article className="contentCard">
            <h3>Continue from a file</h3>
            <p className="assetNote">
              Import a session file you previously downloaded. The information stays in this browser tab unless you download it again.
            </p>
            <label className="secondaryButton fileImportButton">
              Import session file
              <input type="file" accept="application/json,.json" onChange={importSession} />
            </label>
          </article>
        </div>
      </section>
    </main>
  );
}
