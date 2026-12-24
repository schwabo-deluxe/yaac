/** The bus domains and message directions of the neighbour chips in words (English originals, translated with ``t``). */
export const DOMAIN_TEXT: Record<string, string> = { lamp: "Light", shading: "Shading", heating: "Heating", house: "House mode" };
export const REF_DIR_TEXT: Record<string, string> = { pub: "sends", sub: "receives" };
export const NEIGHBOUR_TEXTS: string[] = [...Object.values(DOMAIN_TEXT), ...Object.values(REF_DIR_TEXT)];
