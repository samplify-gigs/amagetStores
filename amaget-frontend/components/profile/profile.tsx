"use client";

import { useState } from "react";
import {
  LuChevronRight,
  LuEye,
  LuEyeOff,
  LuLock,
  LuMapPin,
  LuPackage,
  LuPencil,
  LuPlus,
  LuUser,
} from "react-icons/lu";
import {
  formatNaira,
  mockAddresses,
  mockOrders,
  mockUser,
  type Order,
  type OrderStatus,
} from "../../db/profile";

export type SectionId =
  | "overview"
  | "personal"
  | "orders"
  | "addresses"
  | "password";

/* ---------- shared styles (match the auth pages' input look) ---------- */

const card =
  "rounded-2xl border border-black/10 bg-card p-5 shadow-sm sm:p-6";
const inputClass =
  "h-12 w-full rounded-xl border border-black/20 bg-card px-4 text-sm outline-none transition placeholder:text-foreground/40 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20 disabled:cursor-not-allowed disabled:bg-black/5 disabled:text-foreground/60";
const primaryBtn =
  "inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-white transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50";
const outlineBtn =
  "inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-black/20 bg-card px-5 text-sm font-semibold transition hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

/* ---------- small building blocks ---------- */

function Field({
  label, name, value, onChange, type = "text", disabled,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  type?: string;
  disabled?: boolean;
}) {
  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      <input id={name} name={name} type={type} value={value}
        onChange={onChange} disabled={disabled} className={inputClass} />
    </div>
  );
}

function PasswordInput({
  label, name, value, onChange, placeholder,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      <div className="relative">
        <input id={name} name={name} type={show ? "text" : "password"}
          value={value} onChange={onChange} placeholder={placeholder}
          autoComplete={name === "current" ? "current-password" : "new-password"}
          className={`${inputClass} pr-12`} />
        <button type="button" onClick={() => setShow(!show)}
          aria-label={show ? "Hide password" : "Show password"}
          className="absolute right-2 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-foreground/60 transition hover:bg-black/5 hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary">
          {show ? <LuEyeOff size={18} /> : <LuEye size={18} />}
        </button>
      </div>
    </div>
  );
}

const statusStyles: Record<OrderStatus, string> = {
  Processing: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  Shipped: "bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300",
  Delivered: "bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-300",
};

function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[status]}`}>
      {status}
    </span>
  );
}

function OrderCard({ order }: { order: Order }) {
  return (
    <article className="flex flex-col gap-4 rounded-2xl border border-black/10 bg-card p-4 transition hover:shadow-md sm:flex-row sm:items-center sm:gap-5">
      {/* TODO: replace this placeholder with the product image (next/image) */}
      <div className="flex size-16 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <LuPackage size={26} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">{order.product}</p>
        <p className="mt-0.5 text-xs text-foreground/60">
          {order.id} · {order.date}
        </p>
      </div>

      <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end sm:gap-2">
        <p className="font-bold">{formatNaira(order.amount)}</p>
        <StatusBadge status={order.status} />
      </div>

      {/* TODO: link to your order details page */}
      <button type="button" className={`${outlineBtn} h-10 w-full sm:w-auto`}>
        View Order
      </button>
    </article>
  );
}

/* ---------- A. Overview ---------- */

export function Overview({ onNavigate }: { onNavigate: (id: SectionId) => void }) {
  const quickLinks = [
    { id: "personal" as const, label: "Personal Information", icon: LuUser },
    { id: "addresses" as const, label: "Saved Addresses", icon: LuMapPin },
    { id: "password" as const, label: "Change Password", icon: LuLock },
  ];

  return (
    <div className="space-y-5">
      {/* Welcome */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary via-[#e0004c] to-[#8a0030] p-5 text-white shadow-lg shadow-primary/20 sm:p-6">
        <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-16 size-48 rounded-full bg-white/10" />
        <p className="text-sm text-white/80">Welcome back,</p>
        <h2 className="text-2xl font-bold sm:text-3xl">{mockUser.firstName}</h2>
        {/* TODO: use the real user from useAuth() */}
        <p className="mt-0.5 text-sm text-white/80">{mockUser.email}</p>

        <div className="mt-5">
          <div className="mb-1.5 flex justify-between text-xs font-medium">
            <span>Profile completion</span>
            <span>{mockUser.profileCompletion}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-white/25">
            <div className="h-full rounded-full bg-white transition-all duration-700"
              style={{ width: `${mockUser.profileCompletion}%` }} />
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Orders", value: mockOrders.length },
          { label: "Delivered", value: mockOrders.filter((o) => o.status === "Delivered").length },
          { label: "Addresses", value: mockAddresses.length },
        ].map((s) => (
          <div key={s.label} className={`${card} !p-4 text-center`}>
            <p className="text-2xl font-bold text-primary">{s.value}</p>
            <p className="mt-0.5 text-xs text-foreground/60">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Quick links */}
      <div className="grid gap-3 sm:grid-cols-3">
        {quickLinks.map(({ id, label, icon: Icon }) => (
          <button key={id} type="button" onClick={() => onNavigate(id)}
            className="group flex items-center gap-3 rounded-2xl border border-black/10 bg-card p-4 text-left text-sm font-semibold transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Icon size={18} />
            </span>
            <span className="flex-1">{label}</span>
            <LuChevronRight className="text-foreground/40 transition group-hover:translate-x-0.5" />
          </button>
        ))}
      </div>

      {/* Recent orders */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-bold">Recent orders</h3>
          <button type="button" onClick={() => onNavigate("orders")}
            className="text-sm font-semibold text-primary hover:underline">
            View all
          </button>
        </div>
        <div className="space-y-3">
          {mockOrders.slice(0, 2).map((o) => (
            <OrderCard key={o.id} order={o} />
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------- B. Personal Information ---------- */

export function PersonalInfo() {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    firstName: mockUser.firstName,
    lastName: mockUser.lastName,
    email: mockUser.email,
    phone: mockUser.phone,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // TODO: send `form` to your update-profile endpoint here.
    // Call setEditing(false) only after the request succeeds.
    setEditing(false);
  }

  return (
    <form onSubmit={handleSave} className={card}>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="First name" name="firstName" value={form.firstName} onChange={handleChange} disabled={!editing} />
        <Field label="Last name" name="lastName" value={form.lastName} onChange={handleChange} disabled={!editing} />
        <Field label="Email address" name="email" type="email" value={form.email} onChange={handleChange} disabled={!editing} />
        <Field label="Phone number" name="phone" type="tel" value={form.phone} onChange={handleChange} disabled={!editing} />
      </div>

      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        {editing ? (
          <>
            <button type="button" onClick={() => setEditing(false)} className={outlineBtn}>
              Cancel
            </button>
            <button type="submit" className={primaryBtn}>Save Changes</button>
          </>
        ) : (
          <button type="button" onClick={() => setEditing(true)} className={`${primaryBtn} w-full sm:w-auto`}>
            <LuPencil size={16} /> Edit Profile
          </button>
        )}
      </div>
    </form>
  );
}

/* ---------- C. My Orders ---------- */

export function Orders() {
  // TODO: replace mockOrders with the orders returned by your backend
  return (
    <div className="space-y-3">
      {mockOrders.map((o) => (
        <OrderCard key={o.id} order={o} />
      ))}
    </div>
  );
}

/* ---------- D. Saved Addresses ---------- */

export function Addresses() {
  // TODO: replace mockAddresses with addresses from your backend
  return (
    <div>
      <div className="mb-4 flex justify-end">
        {/* TODO: open your add-address form / page */}
        <button type="button" className={primaryBtn}>
          <LuPlus size={16} /> Add New Address
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {mockAddresses.map((a) => (
          <article key={a.id} className={`${card} flex flex-col`}>
            <div className="flex items-center gap-2">
              <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <LuMapPin size={18} />
              </span>
              <h3 className="font-bold">{a.label}</h3>
              {a.isDefault && (
                <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                  Default
                </span>
              )}
            </div>

            <div className="mt-4 flex-1 space-y-0.5 text-sm text-foreground/80">
              <p className="font-medium text-foreground">{a.name}</p>
              <p>{a.line1}</p>
              <p>{a.city}</p>
              <p>{a.phone}</p>
            </div>

            {/* TODO: open your edit-address form for this address (a.id) */}
            <button type="button" className={`${outlineBtn} mt-5 h-10 w-full`}>
              <LuPencil size={15} /> Edit Address
            </button>
          </article>
        ))}
      </div>
    </div>
  );
}

/* ---------- E. Change Password ---------- */

export function ChangePassword() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");

  const mismatch = confirm.length > 0 && confirm !== next;
  const canSubmit = current && next.length >= 8 && confirm && !mismatch;

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // TODO: send `current` and `next` to your change-password endpoint here.
    // Show backend errors (e.g. wrong current password) near the fields.
  }

  return (
    <form onSubmit={handleSubmit} className={`${card} max-w-xl space-y-5`}>
      <PasswordInput label="Current password" name="current" value={current}
        onChange={(e) => setCurrent(e.target.value)} placeholder="Enter your current password" />
      <PasswordInput label="New password" name="new" value={next}
        onChange={(e) => setNext(e.target.value)} placeholder="At least 8 characters" />
      <div>
        <PasswordInput label="Confirm new password" name="confirm" value={confirm}
          onChange={(e) => setConfirm(e.target.value)} placeholder="Re-enter your new password" />
        {mismatch && (
          <p role="alert" className="mt-1.5 text-sm text-red-600">Passwords do not match.</p>
        )}
      </div>

      <button type="submit" disabled={!canSubmit} className={`${primaryBtn} w-full sm:w-auto`}>
        Update Password
      </button>
    </form>
  );
}