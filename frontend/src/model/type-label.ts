/** Plain names of the port types for people who do not know the engine's type names. */

import { t } from "../i18n";
import type { PortType } from "./types";

/** "Number" for REAL/INT, "On-off" for BOOL, "Text", "Data bundle" for DATA (the raw type goes into a title attribute). */
export function typeName(type: PortType | string, bundle = false): string {
  if (bundle) return t("Data bundle");
  switch (type) {
    case "REAL":
    case "INT":
      return t("Number");
    case "BOOL":
      return t("On-off");
    case "TEXT":
      return t("Text");
    case "DATA":
      return t("Data bundle");
    default:
      return String(type);
  }
}
