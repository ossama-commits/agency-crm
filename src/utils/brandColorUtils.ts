/**
 * Brand Color Utilities
 * Dynamically resolves brand colors, calculates contrast-safe text colors,
 * and generates clean alpha tints for borders and background washes.
 */

export interface BrandColorEntity {
  id?: string;
  name?: string;
  brandId?: string;
  brandName?: string;
  brandColor?: string;
  primaryColor?: string;
}

/**
 * Resolves the effective hex brand color for a visitor or entity.
 * Checks live brands context first, then visitor properties, with fallback defaults.
 */
export function resolveBrandColor(
  entity?: { brandId?: string; brandName?: string; brandColor?: string } | null,
  brands?: { id: string; name: string; primaryColor?: string }[]
): string {
  if (!entity) return "#4f46e5";

  // 1. Check matching brand from live brands configuration (Settings)
  if (brands && brands.length > 0) {
    if (entity.brandId) {
      const match = brands.find(b => b.id === entity.brandId);
      if (match?.primaryColor && match.primaryColor.startsWith("#")) {
        return match.primaryColor;
      }
    }
    if (entity.brandName) {
      const eName = entity.brandName.toLowerCase().trim();
      const match = brands.find(b => b.name.toLowerCase().trim() === eName);
      if (match?.primaryColor && match.primaryColor.startsWith("#")) {
        return match.primaryColor;
      }
    }
  }

  // 2. Check brandColor directly on the visitor entity
  if (entity.brandColor && entity.brandColor.startsWith("#")) {
    return entity.brandColor;
  }

  // 3. Fallbacks by brand name keywords
  const name = (entity.brandName || "").toLowerCase();
  const id = (entity.brandId || "").toLowerCase();
  if (name.includes("royal") || id.includes("royal")) return "#0284c7"; // Sky Blue
  if (name.includes("starlight") || id.includes("starlight")) return "#7c3aed"; // Purple
  if (name.includes("apex") || id.includes("apex")) return "#4f46e5"; // Indigo

  return "#4f46e5";
}

/**
 * Converts a hex color string to an rgba string with specified opacity.
 * Safe for 3-digit and 6-digit hex values.
 */
export function hexToRgba(hex: string, alpha: number): string {
  if (!hex || !hex.startsWith("#")) {
    return `rgba(79, 70, 229, ${alpha})`;
  }
  let clean = hex.slice(1);
  if (clean.length === 3) {
    clean = clean
      .split("")
      .map(c => c + c)
      .join("");
  }
  if (clean.length >= 6) {
    const r = parseInt(clean.slice(0, 2), 16) || 0;
    const g = parseInt(clean.slice(2, 4), 16) || 0;
    const b = parseInt(clean.slice(4, 6), 16) || 0;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  return hex;
}

/**
 * Calculates a contrast-safe text color (crisp white or deep slate)
 * based on the YIQ luminance formula of the background hex.
 */
export function getContrastTextColor(hexColor: string): string {
  if (!hexColor || !hexColor.startsWith("#")) return "#ffffff";
  let clean = hexColor.slice(1);
  if (clean.length === 3) {
    clean = clean
      .split("")
      .map(c => c + c)
      .join("");
  }
  if (clean.length >= 6) {
    const r = parseInt(clean.slice(0, 2), 16) || 0;
    const g = parseInt(clean.slice(2, 4), 16) || 0;
    const b = parseInt(clean.slice(4, 6), 16) || 0;
    // Perceived brightness formula
    const yiq = (r * 299 + g * 587 + b * 114) / 1000;
    return yiq >= 185 ? "#0f172a" : "#ffffff";
  }
  return "#ffffff";
}
