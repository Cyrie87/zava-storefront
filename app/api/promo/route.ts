import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { cartItemSchema, totalize } from "@/lib/cart";

/**
 * Request body schema for POST /api/promo.
 *
 * All fields are validated at the boundary; the handler rejects malformed
 * input with 400 before any business logic runs.
 */
const PromoRequestSchema = z.object({
  cart: z.array(cartItemSchema).min(1),
  promoCode: z.string().min(1).max(50),
  region: z.string().min(2).max(10),
});

/**
 * POST /api/promo
 *
 * Applies a promo code to a cart and returns the resulting totals.
 *
 * @param req - Incoming Next.js request containing JSON body.
 * @returns 200 with `{ valid, subtotalCents, discountCents, taxCents, totalCents }`.
 *   `valid` is `true` when the promo code produced a non-zero discount.
 *   Returns 400 for malformed input.
 *
 * @example
 * ```ts
 * const res = await fetch("/api/promo", {
 *   method: "POST",
 *   headers: { "Content-Type": "application/json" },
 *   body: JSON.stringify({
 *     cart: [{ productId: "p1", quantity: 2, unitPriceCents: 1000 }],
 *     promoCode: "WELCOME10",
 *     region: "GB",
 *   }),
 * });
 * // { valid: true, subtotalCents: 2000, discountCents: 200, taxCents: 360, totalCents: 1960 ... }
 * ```
 */
export async function POST(req: NextRequest): Promise<NextResponse> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const parsed = PromoRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid_request", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const { cart, promoCode, region } = parsed.data;
  const totals = totalize(cart, promoCode, region);
  const valid = totals.discountCents > 0;

  return NextResponse.json({ valid, ...totals });
}
