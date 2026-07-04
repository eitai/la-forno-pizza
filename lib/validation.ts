/**
 * M4 — ולידציית טלפון נייד ישראלי.
 *
 * מקבלים קלט "אנושי": רווחים, מקפים וקידומת בינלאומית (+972 / 972)
 * מנורמלים לפורמט 05XXXXXXXX לפני הבדיקה.
 */

/** מסיר רווחים/מקפים וממיר קידומת ‎+972‎ ל־0 מוביל. */
export function normalizePhone(raw: string): string {
  let digits = raw.trim().replace(/[\s-]/g, "");
  if (digits.startsWith("+972")) digits = "0" + digits.slice(4);
  else if (digits.startsWith("972")) digits = "0" + digits.slice(3);
  return digits;
}

/** נייד ישראלי: 05X ואחריו 7 ספרות (סובלני לרווחים/מקפים/קידומת). */
export function isValidIsraeliMobile(raw: string): boolean {
  return /^05\d{8}$/.test(normalizePhone(raw));
}
