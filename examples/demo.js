import {
  allocateProductToOrders,
  calculateProductionPlan,
  calculateRequiredInputs,
  createOrder,
  createProduct,
  createRecipe,
  generateShoppingList,
} from "../src/index.js";

const recipe = createRecipe({
  id: "rec-001",
  name: "Galletas pechuga de pollo base",
  baseOutputGrams: 250,
  ingredients: [
    { inputId: "ins-egg", name: "Huevo", unit: "pieza", quantity: 1 },
    { inputId: "ins-salt", name: "Sal", unit: "g", quantity: 3 },
    { inputId: "ins-chicken", name: "Pechuga", unit: "g", quantity: 180 },
  ],
});

const product100 = createProduct({
  id: "prod-100",
  recipeId: recipe.id,
  name: "Galletas pechuga de pollo 100g",
  presentationGrams: 100,
});

const requestedGrams = 200;
const production = calculateProductionPlan(requestedGrams, recipe.baseOutputGrams);
const requirements = calculateRequiredInputs(recipe, production.batches);

const inventory = new Map([
  ["ins-egg", 0],
  ["ins-salt", 100],
  ["ins-chicken", 100],
]);

const roundByPurchasePackage = (inputId, qty) => {
  const packageSizes = {
    "ins-egg": 12,
    "ins-salt": 1000,
    "ins-chicken": 1000,
  };
  const pack = packageSizes[inputId] ?? 1;
  return Math.ceil(qty / pack) * pack;
};

const shoppingList = generateShoppingList(requirements, inventory, roundByPurchasePackage);

const orders = [
  createOrder({
    id: "ped-01",
    customerId: "cli-1",
    deliveryDate: "2026-02-25",
    priority: "high",
    items: [{ productId: product100.id, quantity: 1 }],
  }),
  createOrder({
    id: "ped-02",
    customerId: "cli-2",
    deliveryDate: "2026-02-24",
    priority: "medium",
    items: [{ productId: product100.id, quantity: 1 }],
  }),
];

const allocation = allocateProductToOrders(orders, product100.id, 2);

console.log({ production, requirements, shoppingList, allocation });
