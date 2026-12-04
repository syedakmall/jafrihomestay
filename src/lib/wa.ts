export function waNumber(phone: string): string {
  return phone.replace(/[^0-9]/g, "").replace(/^0/, "60");
}

export function waLink(phone: string, text?: string): string {
  const base = `https://wa.me/${waNumber(phone)}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

export function prettyPhone(phone: string): string {
  const digits = phone.replace(/[^0-9]/g, "");
  return digits.length >= 10 ? `${digits.slice(0, 3)}-${digits.slice(3, 6)} ${digits.slice(6)}` : phone;
}
