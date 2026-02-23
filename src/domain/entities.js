/**
 * Creates an immutable recipe model.
 * @param {object} input
 * @param {string} input.id
 * @param {string} input.name
 * @param {number} input.baseOutputGrams output yielded by one batch
 * @param {Array<{inputId: string, name: string, unit: string, quantity: number}>} input.ingredients
 * @returns {Readonly<object>}
 */
export function createRecipe(input) {
  validateRequired(input, ["id", "name", "baseOutputGrams", "ingredients"]);

  if (input.baseOutputGrams <= 0) {
    throw new Error("baseOutputGrams must be greater than zero");
  }

  if (!Array.isArray(input.ingredients) || input.ingredients.length === 0) {
    throw new Error("Recipe must include at least one ingredient");
  }

  const normalizedIngredients = input.ingredients.map((ingredient) => {
    validateRequired(ingredient, ["inputId", "name", "unit", "quantity"]);

    if (ingredient.quantity <= 0) {
      throw new Error(`Ingredient quantity must be greater than zero: ${ingredient.name}`);
    }

    return Object.freeze({ ...ingredient });
  });

  return Object.freeze({
    id: input.id,
    name: input.name,
    baseOutputGrams: input.baseOutputGrams,
    ingredients: normalizedIngredients,
  });
}

/**
 * Product presentation linked to a recipe.
 * @param {object} input
 * @param {string} input.id
 * @param {string} input.recipeId
 * @param {string} input.name
 * @param {number} input.presentationGrams
 * @returns {Readonly<object>}
 */
export function createProduct(input) {
  validateRequired(input, ["id", "recipeId", "name", "presentationGrams"]);

  if (input.presentationGrams <= 0) {
    throw new Error("presentationGrams must be greater than zero");
  }

  return Object.freeze({ ...input });
}

/**
 * Sales order
 * @param {object} input
 * @param {string} input.id
 * @param {string} input.customerId
 * @param {string} input.deliveryDate ISO date
 * @param {"high" | "medium" | "low"} [input.priority]
 * @param {Array<{productId: string, quantity: number}>} input.items
 */
export function createOrder(input) {
  validateRequired(input, ["id", "customerId", "deliveryDate", "items"]);

  if (!Array.isArray(input.items) || input.items.length === 0) {
    throw new Error("Order must include at least one item");
  }

  const items = input.items.map((item) => {
    validateRequired(item, ["productId", "quantity"]);
    if (item.quantity <= 0) {
      throw new Error(`Order item quantity must be greater than zero: ${item.productId}`);
    }

    return Object.freeze({ ...item });
  });

  return Object.freeze({
    ...input,
    priority: input.priority ?? "medium",
    items,
  });
}

function validateRequired(entity, fields) {
  for (const field of fields) {
    if (entity[field] === undefined || entity[field] === null || entity[field] === "") {
      throw new Error(`Missing required field: ${field}`);
    }
  }
}
