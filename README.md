# Cuicani ERP móvil (iOS/Android)

Este repositorio ya incluye una **base de código inicial** para arrancar el ERP móvil de Cuicani con reglas de negocio reutilizables.

## Objetivo de esta primera etapa de código

Construir el **núcleo de dominio** que represente el proceso principal de la empresa:

1. Recetas y formulación técnica.
2. Planeación de producción por múltiplos.
3. Cálculo de insumos faltantes y lista de compras.
4. Asignación de producción a pedidos por prioridad/fecha.
5. KPIs operativos para dirección y analítica.

## Estructura del proyecto

- `src/domain/entities.js`
  - Entidades base (`Recipe`, `Product`, `Order`) con validaciones.
- `src/services/planning.js`
  - Lógica de producción, insumos, compras y asignación a pedidos.
- `src/services/kpi.js`
  - KPIs operativos de entregas y margen.
- `src/index.js`
  - API pública del núcleo.
- `test/planning.test.js`
  - Pruebas unitarias del flujo principal.
- `examples/demo.js`
  - Escenario de ejemplo de punta a punta.

## Flujos soportados en código

### 1) Producción por múltiplos de receta
La función `calculateProductionPlan` asegura que producción sólo trabaje con múltiplos permitidos por la receta.

Ejemplo: si se piden 200 g y la receta produce 250 g por lote, se produce 250 g y sobran 50 g para stock.

### 2) Insumos requeridos por lotes
`calculateRequiredInputs` multiplica los insumos base de la receta por el número de lotes planeados.

### 3) Lista de compras inteligente
`generateShoppingList` compara requerimientos vs inventario y retorna sólo faltantes.

También acepta política de redondeo para compra real (por ejemplo, huevo en docenas o sal por kilo).

### 4) Asignación de producto a pedidos
`allocateProductToOrders` distribuye unidades disponibles a pedidos según:

1. Prioridad (`high`, `medium`, `low`)
2. Fecha de entrega (más próxima primero)

Esto permite operar por urgencia logística y compromiso comercial.

### 5) KPIs iniciales
`computeOperationalKpis` entrega indicadores base:

- puntualidad de entregas,
- retraso promedio,
- ingreso total,
- costo total,
- margen bruto.

## Cómo ejecutar

Requisito: Node.js 20+

```bash
npm test
npm run demo
```

## Siguiente paso recomendado (MVP técnico)

1. Crear API REST (o GraphQL) sobre este núcleo.
2. Persistir entidades en base de datos relacional.
3. Implementar autenticación + roles por área.
4. Conectar app móvil (React Native/Flutter) por módulos:
   - Técnica
   - Producción
   - Compras
   - Ventas
   - Entregas
   - Dirección/Analítica
5. Agregar trazabilidad completa por evento (auditoría).
