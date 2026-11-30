import type { RunInput, FunctionRunResult } from "../generated/api";

const NO_CHANGES: FunctionRunResult = { operations: [] };
const CARRIER_RATE_TITLE = "Freight - to be confirmed";

export function run(input: RunInput): FunctionRunResult {
  const isB2B = input.cart.buyerIdentity?.customer?.isB2B?.value === "true";

  const operations: FunctionRunResult["operations"] = input.cart.deliveryGroups.flatMap((group) => {
    const hasCarrierRate = group.deliveryOptions.some((o) => o.title === CARRIER_RATE_TITLE);

    return group.deliveryOptions.flatMap((option) => {
      const isCarrierRate = option.title === CARRIER_RATE_TITLE;

      if (isB2B) {
        if (hasCarrierRate && !isCarrierRate) {
          // Carrier service is up — hide all standard rates, carrier $0 rate shows cleanly
          return [{ hide: { deliveryOptionHandle: option.handle } }];
        }
        if (!hasCarrierRate && !isCarrierRate) {
          // Carrier service is down — fall back to rename so B2B still sees correct label
          return [{ rename: { deliveryOptionHandle: option.handle, title: CARRIER_RATE_TITLE } }];
        }
      } else {
        if (isCarrierRate) {
          // Hide the carrier rate from non-B2B customers
          return [{ hide: { deliveryOptionHandle: option.handle } }];
        }
      }

      return [];
    });
  });

  if (operations.length === 0) return NO_CHANGES;
  return { operations };
}
