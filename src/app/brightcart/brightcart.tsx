"use client";

import { LeafIcon, ShoppingBagIcon, TagIcon, XIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/**
 * "Brightcart", a sample shop checkout. Planted bugs, each with evidence in the report: the advertised coupon is
 * refused (a 422 and a console error), and removing an item leaves the cart count in the header unchanged (a
 * console warning from the cart's sync).
 */

type Line = { sku: string; name: string; detail: string; price: number };

const START: Line[] = [
  {
    sku: "FERN-S",
    name: "Boston fern",
    detail: "Small · ceramic pot",
    price: 2400,
  },
  {
    sku: "MONS-M",
    name: "Monstera",
    detail: "Medium · nursery pot",
    price: 3900,
  },
  {
    sku: "SNAKE-S",
    name: "Snake plant",
    detail: "Small · terracotta",
    price: 1800,
  },
];

const money = (cents: number) =>
  (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });

export function Brightcart() {
  const [lines, setLines] = useState(START);
  // Planted: the badge keeps its own count and only ever hears about additions.
  const [badge] = useState(START.length);
  const [version, setVersion] = useState(1);
  const [code, setCode] = useState("");
  const [couponError, setCouponError] = useState<string | null>(null);
  const [applying, setApplying] = useState(false);

  function remove(sku: string) {
    setLines((ls) => ls.filter((l) => l.sku !== sku));
    const next = version + 1;
    setVersion(next);
    console.warn(
      `[cart] badge not updated: stale cart version (badge v1, cart v${next})`,
    );
  }

  async function applyCoupon(e: React.FormEvent) {
    e.preventDefault();
    const entered = code.trim().toUpperCase();
    if (!entered) return;
    setApplying(true);
    setCouponError(null);
    try {
      const res = await fetch("/brightcart/api/coupon", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: entered, cart: lines.map((l) => l.sku) }),
      });
      if (!res.ok) {
        console.error(
          `Coupon ${entered} rejected: HTTP ${res.status} from /brightcart/api/coupon`,
        );
        setCouponError("This coupon isn't valid.");
      }
    } finally {
      setApplying(false);
    }
  }

  const subtotal = lines.reduce((sum, l) => sum + l.price, 0);
  const shipping = lines.length ? 599 : 0;

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-sm">
      <div className="flex items-center justify-between border-b border-border px-5 py-3">
        <p className="flex items-center gap-2 font-semibold">
          <LeafIcon className="size-4 text-emerald-600" aria-hidden />
          Brightcart
        </p>
        <nav
          aria-label="Brightcart"
          className="flex items-center gap-4 text-sm text-muted-foreground"
        >
          <span className="hidden sm:inline">Shop</span>
          <span className="hidden sm:inline">Care guides</span>
          <span
            className="relative inline-flex items-center gap-1 font-medium text-foreground"
            aria-label={`Cart, ${badge} items`}
          >
            <ShoppingBagIcon className="size-4" aria-hidden />
            Cart
            <span
              data-testid="cart-count"
              className="grid min-w-5 place-items-center rounded-full bg-emerald-600 px-1.5 text-xs text-white"
            >
              {badge}
            </span>
          </span>
        </nav>
      </div>

      <p className="flex items-center gap-2 border-b border-border bg-emerald-50 px-5 py-2 text-sm text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
        <TagIcon className="size-3.5" aria-hidden />
        New here? Use <strong className="font-mono">WELCOME10</strong> for 10%
        off your first order.
      </p>

      <div className="grid gap-6 p-5 lg:grid-cols-[1.4fr_1fr]">
        <section aria-labelledby="bc-cart">
          <h2 id="bc-cart" className="mb-3 font-medium">
            Your cart
          </h2>
          {lines.length === 0 ? (
            <p className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
              Your cart is empty.
            </p>
          ) : (
            <ul className="divide-y divide-border rounded-lg border border-border">
              {lines.map((line) => (
                <li key={line.sku} className="flex items-center gap-3 p-3">
                  <span
                    aria-hidden
                    className="grid size-12 shrink-0 place-items-center rounded-md bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
                  >
                    <LeafIcon className="size-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{line.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {line.detail}
                    </p>
                  </div>
                  <p className="tabular-nums">{money(line.price)}</p>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Remove ${line.name}`}
                    onClick={() => remove(line.sku)}
                  >
                    <XIcon />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section
          aria-labelledby="bc-summary"
          className="space-y-4 rounded-lg border border-border p-4"
        >
          <h2 id="bc-summary" className="font-medium">
            Order summary
          </h2>
          <form onSubmit={applyCoupon} className="space-y-1.5">
            <Label htmlFor="bc-coupon">Coupon code</Label>
            <div className="flex gap-2">
              <Input
                id="bc-coupon"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="WELCOME10"
                autoComplete="off"
                data-showbug-unmask
              />
              <Button type="submit" variant="outline" disabled={applying}>
                {applying ? "Applying…" : "Apply"}
              </Button>
            </div>
            {couponError && (
              <p role="alert" className="text-sm text-destructive">
                {couponError}
              </p>
            )}
          </form>
          <dl className="space-y-1.5 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Subtotal</dt>
              <dd className="tabular-nums">{money(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Shipping</dt>
              <dd className="tabular-nums">{money(shipping)}</dd>
            </div>
            <div className="flex justify-between border-t border-border pt-2 font-semibold">
              <dt>Total</dt>
              <dd className="tabular-nums">{money(subtotal + shipping)}</dd>
            </div>
          </dl>
          <Button className="w-full" disabled={!lines.length}>
            Checkout
          </Button>
          <p className="text-xs text-muted-foreground">
            A sample shop: nothing is sold or charged.
          </p>
        </section>
      </div>
    </div>
  );
}
