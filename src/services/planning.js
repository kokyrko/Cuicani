const priorityScore = {
  high: 3,
  medium: 2,
  low: 1,
};

/**
 * Calculates production using allowed recipe multiples.
 * @param {number} requestedGrams
 * @param {number} batchSizeGrams
 */
export function calculateProductionPlan(requestedGrams, batchSizeGrams) {
  if (requestedGrams <= 0 || batchSizeGrams <= 0) {
    throw new Error("requestedGrams and batchSizeGrams must be greater than zero");
  }

  const batches = Math.ceil(requestedGrams / batchSizeGrams);
  const producedGrams = batches * batchSizeGrams;
  const remainderToStock = producedGrams - requestedGrams;

  return Object.freeze({
    requestedGrams,
    batchSizeGrams,
    batches,
    producedGrams,
    remainderToStock,
  });
}

/**
 * Computes ingredient requirements for N batches.
 * @param {Readonly<{ingredients: Array<{inputId: string, quantity: number, unit: string, name: string}>}>} recipe
 * @param {number} batches
 */
export function calculateRequiredInputs(recipe, batches) {
  if (batches <= 0) {
    throw new Error("batches must be greater than zero");
  }

  return recipe.ingredients.map((ingredient) => ({
    inputId: ingredient.inputId,
    name: ingredient.name,
    unit: ingredient.unit,
    quantityRequired: ingredient.quantity * batches,
  }));
}

/**
 * Determines shopping list by comparing requirements vs available inventory.
 * @param {Array<{inputId: string, name: string, unit: string, quantityRequired: number}>} requirements
 * @param {Map<string, number>} availableByInputId
 * @param {(inputId: string, missingQty: number) => number} [roundingPolicy]
 */
export function generateShoppingList(requirements, availableByInputId, roundingPolicy) {
  return requirements
    .map((requirement) => {
      const available = availableByInputId.get(requirement.inputId) ?? 0;
      const missingRaw = Math.max(0, requirement.quantityRequired - available);

      const missingRounded = roundingPolicy
        ? roundingPolicy(requirement.inputId, missingRaw)
        : missingRaw;

      return {
        inputId: requirement.inputId,
        name: requirement.name,
        unit: requirement.unit,
        quantityRequired: requirement.quantityRequired,
        quantityAvailable: available,
        quantityToBuy: missingRounded,
      };
    })
    .filter((entry) => entry.quantityToBuy > 0);
}

/**
 * Assigns produced presentations to orders by priority then delivery date.
 * @param {Array<{id: string, priority: 'high' | 'medium' | 'low', deliveryDate: string, items: Array<{productId: string, quantity: number}>}>} orders
 * @param {string} productId
 * @param {number} availableUnits
 */
export function allocateProductToOrders(orders, productId, availableUnits) {
  if (availableUnits < 0) {
    throw new Error("availableUnits must be >= 0");
  }

  const sortedOrders = [...orders].sort((a, b) => {
    const priorityDiff = priorityScore[b.priority] - priorityScore[a.priority];
    if (priorityDiff !== 0) return priorityDiff;

    return new Date(a.deliveryDate) - new Date(b.deliveryDate);
  });

  let remaining = availableUnits;
  const allocations = [];

  for (const order of sortedOrders) {
    const item = order.items.find((candidate) => candidate.productId === productId);
    if (!item || remaining === 0) continue;

    const assigned = Math.min(item.quantity, remaining);
    remaining -= assigned;

    allocations.push({
      orderId: order.id,
      productId,
      requestedUnits: item.quantity,
      assignedUnits: assigned,
      unfulfilledUnits: item.quantity - assigned,
    });
  }

  return {
    productId,
    allocatedUnits: availableUnits - remaining,
    remainingUnitsToStock: remaining,
    allocations,
  };
}
