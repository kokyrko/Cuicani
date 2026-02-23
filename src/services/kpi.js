/**
 * Computes a subset of operational KPIs for decision making.
 * @param {Array<{status: 'on_time' | 'late', delayHours?: number}>} deliveries
 * @param {Array<{cost: number, revenue: number}>} sales
 */
export function computeOperationalKpis(deliveries, sales) {
  const totalDeliveries = deliveries.length;
  const onTime = deliveries.filter((entry) => entry.status === "on_time").length;
  const lateEntries = deliveries.filter((entry) => entry.status === "late");

  const onTimeRate = totalDeliveries === 0 ? 1 : onTime / totalDeliveries;
  const avgDelayHours =
    lateEntries.length === 0
      ? 0
      : lateEntries.reduce((sum, entry) => sum + (entry.delayHours ?? 0), 0) / lateEntries.length;

  const totals = sales.reduce(
    (acc, sale) => {
      acc.revenue += sale.revenue;
      acc.cost += sale.cost;
      return acc;
    },
    { revenue: 0, cost: 0 },
  );

  const grossMargin = totals.revenue === 0 ? 0 : (totals.revenue - totals.cost) / totals.revenue;

  return {
    deliveries: {
      total: totalDeliveries,
      onTime,
      late: lateEntries.length,
      onTimeRate,
      avgDelayHours,
    },
    finance: {
      totalRevenue: totals.revenue,
      totalCost: totals.cost,
      grossMargin,
    },
  };
}
