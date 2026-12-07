export type ContractPlaceholderSource =
  | "lead_name"
  | "lead_email"
  | "lead_phone"
  | "lead_address"
  | "book_title"
  | "genre"
  | "deal_value"
  | "deposit"
  | "payment_plan"
  | "today_date"
  | "brand_name"
  | "brand_legal_entity"
  | "brand_address"
  | "rep_pseudonym"
  | "rep_title"
  | "rep_email"
  | "rep_phone"
  | "rep_signature"
  | "custom_terms"
  | "manual";

export interface ContractPlaceholderPlacement {
  id: string;
  pageIndex: number; // 0-based page index
  xRatio: number; // 0..1 from left
  yRatio: number; // 0..1 from top
  widthRatio?: number;
  heightRatio?: number;
  fontSize?: number;
  color?: string;
}

export interface ContractPlaceholderField {
  id: string;
  key: string;
  label: string;
  fieldType: "text" | "date" | "currency" | "textarea" | "signature";
  source: ContractPlaceholderSource;
  defaultValue?: string;
  required?: boolean;
  pdfFieldName?: string;
  placements: ContractPlaceholderPlacement[];
}

export interface ContractTemplateItem {
  id: string;
  title: string;
  contractType: string;
  description?: string | null;
  brandId?: string | null;
  fileUrl: string;
  fileName: string;
  fileSize: string;
  pageCount: number;
  placeholders: ContractPlaceholderField[];
  defaultTerms?: string | null;
  createdById?: string | null;
  createdByName?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ContractBrandSetupItem {
  id?: string;
  brandId: string;
  brandName: string;
  brandLegalEntity?: string;
  brandAddress?: string;
  repPseudonym: string;
  repTitle: string;
  repEmail: string;
  repPhone: string;
  signatureText: string;
  signatureDataUrl?: string | null;
  hasCustomSetup?: boolean;
}

export interface ContractDispatchLogItem {
  id: string;
  contractTemplateId: string;
  contractTitle: string;
  brandId?: string | null;
  brandName: string;
  leadId?: string | null;
  visitorId?: string | null;
  recipientName: string;
  recipientEmail?: string | null;
  repUserId?: string | null;
  repRealName?: string | null;
  repPseudonym: string;
  channel: string;
  customTermsApplied?: string | null;
  filledValuesJson: string;
  generatedPdfUrl: string;
  generatedFileName: string;
  sentAt: string;
}

export const CONTRACT_PLACEHOLDER_CATALOG: Array<{
  key: string;
  label: string;
  fieldType: ContractPlaceholderField["fieldType"];
  source: ContractPlaceholderSource;
}> = [
  { key: "client_name", label: "Client / Author Name", fieldType: "text", source: "lead_name" },
  { key: "client_email", label: "Client Email", fieldType: "text", source: "lead_email" },
  { key: "client_phone", label: "Client Phone", fieldType: "text", source: "lead_phone" },
  { key: "client_address", label: "Client Location / Address", fieldType: "text", source: "lead_address" },
  { key: "effective_date", label: "Effective Date", fieldType: "date", source: "today_date" },
  { key: "book_title", label: "Book / Project Title", fieldType: "text", source: "book_title" },
  { key: "genre", label: "Genre", fieldType: "text", source: "genre" },
  { key: "deal_value", label: "Total Contract Amount", fieldType: "currency", source: "deal_value" },
  { key: "deposit_amount", label: "Deposit Amount", fieldType: "currency", source: "deposit" },
  { key: "payment_plan", label: "Payment Plan / Milestones", fieldType: "text", source: "payment_plan" },
  { key: "brand_name", label: "Brand Name", fieldType: "text", source: "brand_name" },
  { key: "brand_legal_entity", label: "Brand Legal Entity", fieldType: "text", source: "brand_legal_entity" },
  { key: "brand_address", label: "Brand Registered Address", fieldType: "text", source: "brand_address" },
  { key: "rep_pseudonym", label: "Rep Pseudonym", fieldType: "text", source: "rep_pseudonym" },
  { key: "rep_title", label: "Rep Title", fieldType: "text", source: "rep_title" },
  { key: "rep_email", label: "Rep Brand Email", fieldType: "text", source: "rep_email" },
  { key: "rep_phone", label: "Rep Direct Phone / DID", fieldType: "text", source: "rep_phone" },
  { key: "rep_signature", label: "Rep Signature", fieldType: "signature", source: "rep_signature" },
  { key: "custom_terms", label: "Custom Terms / Clauses", fieldType: "textarea", source: "custom_terms" },
];
