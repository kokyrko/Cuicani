import test from "node:test";
import assert from "node:assert/strict";

import {
  allocateProductToOrders,
  calculateProductionPlan,
  calculateRequiredInputs,
  createOrder,
  createRecipe,
  generateShoppingList,
} from "../src/index.js";

test("calculateProductionPlan enforces recipe multiples", () => {
  const result = calculateProductionPlan(200, 250);

  assert.equal(result.batches, 1);
  assert.equal(result.producedGrams, 250);
  assert.equal(result.remainderToStock, 50);
});

test("calculateRequiredInputs scales ingredients by batches", () => {
  const recipe = createRecipe({
    id: "r1",
    name: "Receta",
    baseOutputGrams: 250,
    ingredients: [{ inputId: "i1", name: "Sal", unit: "g", quantity: 3 }],
  });

  const requirements = calculateRequiredInputs(recipe, 3);
  assert.equal(requirements[0].quantityRequired, 9);
});

test("generateShoppingList returns only missing inputs", () => {
  const requirements = [
    { inputId: "i1", name: "Huevo", unit: "pieza", quantityRequired: 12 },
    { inputId: "i2", name: "Sal", unit: "g", quantityRequired: 20 },
  ];

  const availability = new Map([
    ["i1", 3],
    ["i2", 30],
  ]);

  const shoppingList = generateShoppingList(requirements, availability);

  assert.equal(shoppingList.length, 1);
  assert.equal(shoppingList[0].inputId, "i1");
  assert.equal(shoppingList[0].quantityToBuy, 9);
});

test("allocateProductToOrders prioritizes urgency", () => {
  const orders = [
    createOrder({
      id: "ped-1",
      customerId: "c1",
      deliveryDate: "2026-01-20",
      priority: "medium",
      items: [{ productId: "p1", quantity: 2 }],
    }),
    createOrder({
      id: "ped-2",
      customerId: "c2",
      deliveryDate: "2026-01-25",
      priority: "high",
      items: [{ productId: "p1", quantity: 2 }],
    }),
  ];

  const allocation = allocateProductToOrders(orders, "p1", 2);

  assert.equal(allocation.allocations[0].orderId, "ped-2");
  assert.equal(allocation.allocations[0].assignedUnits, 2);
  assert.equal(allocation.allocations[1], undefined);
  assert.equal(allocation.remainingUnitsToStock, 0);
});
