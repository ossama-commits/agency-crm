export interface PackageLineItem {
  id: string;
  service: string;
  description?: string;
  price: number;
}

export interface SalesPackageItem {
  id: string;
  name: string;
  category: string;
  brandId?: string | null;
  description?: string | null;
  items: PackageLineItem[];
  totalAmount: number;
  notes?: string | null;
  createdById?: string | null;
  createdByName?: string | null;
  createdAt: string;
  updatedAt: string;
}

export function sanitizePackageItems(raw: any): PackageLineItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item) => item && String(item.service || "").trim())
    .map((item, idx) => ({
      id: String(item.id || `item_${idx}_${Date.now()}`),
      service: String(item.service).trim(),
      description: item.description ? String(item.description).trim() : "",
      price: Math.max(0, Number(item.price) || 0),
    }));
}

export function sumPackageItems(items: PackageLineItem[]): number {
  return items.reduce((acc, item) => acc + (Number(item.price) || 0), 0);
}

export function formatPackageChatMessage(params: {
  packageName: string;
  items: PackageLineItem[];
  totalAmount: number;
  notes?: string | null;
  brandName?: string | null;
}): string {
  const lines = [
    `📦 ${params.packageName || "Custom Service Package"}${
      params.brandName ? ` (${params.brandName})` : ""
    }`,
  ];
  for (const item of params.items) {
    lines.push(
      `• ${item.service}${item.description ? ` (${item.description})` : ""}: $${Number(
        item.price || 0
      ).toLocaleString()}`
    );
  }
  lines.push(`Total: $${Number(params.totalAmount || 0).toLocaleString()} USD`);
  if (params.notes?.trim()) {
    lines.push(`Notes: ${params.notes.trim()}`);
  }
  return lines.join("\n");
}

function escapeHtmlSafe(text: string): string {
  return String(text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function formatPackageEmailHtml(params: {
  packageName: string;
  items: PackageLineItem[];
  totalAmount: number;
  notes?: string | null;
  brandName?: string | null;
  repPseudonym?: string | null;
}): string {
  const rows = params.items
    .map(
      (item) => `<tr>
        <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;font-weight:600;color:#0f172a;">
          ${escapeHtmlSafe(item.service)}
          ${
            item.description
              ? `<div style="font-size:11px;font-weight:400;color:#64748b;">${escapeHtmlSafe(
                  item.description
                )}</div>`
              : ""
          }
        </td>
        <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;text-align:right;font-weight:700;color:#0f172a;white-space:nowrap;">
          $${Number(item.price || 0).toLocaleString()}
        </td>
      </tr>`
    )
    .join("");

  return `<div style="margin:14px 0;padding:16px;border:1px solid #cbd5e1;border-radius:10px;background:#f8fafc;font-family:Arial,sans-serif;">
    <div style="font-size:11px;font-weight:700;color:#4f46e5;text-transform:uppercase;letter-spacing:0.05em;">
      ${escapeHtmlSafe(params.brandName || "Service Package")}
    </div>
    <div style="font-size:15px;font-weight:800;color:#0f172a;margin:4px 0 10px 0;">
      ${escapeHtmlSafe(params.packageName || "Custom Service Package")}
    </div>
    <table style="width:100%;border-collapse:collapse;background:#ffffff;border:1px solid #e2e8f0;border-radius:8px;font-size:13px;">
      <thead>
        <tr style="background:#f1f5f9;">
          <th style="padding:7px 10px;text-align:left;font-size:11px;color:#475569;">Service</th>
          <th style="padding:7px 10px;text-align:right;font-size:11px;color:#475569;">Price</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
      <tfoot>
        <tr style="background:#ecfdf5;">
          <td style="padding:9px 10px;font-weight:800;color:#064e3b;">Total Package Investment</td>
          <td style="padding:9px 10px;text-align:right;font-weight:800;font-size:15px;color:#047857;">
            $${Number(params.totalAmount || 0).toLocaleString()} USD
          </td>
        </tr>
      </tfoot>
    </table>
    ${
      params.notes?.trim()
        ? `<div style="margin-top:10px;font-size:12px;color:#334155;"><strong>Deliverables / Notes:</strong> ${escapeHtmlSafe(
            params.notes.trim()
          )}</div>`
        : ""
    }
    ${
      params.repPseudonym
        ? `<div style="margin-top:8px;font-size:11px;color:#64748b;">Prepared by ${escapeHtmlSafe(
            params.repPseudonym
          )}</div>`
        : ""
    }
  </div>`;
}
