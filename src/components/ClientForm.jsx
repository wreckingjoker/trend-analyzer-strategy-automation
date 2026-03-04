import { useState, useEffect } from "react";
import { v4 as uuidv4 } from "uuid";
import { getClients, saveClient, deleteClient } from "../utils/storage";
import clsx from "clsx";

const INDUSTRIES = [
  "Fashion", "Beauty", "Food & Beverage", "Fitness", "Real Estate",
  "Tech", "Finance", "Lifestyle", "Education", "Healthcare", "E-commerce", "Other",
];
const GOALS = [
  "Brand Awareness", "Product Launch", "Drive Sales", "Build Trust",
  "Educate", "Entertain", "Grow Followers",
];
const TONES = [
  "Funny", "Professional", "Inspirational", "Raw & Honest",
  "Luxury", "Casual", "Bold", "Sarcastic", "Emotional",
];
const DURATIONS = ["15 seconds", "30 seconds", "60 seconds"];
const HOOK_STYLES = [
  "Bold Statement", "Question", "POV Format",
  "Controversial Take", "Trending Audio Concept", "Story Open", "Shock Statistic",
];

const REQUIRED = [
  "clientName", "industry", "targetAudience", "goal",
  "product", "keyMessage", "duration", "hookStyle", "cta",
];

export default function ClientForm({ formData, onChange, onSubmit, loading }) {
  const [clients, setClients] = useState([]);
  const [selectedClientId, setSelectedClientId] = useState("");
  const [validationErrors, setValidationErrors] = useState([]);

  useEffect(() => {
    setClients(getClients());
  }, []);

  const update = (field) => (e) => onChange({ ...formData, [field]: e.target.value });

  const toggleTone = (tone) => {
    const next = formData.tone.includes(tone)
      ? formData.tone.filter((t) => t !== tone)
      : [...formData.tone, tone];
    onChange({ ...formData, tone: next });
  };

  const validate = () => {
    const missing = REQUIRED.filter((f) => !formData[f]?.trim());
    if (formData.tone.length === 0) missing.push("tone");
    return missing;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const missing = validate();
    if (missing.length > 0) { setValidationErrors(missing); return; }
    setValidationErrors([]);
    onSubmit(formData);
  };

  const handleSaveProfile = () => {
    const id = selectedClientId || uuidv4();
    saveClient({
      id,
      name: formData.clientName,
      industry: formData.industry,
      targetAudience: formData.targetAudience,
      tone: formData.tone,
      cta: formData.cta,
    });
    setClients(getClients());
    setSelectedClientId(id);
  };

  const handleLoadProfile = (id) => {
    const profile = clients.find((c) => c.id === id);
    if (profile) {
      onChange({
        ...formData,
        clientName: profile.name,
        industry: profile.industry,
        targetAudience: profile.targetAudience,
        tone: profile.tone,
        cta: profile.cta,
      });
      setSelectedClientId(id);
    }
  };

  const handleDeleteProfile = (id) => {
    deleteClient(id);
    setClients(getClients());
    if (selectedClientId === id) setSelectedClientId("");
  };

  const hasError = (field) => validationErrors.includes(field);

  return (
    <div className="section-card">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-6 h-6 bg-brand-gradient rounded-lg flex items-center justify-center">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
          </svg>
        </div>
        <h2 className="text-sm font-bold font-poppins text-brand-black">Client Brief</h2>
      </div>

      {/* Load Profile */}
      {clients.length > 0 && (
        <div className="mb-4 p-3 bg-orange-50 rounded-xl border border-orange-100">
          <label className="label-text">Load Saved Profile</label>
          <div className="flex gap-2">
            <select
              className="form-select flex-1 text-xs"
              value={selectedClientId}
              onChange={(e) => handleLoadProfile(e.target.value)}
            >
              <option value="">Select a client profile...</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>{c.name} — {c.industry}</option>
              ))}
            </select>
            {selectedClientId && (
              <button
                type="button"
                onClick={() => handleDeleteProfile(selectedClientId)}
                className="px-2 py-1.5 rounded-lg text-red-400 hover:bg-red-50 transition-colors text-xs"
                title="Delete profile"
              >
                ✕
              </button>
            )}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3">
        {/* Client Name */}
        <div>
          <label className="label-text">Client / Brand Name *</label>
          <input
            className={clsx("form-input", hasError("clientName") && "border-red-400 ring-1 ring-red-300")}
            placeholder="e.g. Lumina Beauty Co."
            value={formData.clientName}
            onChange={update("clientName")}
          />
        </div>

        {/* Industry + Goal */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label-text">Industry *</label>
            <div className="relative">
              <select
                className={clsx("form-select", hasError("industry") && "border-red-400")}
                value={formData.industry}
                onChange={update("industry")}
              >
                {INDUSTRIES.map((i) => <option key={i}>{i}</option>)}
              </select>
              <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">▾</div>
            </div>
          </div>
          <div>
            <label className="label-text">Reel Goal *</label>
            <div className="relative">
              <select
                className={clsx("form-select", hasError("goal") && "border-red-400")}
                value={formData.goal}
                onChange={update("goal")}
              >
                {GOALS.map((g) => <option key={g}>{g}</option>)}
              </select>
              <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">▾</div>
            </div>
          </div>
        </div>

        {/* Target Audience */}
        <div>
          <label className="label-text">Target Audience *</label>
          <input
            className={clsx("form-input", hasError("targetAudience") && "border-red-400 ring-1 ring-red-300")}
            placeholder="e.g. Women 25–35 interested in skincare"
            value={formData.targetAudience}
            onChange={update("targetAudience")}
          />
        </div>

        {/* Tone of Voice */}
        <div>
          <label className={clsx("label-text", hasError("tone") && "text-red-500")}>
            Tone of Voice * {hasError("tone") && <span className="text-red-400 text-[10px]">(select at least one)</span>}
          </label>
          <div className="flex flex-wrap gap-2 mt-1">
            {TONES.map((tone) => (
              <button
                key={tone}
                type="button"
                onClick={() => toggleTone(tone)}
                className={clsx(
                  "pill-tone text-xs",
                  formData.tone.includes(tone) ? "pill-tone-active" : "pill-tone-inactive"
                )}
              >
                {tone}
              </button>
            ))}
          </div>
        </div>

        {/* Product / Service */}
        <div>
          <label className="label-text">Product / Service *</label>
          <textarea
            className={clsx("form-textarea", hasError("product") && "border-red-400 ring-1 ring-red-300")}
            placeholder="What are you promoting?"
            rows={2}
            value={formData.product}
            onChange={update("product")}
          />
        </div>

        {/* Key Message */}
        <div>
          <label className="label-text">Key Message *</label>
          <textarea
            className={clsx("form-textarea", hasError("keyMessage") && "border-red-400 ring-1 ring-red-300")}
            placeholder="The ONE thing viewers must remember"
            rows={2}
            value={formData.keyMessage}
            onChange={update("keyMessage")}
          />
        </div>

        {/* Duration + Hook Style */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label-text">Duration *</label>
            <div className="relative">
              <select
                className="form-select"
                value={formData.duration}
                onChange={update("duration")}
              >
                {DURATIONS.map((d) => <option key={d}>{d}</option>)}
              </select>
              <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">▾</div>
            </div>
          </div>
          <div>
            <label className="label-text">Hook Style *</label>
            <div className="relative">
              <select
                className={clsx("form-select", hasError("hookStyle") && "border-red-400")}
                value={formData.hookStyle}
                onChange={update("hookStyle")}
              >
                {HOOK_STYLES.map((h) => <option key={h}>{h}</option>)}
              </select>
              <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">▾</div>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div>
          <label className="label-text">Call to Action *</label>
          <input
            className={clsx("form-input", hasError("cta") && "border-red-400 ring-1 ring-red-300")}
            placeholder='e.g. "Follow for more", "Link in bio", "DM us NOW"'
            value={formData.cta}
            onChange={update("cta")}
          />
        </div>

        {/* Optional Fields */}
        <div>
          <label className="label-text">Inspiration (optional)</label>
          <input
            className="form-input"
            placeholder="Accounts or brands with similar style"
            value={formData.inspiration}
            onChange={update("inspiration")}
          />
        </div>
        <div>
          <label className="label-text">Extra Notes (optional)</label>
          <textarea
            className="form-textarea"
            placeholder="Specific requests or things to avoid"
            rows={2}
            value={formData.notes}
            onChange={update("notes")}
          />
        </div>

        {/* Validation Error Summary */}
        {validationErrors.length > 0 && (
          <div className="p-3 bg-red-50 rounded-xl border border-red-100 text-xs text-red-500 font-poppins">
            Please fill in all required fields before generating.
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2 pt-1">
          <button
            type="submit"
            disabled={loading}
            className="btn-primary flex-1 flex items-center justify-center gap-2 text-sm"
          >
            {loading ? (
              <>
                <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="white" strokeWidth="4" />
                  <path className="opacity-75" fill="white" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Generating...
              </>
            ) : (
              <>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="5 3 19 12 5 21 5 3" />
                </svg>
                Generate Script
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleSaveProfile}
            className="btn-secondary text-sm px-3"
            title="Save client profile"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
              <polyline points="17 21 17 13 7 13 7 21" />
              <polyline points="7 3 7 8 15 8" />
            </svg>
          </button>
        </div>
      </form>
    </div>
  );
}
