/** Malaysian local number (e.g. 013-960 9557) to wa.me format (60139609557). */
export function waNumber(phone: string) {
  return phone.replace(/[^0-9]/g, "").replace(/^0/, "60");
}

export function waLink(phone: string, text?: string) {
  const base = `https://wa.me/${waNumber(phone)}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}
