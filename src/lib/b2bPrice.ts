/**
 * Dealer (VOC) price helper.
 *
 * Catalog stores ONE product-level `priceLevelsCzk` (A–D) even though retail
 * (variant.price / MOC) differs by capacity/size. Dealer prices are a fixed
 * percentage of MOC (supplier formula; e.g. A = MOC × ~0.6357), and the stored
 * level corresponds to ONE variant's MOC (the "anchor"). So to make VOC track
 * the selected variant like MOC does, scale the stored level by
 * (selectedMoc / anchorMoc).
 */

/** Supplier category-A coefficient (A ≈ MOC × this). Only used to identify which
 *  variant the stored levels were derived from — the displayed value uses the
 *  product's own ratio, so this stays correct even if the coefficient drifts. */
const DEALER_A_RATIO = 0.6357;

type Level = 'A' | 'B' | 'C' | 'D';

interface PricingVariant {
  price?: number | null;
  b2bPrice?: number | null;
  /** MOC přepsána ručně v adminu (Sklad); původní ceníková MOC je v priceCenik. */
  priceManual?: boolean | null;
  priceCenik?: number | null;
}

/**
 * Ceníková (ZEG) MOC varianty — základ pro odvození VOC. Ruční přepis MOC v adminu
 * mění jen `price` (co vidí zákazník), dealerská cena se dál škáluje z původní
 * ceníkové MOC, aby akční MOC nesnižovala VOC.
 */
export function cenikMoc(variant: PricingVariant | undefined | null): number {
  if (!variant) return 0;
  if (variant.priceManual === true) return Number(variant.priceCenik) || 0;
  return Number(variant.price) || 0;
}

interface PricingProduct {
  priceLevelsCzk?: Partial<Record<Level, number | null>>;
  minPrice?: number;
  maxPrice?: number;
  manualB2BPrice?: number | null;
  b2bPrice?: number | null;
  variants?: PricingVariant[];
}

/**
 * True for products priced by the online ceník 2027: publish zapisuje objemové
 * kategorie A–C (A = bez předobjednávky, B = předobjednávka do 500 tis.,
 * C = nad 500 tis.), NE dealerské hladiny. Legacy produkty nesou staré hladiny
 * A–D (poznají se podle přítomného D).
 */
function isCenik2027Levels(product: PricingProduct): boolean {
  const pl = product.priceLevelsCzk ?? {};
  return (Number(pl.A) || 0) > 0 && !((Number(pl.D) || 0) > 0);
}

/**
 * Hladina, kterou má UŽIVATEL na daném produktu dostat. Na produktech z ceníku
 * 2027 nakupuje každý dealer za kategorii A — B/C jsou předobjednávkové objemové
 * slevy a nesmí se zaměnit s uloženou dealerskou hladinou uživatele (všichni
 * partneři mají historicky level C, což by jim dalo cenu pod nákupkou).
 * Legacy produkty (A–D) hladinu uživatele respektují dál.
 */
export function effectiveDealerLevel(
  product: PricingProduct,
  userLevel: Level | undefined,
): Level | undefined {
  if (!userLevel) return undefined;
  return isCenik2027Levels(product) ? 'A' : userLevel;
}

/** The MOC the stored dealer levels were derived from (the anchor variant). */
function anchorMoc(product: PricingProduct): number {
  const prices = (product.variants ?? [])
    .map((v) => cenikMoc(v))
    .filter((p) => p > 0);
  const anchorA = Number(product.priceLevelsCzk?.A) || 0;
  if (anchorA > 0 && prices.length) {
    const est = anchorA / DEALER_A_RATIO;
    return prices.reduce((best, p) => (Math.abs(p - est) < Math.abs(best - est) ? p : best), prices[0]);
  }
  return Number(product.maxPrice) || (prices.length ? Math.max(...prices) : 0);
}

/**
 * Dealer price for a given price level, scaled to `currentMoc` (the retail price
 * of the currently selected variant). Returns null if no level is available.
 */
export function dealerPriceForMoc(
  product: PricingProduct,
  level: Level | undefined,
  currentMoc: number | undefined | null,
): number | null {
  if (!level) return null;
  // Season 2027 ceník has only kategorie A–C (order-volume based) while
  // dealers may still hold legacy level D — fall back to kategorie A (the
  // base "bez předobjednávky" price) when the user's level is absent.
  const base = Number(product.priceLevelsCzk?.[level]) || Number(product.priceLevelsCzk?.A) || 0;
  if (base <= 0) return null;
  const moc = Number(currentMoc);
  if (!(moc > 0)) return base;
  const anchor = anchorMoc(product);
  if (!(anchor > 0)) return base;
  return Math.round((base * moc) / anchor);
}

/**
 * Dealer price for ONE concrete variant. A manual (akční) price belongs only
 * to the variant it was set on — never to its siblings (a 600 Wh sale price
 * must not show on the 800 Wh bike). Product-level manualB2BPrice is just a
 * mirror (max of variant prices) kept for legacy documents; it applies only
 * when no variant in the product carries its own b2bPrice.
 */
export function variantDealerPrice(
  product: PricingProduct,
  variant: PricingVariant | undefined | null,
  level: Level | undefined,
): number | null {
  const own = Number(variant?.b2bPrice) || 0;
  if (own > 0) return own;
  const anyVariantManual = (product.variants ?? []).some((v) => (Number(v.b2bPrice) || 0) > 0);
  const rootManual = Number(product.manualB2BPrice) || Number(product.b2bPrice) || 0;
  if (!anyVariantManual && rootManual > 0) return rootManual;
  return dealerPriceForMoc(product, effectiveDealerLevel(product, level), cenikMoc(variant) || null);
}
