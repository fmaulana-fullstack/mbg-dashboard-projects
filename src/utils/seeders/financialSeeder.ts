/**
 * Financial Data Seeder
 *
 * File ini berisi data dummy/sampel untuk Financial Metrics
 * yang dapat digunakan sebagai seeder sementara sebelum
 * data aktual tersedia dari backend.
 */

export interface FinancialMetricsSeed {
  totalRevenue: number;
  totalExpenses: number;
  netProfit: number;
  profitMargin: number;
  cashFlow: number;
  inventoryValue: number;
  salesCount: number;
  purchaseCount: number;
  arCount: number;
  apCount: number;
  daysSalesOutstanding: number;
  currentRatio: number;
  quickRatio: number;
  debtToEquityRatio: number;
  returnOnAssets: number;
  returnOnEquity: number;
  inventoryTurnover: number;
  daysPayableOutstanding: number;
}

export interface MonthlySalesPurchaseSeed {
  month: string;
  sales: number;
  purchase: number;
  orders: number;
  pr: number;
  growth: number;
}

export const generateFinancialMetrics = (): FinancialMetricsSeed => {
  const totalRevenue = Math.floor(Math.random() * 500000000) + 300000000; // 300M-800M
  const totalExpenses = Math.floor(Math.random() * 300000000) + 200000000; // 200M-500M
  const netProfit = totalRevenue - totalExpenses;
  const profitMargin = (netProfit / totalRevenue) * 100;
  const inventoryValue = Math.floor(Math.random() * 150000000) + 70000000; // 70M-220M
  const currentAssets =
    inventoryValue + Math.floor(Math.random() * 100000000) + 50000000; // Cash + inventory + receivables
  const currentLiabilities = Math.floor(Math.random() * 80000000) + 40000000;
  const totalAssets =
    currentAssets + Math.floor(Math.random() * 300000000) + 200000000; // Fixed assets
  const totalEquity =
    totalAssets -
    currentLiabilities -
    Math.floor(Math.random() * 100000000) -
    50000000; // Long-term liabilities
  const totalLiabilities = totalAssets - totalEquity;

  return {
    totalRevenue,
    totalExpenses,
    netProfit,
    profitMargin,
    cashFlow: netProfit + Math.floor(Math.random() * 50000000) - 25000000, // +/- 25M from net profit
    inventoryValue,
    salesCount: Math.floor(Math.random() * 200) + 100, // 100-300
    purchaseCount: Math.floor(Math.random() * 150) + 80, // 80-230
    arCount: Math.floor(Math.random() * 40) + 20, // 20-60
    apCount: Math.floor(Math.random() * 30) + 15, // 15-45
    daysSalesOutstanding: Math.floor(Math.random() * 20) + 10, // 10-30 days
    currentRatio: parseFloat((currentAssets / currentLiabilities).toFixed(2)),
    quickRatio: parseFloat(
      ((currentAssets - inventoryValue) / currentLiabilities).toFixed(2)
    ),
    debtToEquityRatio: parseFloat((totalLiabilities / totalEquity).toFixed(2)),
    returnOnAssets: parseFloat(((netProfit / totalAssets) * 100).toFixed(2)),
    returnOnEquity: parseFloat(((netProfit / totalEquity) * 100).toFixed(2)),
    inventoryTurnover: parseFloat((totalRevenue / inventoryValue).toFixed(2)),
    daysPayableOutstanding: Math.floor(Math.random() * 15) + 15, // 15-30 days
  };
};

export const generateMonthlySalesData = (): MonthlySalesPurchaseSeed[] => {
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const result: MonthlySalesPurchaseSeed[] = [];

  // Generate base pattern for sales with slight upward trend
  let baseSales = 30000000; // Start at 30M
  let previousSales = baseSales;

  for (let i = 0; i < months.length; i++) {
    // Add some randomness and slight upward trend
    const sales = Math.max(
      10000000,
      baseSales + Math.random() * 15000000 - 5000000
    );
    // Purchase usually slightly less than sales
    const purchase = Math.max(8000000, sales * (0.6 + Math.random() * 0.2));

    // Calculate growth rate compared to previous month
    const growth =
      i === 0 ? 0 : ((sales - previousSales) / previousSales) * 100;

    result.push({
      month: months[i],
      sales,
      purchase,
      orders: Math.floor(sales / 2000000) + Math.floor(Math.random() * 10), // Rough estimate of orders
      pr: Math.floor(purchase / 3000000) + Math.floor(Math.random() * 8), // Rough estimate of PRs
      growth: parseFloat(growth.toFixed(2)),
    });

    // Update values for next iteration
    previousSales = sales;
    baseSales = sales * (1 + Math.random() * 0.1); // Up to 10% growth
  }

  return result;
};
