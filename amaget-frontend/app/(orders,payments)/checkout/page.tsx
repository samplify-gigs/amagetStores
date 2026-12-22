"use client";

import { useCart } from "@/components-utils/cart/items-to-cart";
import { CheckoutHeader } from "@/components/checkout/checkout-header";
import { MobileTotalBar } from "@/components/checkout/mobile-totalbar";
import { OrderSummaryList } from "@/components/checkout/ordersummary";
import { ShippingForm } from "@/components/checkout/shippingForm";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { IoAlertCircleOutline, IoLockClosedOutline } from "react-icons/io5";
import { VariableProductConfirmation } from "@/components/checkout/variable-products";
import {
  validateDetails,
  validateField,
  sanitizeDetails,
  type FieldErrors,
} from "@/lib/checkout-validate";
import { openWhatsApp } from "@/Helper-functions/whatsapp-button";

export type CartItems = {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  in_stock: boolean;
};

type CartProps = {
  totalItemPrice: number;
  productData: CartItems[];
};

export interface ShippingDetails {
  fullName: string;
  email: string;
  phone: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  notes: string;
}

type FieldEl = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

export type PaymentMethod = "card" | "delivery" | "samplify_pay";

const initialDetails: ShippingDetails = {
  fullName: "",
  email: "",
  phone: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  state: "",
  postalCode: "",
  country: "",
  notes: "",
};

function ErrorBanner({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="mt-4 flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-sm text-red-600 dark:text-red-400"
    >
      <IoAlertCircleOutline className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{message}</span>
    </div>
  );
}

export default function CheckoutPage() {
  const { cart, loading: cartLoading } = useCart();
  const [details, setDetails] = useState<ShippingDetails>(initialDetails);
  const [cartDetails, setCartDetails] = useState<CartProps>({
    totalItemPrice: 0,
    productData: [],
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  const router = useRouter();

  const urlHome = process.env.NEXT_PUBLIC_BASEURL;

  const hasItems = cart.length > 0;
  const cartBody = JSON.stringify({
    items: cart.map((item) => ({
      productId: Number(item.id),
      quantity: Number(item.quantity),
    })),
  });

  const items = cart;
  const totalQuantity = items.reduce(
    (sum, i) => sum + Number(i.quantity ?? 0),
    0,
  );

  useEffect(() => {
    if (cartLoading || !hasItems) return;
    const controller = new AbortController();
    let timedOut = false;
    let redirected = false;
    const timeout = setTimeout(() => {
      timedOut = true;

      controller.abort();
    }, 15000);
    async function getCart() {
      try {
        const res = await fetch(`${urlHome}/cart-items/insert-into-cart`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: cartBody,
          credentials: "include",
          signal: controller.signal,
        });

        if (res.status === 401) {
          redirected = true;
          router.push("/login");
          return;
        }
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }

        const data = await res.json();

        setCartDetails({
          totalItemPrice: data.totalItemPrice ?? 0,
          productData: (data.productData ?? []).filter(Boolean),
        });
        console.log("data received:", data);
      } catch (err) {
        if ((err as Error).name === "AbortError" && !timedOut) return;
        console.error("failed to load checkout:", err);
        setLoadError(
          timedOut
            ? "The server is taking too long to respond."
            : "We couldn't load your checkout.",
        );
      } finally {
        if (!redirected && (!controller.signal.aborted || timedOut)) {
          setLoading(false);
        }
      }
    }

    getCart();

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [cartLoading, hasItems, cartBody, urlHome, retryToken, router]);

  const variableItems = cartDetails.productData.filter(
    (item) => item.in_stock === false,
  );

  const hasVariableProduct = variableItems.length > 0;

  const handleChange =
    (field: keyof ShippingDetails) => (e: React.ChangeEvent<FieldEl>) => {
      const value = e.target.value;
      setDetails((prev) => ({ ...prev, [field]: value }));
      if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
      if (submitError) setSubmitError(null);
    };

  const handleBlur =
    (field: keyof ShippingDetails) => (e: React.FocusEvent<FieldEl>) => {
      const msg = validateField(field, e.target.value);
      setErrors((prev) => ({ ...prev, [field]: msg }));
    };

  const handlePlaceOrder = async () => {
    if (isSubmitting) return;
    if (
      cartDetails.productData.length === 0 ||
      cartDetails.totalItemPrice <= 0
    ) {
      setSubmitError(
        "Your cart is empty or invalid. Please go back and add items.",
      );
      return;
    }

    const clean = sanitizeDetails(details);
    const fieldErrors = validateDetails(clean);
    setErrors(fieldErrors);

    const firstInvalid = Object.keys(fieldErrors)[0];
    if (firstInvalid) {
      setSubmitError("Please fix the highlighted fields.");
      const el = document.getElementById(`field-${firstInvalid}`);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      el?.focus({ preventScroll: true });
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const res = await fetch(`${urlHome}/checkout/checkout-validate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: clean.fullName,
          email: clean.email,
          phoneNo: clean.phone,
          addressLine1: clean.addressLine1,
          addressLine2: clean.addressLine2,
          city: clean.city,
          state: clean.state,
          postalCode: clean.postalCode,
          country: clean.country,
        }),
        credentials: "include",
      });

      if (res.status === 401) {
        router.push("/login");
        return;
      }

      const data = await res.json().catch(() => null);
      console.log("checkout validate:", data);

      if (!res.ok) {
        if (data?.errors && typeof data.errors === "object") {
          setErrors((prev) => ({ ...prev, ...data.errors }));
        }
        throw new Error(data?.message ?? `Request failed (${res.status})`);
      }

      router.push("/order");
    } catch (err) {
      console.error("failed to place order", err);
      setSubmitError(
        err instanceof TypeError
          ? "Network error. Check your connection and try again."
          : err instanceof Error
            ? err.message
            : "Something went wrong. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCompleteWithAgent = () => {
    const list = variableItems
      .map((item) => `- ${item.name} (Qty: ${item.quantity})`)
      .join("\n");

    openWhatsApp(
      `Hello, I would like to confirm the availability of the following product(s) before completing my order:\n${list}`,
    );
  };

  if (loading || cartLoading) {
    return (
      <main className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-6 text-center">
        <span className="h-8 w-8 animate-spin rounded-full border-2 border-border/20 border-t-primary" />
        <p className="text-sm text-foreground/45">Loading checkout…</p>
      </main>
    );
  }

  {
    /*if (!hasItems) {
    return (
      <main className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="text-sm text-foreground/70">Your cart is empty.</p>
        <Link
          href="/"
          className="text-sm font-semibold text-primary hover:underline"
        >
          Continue shopping
        </Link>
      </main>
    );
  }*/
  }
  if (loadError) {
    return (
      <main className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="text-sm text-foreground/70">{loadError}</p>
        <button
          type="button"
          onClick={() => {
            setLoadError(null);
            setLoading(true);
            setRetryToken((t) => t + 1);
          }}
          className="..."
        >
          Try again
        </button>
      </main>
    );
  }
  return (
    <div className="flex flex-1 flex-col">
      <CheckoutHeader />

      {hasVariableProduct ? (
        <VariableProductConfirmation onComplete={handleCompleteWithAgent} />
      ) : (
        <>
          {/* Mobile (<640px) */}
          <div className="flex-1 sm:hidden">
            {/** checkout header */}
            <div className="px-4 pt-4">
              <h2 className="text-lg font-semibold text-foreground">
                Checkout{" "}
                <span className="font-normal text-foreground/45">
                  ( {totalQuantity} {totalQuantity === 1 ? "item" : "items"} )
                </span>
              </h2>
            </div>

            <OrderSummaryList
              items={cartDetails?.productData}
              className="mt-4 px-4"
            />

            <div className="mt-6 px-4">
              <ShippingForm
                details={details}
                onChange={handleChange}
                onBlur={handleBlur}
                errors={errors}
              />
            </div>

            <ErrorBanner message={submitError} />

            <MobileTotalBar
              total={cartDetails.totalItemPrice}
              onPlaceOrder={handlePlaceOrder}
            />
          </div>

          {/* sm and up */}
          <div className="mx-auto hidden w-full max-w-2xl flex-1 px-6 sm:block lg:max-w-5xl lg:px-8 xl:max-w-6xl 2xl:max-w-7xl">
            <h2 className="mt-4 text-2xl font-semibold text-foreground">
              Checkout{" "}
              <span className="font-normal text-foreground/45">
                ( {totalQuantity} {totalQuantity === 1 ? "item" : "items"} )
              </span>
            </h2>

            <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_380px] xl:gap-12 mb-2">
              <div className="min-w-0 space-y-8">
                <section className="rounded-2xl border border-border/15 bg-card p-6 lg:p-8">
                  <h3 className="text-sm font-semibold text-foreground">
                    Shipping details
                  </h3>
                  <div className="mt-5">
                    <ShippingForm
                      details={details}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      errors={errors}
                    />
                  </div>
                </section>
              </div>

              <div className="lg:sticky lg:top-24 lg:self-start mb-2">
                <div className="rounded-2xl border border-border/15 bg-card p-6">
                  <h3 className="text-sm font-semibold text-foreground">
                    Order summary
                  </h3>
                  <OrderSummaryList
                    items={cartDetails.productData}
                    className="mt-4"
                    compact
                  />

                  <div className="mt-5 space-y-2 border-t border-border/15 pt-4 text-sm">
                    <div className="flex justify-between text-foreground/60">
                      <span>Subtotal</span>
                      <span>
                        ₦{cartDetails.totalItemPrice.toLocaleString()}
                      </span>
                    </div>
                    {/*<div className="flex justify-between text-foreground/60">
                  <span>Delivery</span>
                  <span></span>
                </div>*/}
                    <div className="flex justify-between pt-2 text-base font-semibold text-foreground">
                      <span>Total</span>
                      <span>
                        ₦{cartDetails.totalItemPrice.toLocaleString()}
                      </span>
                    </div>
                  </div>
                  <ErrorBanner message={submitError} />
                  <button
                    onClick={handlePlaceOrder}
                    disabled={isSubmitting}
                    className="mt-6 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-primary py-3.5 text-sm font-semibold text-secondary transition-transform active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isSubmitting ? (
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-secondary/30 border-t-secondary" />
                    ) : (
                      <IoLockClosedOutline className="h-4 w-4" />
                    )}
                    {isSubmitting ? "Placing order…" : "Place order"}
                  </button>
                  <p className="mt-3 text-center text-xs text-foreground/40">
                    You won&apos;t be charged until your order is confirmed.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
