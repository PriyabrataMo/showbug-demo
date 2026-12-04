/** Brightcart's planted failing request: every coupon, even the advertised one, is refused with a 422. */
export function POST() {
  return Response.json(
    { error: "coupon_invalid", message: "This coupon has expired." },
    { status: 422 },
  );
}
