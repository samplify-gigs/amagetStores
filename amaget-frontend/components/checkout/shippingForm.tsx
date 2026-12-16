import { ShippingDetails } from "@/app/(orders,payments)/checkout/page";
import type { FieldErrors } from "@/lib/checkout-validate";
import { Field, inputClass, inputErrorClass, SelectField } from "./field";
import { COUNTRIES, NIGERIAN_STATES } from "@/lib/states";

type K = keyof ShippingDetails;
type FieldEl = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
type InputEvt = React.ChangeEvent<FieldEl>;
type BlurEvt = React.FocusEvent<FieldEl>;

export function ShippingForm({
  details,
  onChange,
  onBlur,
  errors,
}: {
  details: ShippingDetails;
  onChange: (field: K) => (e: InputEvt) => void;
  onBlur: (field: K) => (e: BlurEvt) => void;
  errors: FieldErrors;
}) {
  const bind = (f: K) => ({
    id: `field-${f}`,
    value: details[f],
    onChange: onChange(f),
    onBlur: onBlur(f),
    "aria-invalid": !!errors[f],
    "aria-describedby": errors[f] ? `field-${f}-error` : undefined,
    className: `${inputClass} ${errors[f] ? inputErrorClass : ""}`,
  });

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field
          label="Full name"
          span="sm:col-span-2"
          htmlFor="field-fullName"
          error={errors.fullName}
          required
        >
          <input
            {...bind("fullName")}
            placeholder="Jane Doe"
            autoComplete="name"
            maxLength={80}
          />
        </Field>

        <Field
          label="Email"
          htmlFor="field-email"
          error={errors.email}
          required
        >
          <input
            {...bind("email")}
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="jane@email.com"
            maxLength={254}
          />
        </Field>

        <Field
          label="Phone number"
          htmlFor="field-phone"
          error={errors.phone}
          required
        >
          <input
            {...bind("phone")}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="0803 123 4567"
            maxLength={20}
          />
        </Field>

        <Field
          label="Address line 1"
          span="sm:col-span-2"
          htmlFor="field-addressLine1"
          error={errors.addressLine1}
          required
        >
          <input
            {...bind("addressLine1")}
            autoComplete="address-line1"
            placeholder="Street address"
            maxLength={150}
          />
        </Field>

        <Field
          label="Address line 2 (optional)"
          span="sm:col-span-2"
          htmlFor="field-addressLine2"
          error={errors.addressLine2}
        >
          <input
            {...bind("addressLine2")}
            autoComplete="address-line2"
            placeholder="Apartment, suite, unit"
            maxLength={150}
          />
        </Field>

        <Field label="City" htmlFor="field-city" error={errors.city} required>
          <input
            {...bind("city")}
            autoComplete="address-level2"
            maxLength={60}
          />
        </Field>

        <Field
          label="State"
          htmlFor="field-state"
          error={errors.state}
          required
        >
          <SelectField {...bind("state")} autoComplete="address-level1">
            <option value="" disabled>
              Select state
            </option>
            {NIGERIAN_STATES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </SelectField>
        </Field>

        <Field
          label="Postal code (optional)"
          htmlFor="field-postalCode"
          error={errors.postalCode}
        >
          <input
            {...bind("postalCode")}
            autoComplete="postal-code"
            maxLength={10}
          />
        </Field>

        <Field
          label="Country"
          htmlFor="field-country"
          error={errors.country}
          required
        >
          <SelectField {...bind("country")} autoComplete="country-name">
            {COUNTRIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </SelectField>
        </Field>

        {/*<Field
          label="Delivery notes (optional)"
          span="sm:col-span-2"
          htmlFor="field-notes"
          error={errors.notes}
        >
          <textarea
            {...bind("notes")}
            rows={3}
            maxLength={500}
            placeholder="Gate code, landmark, preferred drop-off time..."
            className={`${bind("notes").className} resize-none`}
          />
        </Field>*/}
      </div>
    </div>
  );
}
