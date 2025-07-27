import { api } from "./apiClient";

export interface FinancialSummary {
  totalRevenue: number;
  totalExpenses: number;
  netProfit: number;
  profitMargin: number;
  totalAssets: number;
  totalLiabilities: number;
  netWorth: number;
  cashFlow: number;
  accountsReceivable: number;
  accountsPayable: number;
  inventoryValue: number;
  monthlyGrowth: number;
}

export interface RevenueBreakdown {
  salesRevenue: number;
  serviceRevenue: number;
  otherRevenue: number;
  totalRevenue: number;
}

export interface ExpenseBreakdown {
  costOfGoodsSold: number;
  operatingExpenses: number;
  administrativeExpenses: number;
  otherExpenses: number;
  totalExpenses: number;
}

export interface CashFlowAnalysis {
  operatingCashFlow: number;
  investingCashFlow: number;
  financingCashFlow: number;
  netCashFlow: number;
  beginningCashBalance: number;
  endingCashBalance: number;
}

export interface FinancialMetrics {
  currentRatio: number;
  quickRatio: number;
  debtToEquityRatio: number;
  returnOnAssets: number;
  returnOnEquity: number;
  inventoryTurnover: number;
  daysSalesOutstanding: number;
  daysPayableOutstanding: number;
}

export interface MonthlyFinancialData {
  month: string;
  revenue: number;
  expenses: number;
  profit: number;
  profitMargin: number;
}

export interface EntityFinancialData {
  entityId: string;
  entityName: string;
  entityType: string;
  revenue: number;
  expenses: number;
  profit: number;
  profitMargin: number;
  contribution: number; // percentage of total
}

export interface FinancialReport {
  summary: FinancialSummary;
  revenueBreakdown: RevenueBreakdown;
  expenseBreakdown: ExpenseBreakdown;
  cashFlowAnalysis: CashFlowAnalysis;
  metrics: FinancialMetrics;
  monthlyData: MonthlyFinancialData[];
  entityData: EntityFinancialData[];
  period: {
    startDate: string;
    endDate: string;
    type: "monthly" | "quarterly" | "yearly";
  };
  generatedAt: string;
}

// Default fallback data
const createDefaultFinancialSummary = (): FinancialSummary => ({
  totalRevenue: 0,
  totalExpenses: 0,
  netProfit: 0,
  profitMargin: 0,
  totalAssets: 0,
  totalLiabilities: 0,
  netWorth: 0,
  cashFlow: 0,
  accountsReceivable: 0,
  accountsPayable: 0,
  inventoryValue: 0,
  monthlyGrowth: 0,
});

const createDefaultRevenueBreakdown = (): RevenueBreakdown => ({
  salesRevenue: 0,
  serviceRevenue: 0,
  otherRevenue: 0,
  totalRevenue: 0,
});

const createDefaultExpenseBreakdown = (): ExpenseBreakdown => ({
  costOfGoodsSold: 0,
  operatingExpenses: 0,
  administrativeExpenses: 0,
  otherExpenses: 0,
  totalExpenses: 0,
});

const createDefaultCashFlowAnalysis = (): CashFlowAnalysis => ({
  operatingCashFlow: 0,
  investingCashFlow: 0,
  financingCashFlow: 0,
  netCashFlow: 0,
  beginningCashBalance: 0,
  endingCashBalance: 0,
});

const createDefaultFinancialMetrics = (): FinancialMetrics => ({
  currentRatio: 0,
  quickRatio: 0,
  debtToEquityRatio: 0,
  returnOnAssets: 0,
  returnOnEquity: 0,
  inventoryTurnover: 0,
  daysSalesOutstanding: 0,
  daysPayableOutstanding: 0,
});

class FinancialReportService {
  // Get comprehensive financial report
  async getFinancialReport(
    period: "monthly" | "quarterly" | "yearly" = "monthly"
  ): Promise<FinancialReport> {
    try {
      const response = await api.get<FinancialReport>(
        `/financial-reports?period=${period}`
      );

      if (response && response.summary) {
        return response;
      } else {
        throw new Error("Failed to fetch financial report - invalid response");
      }
    } catch (error) {
      console.error("Error fetching financial report:", error);
      // Return default data instead of throwing
      return {
        summary: createDefaultFinancialSummary(),
        revenueBreakdown: createDefaultRevenueBreakdown(),
        expenseBreakdown: createDefaultExpenseBreakdown(),
        cashFlowAnalysis: createDefaultCashFlowAnalysis(),
        metrics: createDefaultFinancialMetrics(),
        monthlyData: [],
        entityData: [],
        period: {
          startDate: new Date().toISOString(),
          endDate: new Date().toISOString(),
          type: period,
        },
        generatedAt: new Date().toISOString(),
      };
    }
  }

  // Get financial summary only
  async getFinancialSummary(): Promise<FinancialSummary> {
    try {
      const response = await api.get<FinancialSummary>(
        "/financial-reports/summary"
      );

      if (response && typeof response.totalRevenue === "number") {
        return response;
      } else {
        throw new Error("Failed to fetch financial summary - invalid response");
      }
    } catch (error) {
      console.error("Error fetching financial summary:", error);
      return createDefaultFinancialSummary();
    }
  }

  // Get revenue breakdown
  async getRevenueBreakdown(): Promise<RevenueBreakdown> {
    try {
      const response = await api.get<RevenueBreakdown>(
        "/financial-reports/revenue"
      );

      if (response && typeof response.totalRevenue === "number") {
        return response;
      } else {
        throw new Error("Failed to fetch revenue breakdown - invalid response");
      }
    } catch (error) {
      console.error("Error fetching revenue breakdown:", error);
      return createDefaultRevenueBreakdown();
    }
  }

  // Get expense breakdown
  async getExpenseBreakdown(): Promise<ExpenseBreakdown> {
    try {
      const response = await api.get<ExpenseBreakdown>(
        "/financial-reports/expenses"
      );

      if (response && typeof response.totalExpenses === "number") {
        return response;
      } else {
        throw new Error("Failed to fetch expense breakdown - invalid response");
      }
    } catch (error) {
      console.error("Error fetching expense breakdown:", error);
      return createDefaultExpenseBreakdown();
    }
  }

  // Get cash flow analysis
  async getCashFlowAnalysis(): Promise<CashFlowAnalysis> {
    try {
      const response = await api.get<CashFlowAnalysis>(
        "/financial-reports/cashflow"
      );

      if (response && typeof response.netCashFlow === "number") {
        return response;
      } else {
        throw new Error(
          "Failed to fetch cash flow analysis - invalid response"
        );
      }
    } catch (error) {
      console.error("Error fetching cash flow analysis:", error);
      return createDefaultCashFlowAnalysis();
    }
  }

  // Get financial metrics
  async getFinancialMetrics(): Promise<FinancialMetrics> {
    try {
      const response = await api.get<FinancialMetrics>(
        "/financial-reports/metrics"
      );

      if (response && typeof response.currentRatio === "number") {
        return response;
      } else {
        throw new Error("Failed to fetch financial metrics - invalid response");
      }
    } catch (error) {
      console.error("Error fetching financial metrics:", error);
      return createDefaultFinancialMetrics();
    }
  }

  // Get monthly financial data
  async getMonthlyFinancialData(
    months: number = 12
  ): Promise<MonthlyFinancialData[]> {
    try {
      const response = await api.get<MonthlyFinancialData[]>(
        `/financial-reports/monthly?months=${months}`
      );

      if (Array.isArray(response)) {
        return response;
      } else {
        console.warn(
          "FinancialReportService: Unexpected monthly data format:",
          response
        );
        return [];
      }
    } catch (error) {
      console.error("Error fetching monthly financial data:", error);
      return [];
    }
  }

  // Get entity financial data
  async getEntityFinancialData(): Promise<EntityFinancialData[]> {
    try {
      const response = await api.get<EntityFinancialData[]>(
        "/financial-reports/entities"
      );

      if (Array.isArray(response)) {
        return response;
      } else {
        console.warn(
          "FinancialReportService: Unexpected entity data format:",
          response
        );
        return [];
      }
    } catch (error) {
      console.error("Error fetching entity financial data:", error);
      return [];
    }
  }

  // Export financial report
  async exportFinancialReport(
    format: "pdf" | "excel" = "pdf",
    period: "monthly" | "quarterly" | "yearly" = "monthly"
  ): Promise<any> {
    try {
      const response = await api.get(
        `/financial-reports/export?format=${format}&period=${period}`
      );

      return response;
    } catch (error) {
      console.error("Error exporting financial report:", error);
      throw new Error("Failed to export financial report. Please try again.");
    }
  }

  // Get real-time financial dashboard data
  async getDashboardData(): Promise<{
    summary: FinancialSummary;
    topEntities: EntityFinancialData[];
    recentTrends: MonthlyFinancialData[];
  }> {
    try {
      const response = await api.get<{
        summary: FinancialSummary;
        topEntities: EntityFinancialData[];
        recentTrends: MonthlyFinancialData[];
      }>("/financial-reports/dashboard");

      if (response && response.summary) {
        return response;
      } else {
        throw new Error("Failed to fetch dashboard data - invalid response");
      }
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      // Return default data instead of throwing
      return {
        summary: createDefaultFinancialSummary(),
        topEntities: [],
        recentTrends: [],
      };
    }
  }

  // OPTIMIZED METHODS - Use these for better performance

  // Get optimized dashboard data with aggregation queries
  async getDashboardDataOptimized(): Promise<{
    summary: FinancialSummary;
    entityBreakdown: EntityFinancialData[];
    monthlyTrends: MonthlyFinancialData[];
    meta: {
      totalEntities: number;
      queryTime: string;
      optimized: boolean;
    };
  }> {
    try {
      console.time("OptimizedDashboardService");

      const response = await api.get<{
        summary: FinancialSummary;
        entityBreakdown: EntityFinancialData[];
        monthlyTrends: MonthlyFinancialData[];
        meta: {
          totalEntities: number;
          queryTime: string;
          optimized: boolean;
        };
      }>("/financial-reports/dashboard-optimized");

      console.timeEnd("OptimizedDashboardService");

      if (response && response.summary) {
        return response;
      } else {
        throw new Error(
          "Failed to fetch optimized dashboard data - invalid response"
        );
      }
    } catch (error) {
      console.error("Error fetching optimized dashboard data:", error);
      // Fallback to regular dashboard data
      const fallback = await this.getDashboardData();
      return {
        summary: fallback.summary,
        entityBreakdown: fallback.topEntities,
        monthlyTrends: fallback.recentTrends,
        meta: {
          totalEntities: fallback.topEntities.length,
          queryTime: new Date().toISOString(),
          optimized: false,
        },
      };
    }
  }

  // Get optimized financial summary
  async getFinancialSummaryOptimized(): Promise<
    FinancialSummary & { optimized: boolean }
  > {
    try {
      const response = await api.get<FinancialSummary & { optimized: boolean }>(
        "/financial-reports/summary-optimized"
      );

      if (response && typeof response.totalRevenue === "number") {
        return response;
      } else {
        throw new Error(
          "Failed to fetch optimized financial summary - invalid response"
        );
      }
    } catch (error) {
      console.error("Error fetching optimized financial summary:", error);
      // Fallback to regular summary
      const fallback = await this.getFinancialSummary();
      return { ...fallback, optimized: false };
    }
  }
}

export const financialReportService = new FinancialReportService();
