import type {
  ChatFileAttachment,
  ChatPackageCardData,
  ChatSelectionMenuData,
  ChatSelectionResponseData,
} from "@/types/radar";

export const MENU_SCRIPT_PREFIX = "__MENU_SCRIPT__:";

export interface SelectionMenuScriptPayload {
  question: string;
  options: string[];
  allowMultiple: boolean;
}

export type ParsedScriptContent =
  | { isMenu: false; text: string }
  | { isMenu: true; menu: SelectionMenuScriptPayload; summary: string };

/** Serialize an interactive bullet/selection menu script into CannedScript.content. */
export function serializeSelectionMenuScript(menu: SelectionMenuScriptPayload): string {
  const cleanedOptions = Array.from(
    new Set(menu.options.map((o) => o.trim()).filter(Boolean))
  );
  return `${MENU_SCRIPT_PREFIX}${JSON.stringify({
    question: menu.question.trim(),
    options: cleanedOptions,
    allowMultiple: Boolean(menu.allowMultiple),
  })}`;
}

/** Parse a CannedScript.content string as either plain text or a selection menu script. */
export function parseScriptContent(content: string | null | undefined): ParsedScriptContent {
  const raw = typeof content === "string" ? content : "";
  if (!raw.startsWith(MENU_SCRIPT_PREFIX)) {
    return { isMenu: false, text: raw };
  }
  try {
    const parsed = JSON.parse(raw.slice(MENU_SCRIPT_PREFIX.length));
    const question = typeof parsed?.question === "string" ? parsed.question.trim() : "";
    const options = Array.isArray(parsed?.options)
      ? parsed.options.map((o: unknown) => String(o || "").trim()).filter(Boolean)
      : [];
    const allowMultiple = parsed?.allowMultiple !== false;
    if (question && options.length > 0) {
      return {
        isMenu: true,
        menu: { question, options, allowMultiple },
        summary: `${question} (${options.join(" · ")})`,
      };
    }
  } catch {
    // Fall back to raw text if corrupted
  }
  return { isMenu: false, text: raw };
}

export function isRichCardAttachment(att?: ChatFileAttachment | null): boolean {
  return Boolean(
    att?.cardType === "package_quote" ||
      att?.cardType === "selection_menu" ||
      att?.cardType === "selection_response"
  );
}

export function buildPackageCardAttachment(data: ChatPackageCardData): ChatFileAttachment {
  return {
    cardType: "package_quote",
    fileName: data.packageName || "Custom Publishing Package",
    fileSize: `$${Number(data.totalAmount || 0).toLocaleString()} USD`,
    fileType: "package",
    category: data.category || data.brandName,
    packageData: data,
  };
}

export function buildSelectionMenuAttachment(
  menu: Omit<ChatSelectionMenuData, "menuId"> & { menuId?: string }
): { attachment: ChatFileAttachment; fallbackText: string } {
  const normalized: ChatSelectionMenuData = {
    menuId: menu.menuId || `menu_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    question: menu.question.trim(),
    options: Array.from(new Set(menu.options.map((o) => o.trim()).filter(Boolean))),
    allowMultiple: menu.allowMultiple !== false,
  };
  return {
    attachment: {
      cardType: "selection_menu",
      fileName: normalized.question,
      fileSize: `${normalized.options.length} options`,
      fileType: "menu",
      selectionMenu: normalized,
    },
    fallbackText: `${normalized.question} [${normalized.options.join(" / ")}]`,
  };
}

export function buildSelectionResponseAttachment(
  data: ChatSelectionResponseData
): { attachment: ChatFileAttachment; fallbackText: string } {
  const cleaned = data.selectedOptions.map((o) => o.trim()).filter(Boolean);
  const answerLine = cleaned.join(", ");
  return {
    attachment: {
      cardType: "selection_response",
      fileName: data.question,
      fileSize: `${cleaned.length} selected`,
      fileType: "selection_response",
      selectionResponse: {
        menuId: data.menuId,
        question: data.question,
        selectedOptions: cleaned,
      },
    },
    fallbackText: answerLine,
  };
}
