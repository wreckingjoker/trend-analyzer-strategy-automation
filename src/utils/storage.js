import { v4 as uuidv4 } from "uuid";

const CLIENTS_KEY = "reel_clients";
const HISTORY_KEY = "reel_history";
const BRAND_DNA_KEY = "reel_brand_dna";
const HISTORY_MAX = 20;
const BRAND_DNA_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

// ─── Client Profiles ──────────────────────────────────────────────────────────

export function getClients() {
  try {
    return JSON.parse(localStorage.getItem(CLIENTS_KEY) || "[]");
  } catch {
    return [];
  }
}

export function saveClient(profile) {
  const clients = getClients();
  const idx = clients.findIndex((c) => c.id === profile.id);
  if (idx !== -1) {
    clients[idx] = profile;
  } else {
    clients.push({ ...profile, id: profile.id || uuidv4() });
  }
  localStorage.setItem(CLIENTS_KEY, JSON.stringify(clients));
}

export function deleteClient(id) {
  const clients = getClients().filter((c) => c.id !== id);
  localStorage.setItem(CLIENTS_KEY, JSON.stringify(clients));
}

// ─── Script History ────────────────────────────────────────────────────────────

export function getHistory() {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
  } catch {
    return [];
  }
}

export function addToHistory({ formData, output, parentId = null, viralityScore = null }) {
  const history = getHistory();
  const entry = {
    id: uuidv4(),
    date: new Date().toISOString(),
    clientName: formData.clientName,
    industry: formData.industry,
    duration: formData.duration,
    parentId,
    viralityScore,
    formData,
    output,
  };
  const updated = [entry, ...history].slice(0, HISTORY_MAX);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  return entry;
}

export function clearHistory() {
  localStorage.removeItem(HISTORY_KEY);
}

// ─── Brand DNA ─────────────────────────────────────────────────────────────────

export function getBrandDNA(clientId) {
  try {
    const store = JSON.parse(localStorage.getItem(BRAND_DNA_KEY) || "{}");
    const entry = store[clientId];
    if (!entry) return null;
    if (Date.now() - entry.timestamp > BRAND_DNA_TTL_MS) {
      // Expired — clean up
      delete store[clientId];
      localStorage.setItem(BRAND_DNA_KEY, JSON.stringify(store));
      return null;
    }
    return entry.dna;
  } catch {
    return null;
  }
}

export function saveBrandDNA(clientId, dna) {
  try {
    const store = JSON.parse(localStorage.getItem(BRAND_DNA_KEY) || "{}");
    store[clientId] = { dna, timestamp: Date.now() };
    localStorage.setItem(BRAND_DNA_KEY, JSON.stringify(store));
  } catch {
    // localStorage full or unavailable — skip silently
  }
}
