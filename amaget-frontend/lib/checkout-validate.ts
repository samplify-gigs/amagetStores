import type { ShippingDetails } from "@/app/(orders,payments)/checkout/page"; // adjust path

export type FieldErrors = Partial<Record<keyof ShippingDetails, string>>;

const NAME_RE = /^[\p{L}][\p{L}\s'.-]*$/u;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PLACE_RE = /^[\p{L}][\p{L}\s'.,()-]*$/u;

// "aaaaa", "11111", "....."
const isRepeated = (s: string) => /^(.)\1+$/.test(s.replace(/\s/g, ""));
const hasLetterOrDigit = (s: string) => /[\p{L}\p{N}]/u.test(s);

export function normalizePhone(raw: string) {
  return raw.replace(/[\s()-]/g, "");
}

export function validateField(
  field: keyof ShippingDetails,
  raw: string,
): string | undefined {
  const value = raw.trim();

  switch (field) {
    case "fullName":
      if (!value) return "Full name is required.";
      if (value.length < 2) return "Name is too short.";
      if (!NAME_RE.test(value)) return "Name can only contain letters.";
      if (isRepeated(value)) return "Please enter your real name.";
      if (value.length > 80) return "Name is too long.";
      return;

    case "email":
      if (!value) return "Email is required.";
      if (!EMAIL_RE.test(value)) return "Enter a valid email address.";
      if (value.length > 254) return "Email is too long.";
      return;

    case "phone": {
      const phone = normalizePhone(value);
      if (!phone) return "Phone number is required.";
      // Nigerian (080..., +234...) or generic international
      const ng = /^(?:\+?234|0)[789][01]\d{8}$/.test(phone);
      const intl = /^\+\d{10,15}$/.test(phone);
      if (!ng && !intl) return "Enter a valid phone number.";
      if (isRepeated(phone.replace("+", ""))) return "Enter a valid phone number.";
      return;
    }

    case "addressLine1":
      if (!value) return "Address is required.";
      if (value.length < 5) return "Please enter a fuller address.";
      if (!/[\p{L}]/u.test(value)) return "Address must contain letters.";
      if (isRepeated(value) || !hasLetterOrDigit(value))
        return "Please enter a valid address.";
      if (value.length > 150) return "Address is too long.";
      return;

    case "addressLine2":
      if (value.length > 150) return "Address is too long.";
      return;

    case "city":
      if (!value) return "City is required.";
      if (!PLACE_RE.test(value) || isRepeated(value)) return "Enter a valid city.";
      return;

    case "state":
      if (!value) return "State is required.";
      if (!PLACE_RE.test(value) || isRepeated(value)) return "Enter a valid state.";
      return;

    case "postalCode":
      if (!value) return; // optional (many Nigerian addresses have none)
      if (!/^[A-Za-z0-9\s-]{3,10}$/.test(value)) return "Enter a valid postal code.";
      return;

    case "country":
      if (!value) return "Country is required.";
      return;

    case "notes":
      if (value.length > 500) return "Notes must be 500 characters or less.";
      return;
  }
}

export function validateDetails(details: ShippingDetails): FieldErrors {
  const errors: FieldErrors = {};
  (Object.keys(details) as (keyof ShippingDetails)[]).forEach((key) => {
    const msg = validateField(key, details[key]);
    if (msg) errors[key] = msg;
  });
  return errors;
}

export function sanitizeDetails(d: ShippingDetails): ShippingDetails {
  return {
    ...d,
    fullName: d.fullName.trim().replace(/\s+/g, " "),
    email: d.email.trim().toLowerCase(),
    phone: normalizePhone(d.phone),
    addressLine1: d.addressLine1.trim(),
    addressLine2: d.addressLine2.trim(),
    city: d.city.trim(),
    state: d.state.trim(),
    postalCode: d.postalCode.trim(),
    country: d.country.trim(),
    notes: d.notes.trim(),
  };
}