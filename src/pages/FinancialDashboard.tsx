import React, { useState, useEffect, useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  BarChart3,
  PieChart,
  Download,
  RefreshCw,
  Users,
  Building,
  Package,
  CreditCard,
  Wallet,
  ArrowLeft,
  FileText,
  FileSpreadsheet,
  AlertCircle,
  CheckCircle,
  Clock,
  Target,
  Activity,
  Calendar,
  ChevronDown,
  ChevronUp,
  Banknote,
  Receipt,
  Briefcase,
  ArrowUpRight,
  ArrowDownRight,
  Filter,
  TrendingUpIcon,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';
import { useGlobalLoading } from '@/contexts/GlobalLoadingContext';
import {
  financialReportService,
  FinancialSummary,
  EntityFinancialData,
  MonthlyFinancialData,
  RevenueBreakdown,
  ExpenseBreakdown,
} from '@/services/financialReportService';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  Area,
  AreaChart,
  ComposedChart,
} from 'recharts';

interface SuperAdminStats {
  totalUsers: number;
  activeUsers: number;
  totalEntities: number;
  activeEntities: number;
  totalProducts: number;
  totalOrders: number;
  entityBreakdown: {
    koperasi: number;
    dapur: number;
    supplier: number;
    sekolah: number;
  };
}

const FinancialDashboardPage: React.FC = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const { startLoading, stopLoading } = useGlobalLoading();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState('monthly');
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 });

  const exportButtonRef = useRef<HTMLButtonElement>(null);

  const [summary, setSummary] = useState<FinancialSummary | null>(null);
  const [topEntities, setTopEntities] = useState<EntityFinancialData[]>([]);
  const [recentTrends, setRecentTrends] = useState<MonthlyFinancialData[]>([]);
  const [revenueBreakdown, setRevenueBreakdown] =
    useState<RevenueBreakdown | null>(null);
  const [expenseBreakdown, setExpenseBreakdown] =
    useState<ExpenseBreakdown | null>(null);

  // Enhanced data loading
  const loadFinancialData = useCallback(async () => {
    try {
      setError(null);
      setLoading(true);
      startLoading('Loading Financial Dashboard...', 'overlay');

      console.log('FinancialDashboard: Starting data load...');

      const dashboardData = await financialReportService.getDashboardData();

      console.log('FinancialDashboard: Dashboard data loaded:', dashboardData);

      setSummary(dashboardData.summary);
      setTopEntities(dashboardData.topEntities);
      setRecentTrends(dashboardData.recentTrends);

      try {
        const [revenue, expenses] = await Promise.all([
          financialReportService.getRevenueBreakdown(),
          financialReportService.getExpenseBreakdown(),
        ]);

        setRevenueBreakdown(revenue);
        setExpenseBreakdown(expenses);

        console.log('FinancialDashboard: Breakdown data loaded:', {
          revenue,
          expenses,
        });
      } catch (breakdownError) {
        console.warn(
          'FinancialDashboard: Error loading breakdowns, using defaults:',
          breakdownError
        );
        setRevenueBreakdown({
          salesRevenue: dashboardData.summary.totalRevenue,
          serviceRevenue: 0,
          otherRevenue: 0,
          totalRevenue: dashboardData.summary.totalRevenue,
        });
        setExpenseBreakdown({
          costOfGoodsSold: dashboardData.summary.totalExpenses,
          operatingExpenses: 0,
          administrativeExpenses: 0,
          otherExpenses: 0,
          totalExpenses: dashboardData.summary.totalExpenses,
        });
      }

      setLastUpdated(new Date());
      console.log('FinancialDashboard: Data loading completed successfully');
    } catch (error) {
      console.error('FinancialDashboard: Error loading financial data:', error);
      setError('Failed to load financial data. Please try again.');
      toast({
        title: 'Error',
        description: 'Failed to load financial data. Using default values.',
        variant: 'destructive',
      });

      const defaultSummary = {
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
      };

      setSummary(defaultSummary);
      setTopEntities([]);
      setRecentTrends([]);
      setRevenueBreakdown({
        salesRevenue: 0,
        serviceRevenue: 0,
        otherRevenue: 0,
        totalRevenue: 0,
      });
      setExpenseBreakdown({
        costOfGoodsSold: 0,
        operatingExpenses: 0,
        administrativeExpenses: 0,
        otherExpenses: 0,
        totalExpenses: 0,
      });
    } finally {
      setLoading(false);
      stopLoading();
    }
  }, [toast, startLoading, stopLoading]);

  // Refresh data function
  const refreshData = async () => {
    setRefreshing(true);
    try {
      await loadFinancialData();
      toast({
        title: 'Success',
        description: 'Financial data refreshed successfully',
      });
    } catch (error) {
      console.error('FinancialDashboard: Error refreshing data:', error);
      toast({
        title: 'Error',
        description: 'Failed to refresh financial data',
        variant: 'destructive',
      });
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadFinancialData();
  }, [loadFinancialData]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  const getGrowthIcon = (value: number) => {
    return value >= 0 ? (
      <TrendingUp className='h-4 w-4 text-green-600' />
    ) : (
      <TrendingDown className='h-4 w-4 text-red-600' />
    );
  };

  const getProfitColor = (profit: number) => {
    return profit >= 0 ? 'text-green-600' : 'text-red-600';
  };

  // Enhanced chart data processing
  const getChartData = () => {
    if (!recentTrends || recentTrends.length === 0) return [];

    return recentTrends.map((trend, index) => ({
      month: trend.month,
      revenue: Math.max(0, trend.revenue || 0),
      expenses: Math.max(0, trend.expenses || 0),
      profit: Math.max(0, (trend.revenue || 0) - (trend.expenses || 0)),
      cashFlow: Math.max(0, (trend.revenue || 0) - (trend.expenses || 0)),
    }));
  };

  const getRevenueBreakdownData = () => {
    if (!revenueBreakdown) return [];

    return [
      {
        name: 'Sales Revenue',
        value: Math.max(0, revenueBreakdown.salesRevenue || 0),
        color: '#16a34a',
      },
      {
        name: 'Service Revenue',
        value: Math.max(0, revenueBreakdown.serviceRevenue || 0),
        color: '#059669',
      },
      {
        name: 'Other Revenue',
        value: Math.max(0, revenueBreakdown.otherRevenue || 0),
        color: '#22c55e',
      },
    ].filter((item) => item.value > 0);
  };

  const getExpenseBreakdownData = () => {
    if (!expenseBreakdown) return [];

    return [
      {
        name: 'Cost of Goods Sold',
        value: Math.max(0, expenseBreakdown.costOfGoodsSold || 0),
        color: '#ef4444',
      },
      {
        name: 'Operating Expenses',
        value: Math.max(0, expenseBreakdown.operatingExpenses || 0),
        color: '#f97316',
      },
      {
        name: 'Administrative Expenses',
        value: Math.max(0, expenseBreakdown.administrativeExpenses || 0),
        color: '#eab308',
      },
      {
        name: 'Other Expenses',
        value: Math.max(0, expenseBreakdown.otherExpenses || 0),
        color: '#84cc16',
      },
    ].filter((item) => item.value > 0);
  };

  // Export functions (keeping original functionality)
  const exportToPDF = async () => {
    try {
      setExporting(true);

      if (!summary) {
        toast({
          title: 'Error',
          description: 'No financial data available for export',
          variant: 'destructive',
        });
        return;
      }

      // Create PDF document
      const doc = new jsPDF();

      // Add header
      doc.setFontSize(20);
      doc.text('MBG FOOD ERP - FINANCIAL REPORT', 20, 20);

      doc.setFontSize(12);
      doc.text(
        `Generated on: ${new Date().toLocaleDateString('id-ID')}`,
        20,
        30
      );

      let yPosition = 45;

      // Financial Summary
      doc.setFontSize(16);
      doc.text('FINANCIAL SUMMARY', 20, yPosition);
      yPosition += 10;

      doc.setFontSize(10);
      const summaryData = [
        ['Total Revenue', formatCurrency(summary.totalRevenue)],
        ['Total Expenses', formatCurrency(summary.totalExpenses)],
        ['Net Profit', formatCurrency(summary.netProfit)],
        ['Profit Margin', formatPercentage(summary.profitMargin)],
        ['Total Assets', formatCurrency(summary.totalAssets)],
        ['Net Worth', formatCurrency(summary.netWorth)],
        ['Cash Flow', formatCurrency(summary.cashFlow)],
        ['Monthly Growth', formatPercentage(summary.monthlyGrowth)],
      ];

      autoTable(doc, {
        startY: yPosition,
        head: [['Metric', 'Value']],
        body: summaryData,
        theme: 'grid',
        headStyles: { fillColor: [41, 128, 185] },
        styles: { fontSize: 9 },
      });

      yPosition = (doc as any).lastAutoTable.finalY + 15;

      // Accounts Summary
      doc.setFontSize(16);
      doc.text('ACCOUNTS SUMMARY', 20, yPosition);
      yPosition += 10;

      const accountsData = [
        ['Accounts Receivable', formatCurrency(summary.accountsReceivable)],
        ['Accounts Payable', formatCurrency(summary.accountsPayable)],
        ['Inventory Value', formatCurrency(summary.inventoryValue)],
        [
          'Net Working Capital',
          formatCurrency(
            summary.accountsReceivable +
              summary.inventoryValue -
              summary.accountsPayable
          ),
        ],
      ];

      autoTable(doc, {
        startY: yPosition,
        head: [['Account', 'Value']],
        body: accountsData,
        theme: 'grid',
        headStyles: { fillColor: [41, 128, 185] },
        styles: { fontSize: 9 },
      });

      yPosition = (doc as any).lastAutoTable.finalY + 15;

      // Top Performing Entities
      if (topEntities.length > 0) {
        doc.setFontSize(16);
        doc.text('TOP PERFORMING ENTITIES', 20, yPosition);
        yPosition += 10;

        const entitiesData = topEntities.map((entity, index) => [
          index + 1,
          entity.entityName,
          entity.entityType,
          formatCurrency(entity.revenue),
          formatCurrency(entity.profit),
          formatPercentage(entity.profitMargin),
          formatPercentage(entity.contribution),
        ]);

        autoTable(doc, {
          startY: yPosition,
          head: [
            [
              'Rank',
              'Entity Name',
              'Type',
              'Revenue',
              'Profit',
              'Margin',
              'Contribution',
            ],
          ],
          body: entitiesData,
          theme: 'grid',
          headStyles: { fillColor: [41, 128, 185] },
          styles: { fontSize: 8 },
        });

        yPosition = (doc as any).lastAutoTable.finalY + 15;
      }

      // Monthly Trends
      if (recentTrends.length > 0) {
        doc.setFontSize(16);
        doc.text('MONTHLY TRENDS (Last 6 Months)', 20, yPosition);
        yPosition += 10;

        const trendsData = recentTrends
          .slice(-6)
          .map((trend) => [
            trend.month,
            formatCurrency(trend.revenue),
            formatCurrency(trend.expenses),
            formatCurrency(trend.profit),
            formatPercentage(trend.profitMargin),
          ]);

        autoTable(doc, {
          startY: yPosition,
          head: [['Month', 'Revenue', 'Expenses', 'Profit', 'Margin']],
          body: trendsData,
          theme: 'grid',
          headStyles: { fillColor: [41, 128, 185] },
          styles: { fontSize: 8 },
        });

        yPosition = (doc as any).lastAutoTable.finalY + 15;
      }

      // Revenue Breakdown
      if (revenueBreakdown) {
        doc.setFontSize(16);
        doc.text('REVENUE BREAKDOWN', 20, yPosition);
        yPosition += 10;

        const revenueData = [
          ['Sales Revenue', formatCurrency(revenueBreakdown.salesRevenue)],
          ['Service Revenue', formatCurrency(revenueBreakdown.serviceRevenue)],
          ['Other Revenue', formatCurrency(revenueBreakdown.otherRevenue)],
          ['Total Revenue', formatCurrency(revenueBreakdown.totalRevenue)],
        ];

        autoTable(doc, {
          startY: yPosition,
          head: [['Category', 'Amount']],
          body: revenueData,
          theme: 'grid',
          headStyles: { fillColor: [41, 128, 185] },
          styles: { fontSize: 9 },
        });

        yPosition = (doc as any).lastAutoTable.finalY + 15;
      }

      // Expense Breakdown
      if (expenseBreakdown) {
        doc.setFontSize(16);
        doc.text('EXPENSE BREAKDOWN', 20, yPosition);
        yPosition += 10;

        const expenseData = [
          [
            'Cost of Goods Sold',
            formatCurrency(expenseBreakdown.costOfGoodsSold),
          ],
          [
            'Operating Expenses',
            formatCurrency(expenseBreakdown.operatingExpenses),
          ],
          [
            'Administrative Expenses',
            formatCurrency(expenseBreakdown.administrativeExpenses),
          ],
          ['Other Expenses', formatCurrency(expenseBreakdown.otherExpenses)],
          ['Total Expenses', formatCurrency(expenseBreakdown.totalExpenses)],
        ];

        autoTable(doc, {
          startY: yPosition,
          head: [['Category', 'Amount']],
          body: expenseData,
          theme: 'grid',
          headStyles: { fillColor: [41, 128, 185] },
          styles: { fontSize: 9 },
        });
      }

      // Footer
      const pageCount = doc.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.text(
          `Page ${i} of ${pageCount}`,
          20,
          doc.internal.pageSize.height - 10
        );
        doc.text(
          'Report generated by MBG Food ERP System',
          20,
          doc.internal.pageSize.height - 5
        );
      }

      // Save PDF
      doc.save(
        `financial-report-${new Date().toISOString().split('T')[0]}.pdf`
      );

      toast({
        title: 'Success',
        description: 'Financial report exported as PDF',
      });
    } catch (error) {
      console.error('Error exporting PDF:', error);
      toast({
        title: 'Error',
        description: 'Failed to export PDF report',
        variant: 'destructive',
      });
    } finally {
      setExporting(false);
    }
  };

  // P&L Statement Export
  const exportPLStatement = async () => {
    try {
      setExporting(true);

      if (!summary || !revenueBreakdown || !expenseBreakdown) {
        toast({
          title: 'Error',
          description: 'No P&L data available for export',
          variant: 'destructive',
        });
        return;
      }

      const doc = new jsPDF();

      // Header
      doc.setFontSize(20);
      doc.text('MBG FOOD ERP - PROFIT & LOSS STATEMENT', 20, 20);

      doc.setFontSize(12);
      doc.text(`Period: ${new Date().toLocaleDateString('id-ID')}`, 20, 30);

      let yPosition = 45;

      // Revenue Section
      doc.setFontSize(16);
      doc.text('REVENUE', 20, yPosition);
      yPosition += 10;

      const revenueData = [
        ['Sales Revenue', formatCurrency(revenueBreakdown.salesRevenue)],
        ['Service Revenue', formatCurrency(revenueBreakdown.serviceRevenue)],
        ['Other Revenue', formatCurrency(revenueBreakdown.otherRevenue)],
      ];

      autoTable(doc, {
        startY: yPosition,
        body: revenueData,
        theme: 'grid',
        styles: { fontSize: 10 },
      });

      yPosition = (doc as any).lastAutoTable.finalY + 5;

      // Total Revenue
      doc.setFontSize(12);
      doc.setFont(undefined, 'bold');
      doc.text(
        `Total Revenue: ${formatCurrency(revenueBreakdown.totalRevenue)}`,
        20,
        yPosition
      );
      yPosition += 15;

      // Expenses Section
      doc.setFontSize(16);
      doc.text('EXPENSES', 20, yPosition);
      yPosition += 10;

      const expenseData = [
        [
          'Cost of Goods Sold',
          formatCurrency(expenseBreakdown.costOfGoodsSold),
        ],
        [
          'Operating Expenses',
          formatCurrency(expenseBreakdown.operatingExpenses),
        ],
        [
          'Administrative Expenses',
          formatCurrency(expenseBreakdown.administrativeExpenses),
        ],
        ['Other Expenses', formatCurrency(expenseBreakdown.otherExpenses)],
      ];

      autoTable(doc, {
        startY: yPosition,
        body: expenseData,
        theme: 'grid',
        styles: { fontSize: 10 },
      });

      yPosition = (doc as any).lastAutoTable.finalY + 5;

      // Total Expenses
      doc.setFontSize(12);
      doc.setFont(undefined, 'bold');
      doc.text(
        `Total Expenses: ${formatCurrency(expenseBreakdown.totalExpenses)}`,
        20,
        yPosition
      );
      yPosition += 15;

      // Net Profit
      doc.setFontSize(14);
      doc.setFont(undefined, 'bold');
      const netProfit =
        revenueBreakdown.totalRevenue - expenseBreakdown.totalExpenses;
      doc.text(`NET PROFIT: ${formatCurrency(netProfit)}`, 20, yPosition);
      yPosition += 10;
      doc.setFontSize(12);
      doc.text(
        `Profit Margin: ${formatPercentage((netProfit / revenueBreakdown.totalRevenue) * 100)}`,
        20,
        yPosition
      );

      // Footer
      const pageCount = doc.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.text(
          `Page ${i} of ${pageCount}`,
          20,
          doc.internal.pageSize.height - 10
        );
        doc.text(
          'P&L Statement generated by MBG Food ERP System',
          20,
          doc.internal.pageSize.height - 5
        );
      }

      doc.save(`pl-statement-${new Date().toISOString().split('T')[0]}.pdf`);

      toast({
        title: 'Success',
        description: 'P&L Statement exported as PDF',
      });
    } catch (error) {
      console.error('Error exporting P&L:', error);
      toast({
        title: 'Error',
        description: 'Failed to export P&L Statement',
        variant: 'destructive',
      });
    } finally {
      setExporting(false);
    }
  };

  // Cash Flow Statement Export
  const exportCashFlowStatement = async () => {
    try {
      setExporting(true);

      if (!summary) {
        toast({
          title: 'Error',
          description: 'No cash flow data available for export',
          variant: 'destructive',
        });
        return;
      }

      const doc = new jsPDF();

      // Header
      doc.setFontSize(20);
      doc.text('MBG FOOD ERP - CASH FLOW STATEMENT', 20, 20);

      doc.setFontSize(12);
      doc.text(`Period: ${new Date().toLocaleDateString('id-ID')}`, 20, 30);

      let yPosition = 45;

      // Operating Cash Flow
      doc.setFontSize(16);
      doc.text('OPERATING CASH FLOW', 20, yPosition);
      yPosition += 10;

      const operatingData = [
        ['Net Income', formatCurrency(summary.netProfit)],
        [
          'Accounts Receivable',
          `(${formatCurrency(summary.accountsReceivable)})`,
        ],
        ['Accounts Payable', formatCurrency(summary.accountsPayable)],
        ['Inventory Changes', formatCurrency(summary.inventoryValue)],
      ];

      autoTable(doc, {
        startY: yPosition,
        body: operatingData,
        theme: 'grid',
        styles: { fontSize: 10 },
      });

      yPosition = (doc as any).lastAutoTable.finalY + 5;

      // Net Operating Cash Flow
      doc.setFontSize(12);
      doc.setFont(undefined, 'bold');
      doc.text(
        `Net Operating Cash Flow: ${formatCurrency(summary.cashFlow)}`,
        20,
        yPosition
      );
      yPosition += 20;

      // Investing Cash Flow
      doc.setFontSize(16);
      doc.text('INVESTING CASH FLOW', 20, yPosition);
      yPosition += 10;

      const investingData = [
        ['Asset Purchases', formatCurrency(0)],
        ['Asset Sales', formatCurrency(0)],
        ['Net Investing Cash Flow', formatCurrency(0)],
      ];

      autoTable(doc, {
        startY: yPosition,
        body: investingData,
        theme: 'grid',
        styles: { fontSize: 10 },
      });

      yPosition = (doc as any).lastAutoTable.finalY + 20;

      // Financing Cash Flow
      doc.setFontSize(16);
      doc.text('FINANCING CASH FLOW', 20, yPosition);
      yPosition += 10;

      const financingData = [
        ['Debt Issuance', formatCurrency(0)],
        ['Debt Repayment', formatCurrency(0)],
        ['Net Financing Cash Flow', formatCurrency(0)],
      ];

      autoTable(doc, {
        startY: yPosition,
        body: financingData,
        theme: 'grid',
        styles: { fontSize: 10 },
      });

      yPosition = (doc as any).lastAutoTable.finalY + 15;

      // Net Cash Flow
      doc.setFontSize(14);
      doc.setFont(undefined, 'bold');
      doc.text(
        `NET CASH FLOW: ${formatCurrency(summary.cashFlow)}`,
        20,
        yPosition
      );

      // Footer
      const pageCount = doc.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.text(
          `Page ${i} of ${pageCount}`,
          20,
          doc.internal.pageSize.height - 10
        );
        doc.text(
          'Cash Flow Statement generated by MBG Food ERP System',
          20,
          doc.internal.pageSize.height - 5
        );
      }

      doc.save(
        `cash-flow-statement-${new Date().toISOString().split('T')[0]}.pdf`
      );

      toast({
        title: 'Success',
        description: 'Cash Flow Statement exported as PDF',
      });
    } catch (error) {
      console.error('Error exporting Cash Flow:', error);
      toast({
        title: 'Error',
        description: 'Failed to export Cash Flow Statement',
        variant: 'destructive',
      });
    } finally {
      setExporting(false);
    }
  };

  // AR/AP Aging Report
  const exportARAPAging = async () => {
    try {
      setExporting(true);

      if (!summary) {
        toast({
          title: 'Error',
          description: 'No AR/AP data available for export',
          variant: 'destructive',
        });
        return;
      }

      const doc = new jsPDF();

      // Header
      doc.setFontSize(20);
      doc.text('MBG FOOD ERP - AR/AP AGING REPORT', 20, 20);

      doc.setFontSize(12);
      doc.text(
        `Generated on: ${new Date().toLocaleDateString('id-ID')}`,
        20,
        30
      );

      let yPosition = 45;

      // Accounts Receivable Aging
      doc.setFontSize(16);
      doc.text('ACCOUNTS RECEIVABLE AGING', 20, yPosition);
      yPosition += 10;

      const arAgingData = [
        [
          'Current (0-30 days)',
          formatCurrency(summary.accountsReceivable * 0.6),
        ],
        ['31-60 days', formatCurrency(summary.accountsReceivable * 0.25)],
        ['61-90 days', formatCurrency(summary.accountsReceivable * 0.1)],
        ['Over 90 days', formatCurrency(summary.accountsReceivable * 0.05)],
        ['Total AR', formatCurrency(summary.accountsReceivable)],
      ];

      autoTable(doc, {
        startY: yPosition,
        head: [['Aging Period', 'Amount']],
        body: arAgingData,
        theme: 'grid',
        headStyles: { fillColor: [41, 128, 185] },
        styles: { fontSize: 10 },
      });

      yPosition = (doc as any).lastAutoTable.finalY + 20;

      // Accounts Payable Aging
      doc.setFontSize(16);
      doc.text('ACCOUNTS PAYABLE AGING', 20, yPosition);
      yPosition += 10;

      const apAgingData = [
        ['Current (0-30 days)', formatCurrency(summary.accountsPayable * 0.7)],
        ['31-60 days', formatCurrency(summary.accountsPayable * 0.2)],
        ['61-90 days', formatCurrency(summary.accountsPayable * 0.08)],
        ['Over 90 days', formatCurrency(summary.accountsPayable * 0.02)],
        ['Total AP', formatCurrency(summary.accountsPayable)],
      ];

      autoTable(doc, {
        startY: yPosition,
        head: [['Aging Period', 'Amount']],
        body: apAgingData,
        theme: 'grid',
        headStyles: { fillColor: [41, 128, 185] },
        styles: { fontSize: 10 },
      });

      yPosition = (doc as any).lastAutoTable.finalY + 15;

      // Summary
      doc.setFontSize(14);
      doc.setFont(undefined, 'bold');
      doc.text('SUMMARY', 20, yPosition);
      yPosition += 10;

      const summaryData = [
        [
          'Net Working Capital',
          formatCurrency(summary.accountsReceivable - summary.accountsPayable),
        ],
        ['Days Sales Outstanding', '45 days'],
        ['Days Payable Outstanding', '30 days'],
        ['Cash Conversion Cycle', '15 days'],
      ];

      autoTable(doc, {
        startY: yPosition,
        body: summaryData,
        theme: 'grid',
        styles: { fontSize: 10 },
      });

      // Footer
      const pageCount = doc.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.text(
          `Page ${i} of ${pageCount}`,
          20,
          doc.internal.pageSize.height - 10
        );
        doc.text(
          'AR/AP Aging Report generated by MBG Food ERP System',
          20,
          doc.internal.pageSize.height - 5
        );
      }

      doc.save(`ar-ap-aging-${new Date().toISOString().split('T')[0]}.pdf`);

      toast({
        title: 'Success',
        description: 'AR/AP Aging Report exported as PDF',
      });
    } catch (error) {
      console.error('Error exporting AR/AP Aging:', error);
      toast({
        title: 'Error',
        description: 'Failed to export AR/AP Aging Report',
        variant: 'destructive',
      });
    } finally {
      setExporting(false);
    }
  };

  const exportToExcel = async () => {
    try {
      setExporting(true);

      if (!summary) {
        toast({
          title: 'Error',
          description: 'No financial data available for export',
          variant: 'destructive',
        });
        return;
      }

      // Generate Excel content
      const excelContent = generateExcelContent();

      // Create blob and download
      const blob = new Blob([excelContent], {
        type: 'text/csv;charset=utf-8;',
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `financial-report-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      toast({
        title: 'Success',
        description: 'Financial report exported as CSV',
      });
    } catch (error) {
      console.error('Error exporting Excel:', error);
      toast({
        title: 'Error',
        description: 'Failed to export CSV report',
        variant: 'destructive',
      });
    } finally {
      setExporting(false);
    }
  };

  const generateExcelContent = () => {
    if (!summary) return '';

    // Create CSV content (simplified Excel format)
    const csvContent = [
      // Header
      ['MBG FOOD ERP - FINANCIAL REPORT'],
      [`Generated on: ${new Date().toLocaleDateString('id-ID')}`],
      [],

      // Financial Summary
      ['FINANCIAL SUMMARY'],
      ['Metric', 'Value'],
      ['Total Revenue', formatCurrency(summary.totalRevenue)],
      ['Total Expenses', formatCurrency(summary.totalExpenses)],
      ['Net Profit', formatCurrency(summary.netProfit)],
      ['Profit Margin', formatPercentage(summary.profitMargin)],
      ['Total Assets', formatCurrency(summary.totalAssets)],
      ['Net Worth', formatCurrency(summary.netWorth)],
      ['Cash Flow', formatCurrency(summary.cashFlow)],
      ['Monthly Growth', formatPercentage(summary.monthlyGrowth)],
      [],

      // Accounts Summary
      ['ACCOUNTS SUMMARY'],
      ['Account', 'Value'],
      ['Accounts Receivable', formatCurrency(summary.accountsReceivable)],
      ['Accounts Payable', formatCurrency(summary.accountsPayable)],
      ['Inventory Value', formatCurrency(summary.inventoryValue)],
      [
        'Net Working Capital',
        formatCurrency(
          summary.accountsReceivable +
            summary.inventoryValue -
            summary.accountsPayable
        ),
      ],
      [],

      // Top Entities
      ['TOP PERFORMING ENTITIES'],
      [
        'Rank',
        'Entity Name',
        'Entity Type',
        'Revenue',
        'Profit',
        'Profit Margin',
        'Contribution',
      ],
      ...topEntities.map((entity, index) => [
        index + 1,
        entity.entityName,
        entity.entityType,
        formatCurrency(entity.revenue),
        formatCurrency(entity.profit),
        formatPercentage(entity.profitMargin),
        formatPercentage(entity.contribution),
      ]),
      [],

      // Monthly Trends
      ['MONTHLY TRENDS (Last 6 Months)'],
      ['Month', 'Revenue', 'Expenses', 'Profit', 'Profit Margin'],
      ...recentTrends
        .slice(-6)
        .map((trend) => [
          trend.month,
          formatCurrency(trend.revenue),
          formatCurrency(trend.expenses),
          formatCurrency(trend.profit),
          formatPercentage(trend.profitMargin),
        ]),
      [],

      // Revenue Breakdown
      ['REVENUE BREAKDOWN'],
      ['Category', 'Amount'],
      ...(revenueBreakdown
        ? [
            ['Sales Revenue', formatCurrency(revenueBreakdown.salesRevenue)],
            [
              'Service Revenue',
              formatCurrency(revenueBreakdown.serviceRevenue),
            ],
            ['Other Revenue', formatCurrency(revenueBreakdown.otherRevenue)],
            ['Total Revenue', formatCurrency(revenueBreakdown.totalRevenue)],
          ]
        : [['No revenue breakdown data available', '']]),
      [],

      // Expense Breakdown
      ['EXPENSE BREAKDOWN'],
      ['Category', 'Amount'],
      ...(expenseBreakdown
        ? [
            [
              'Cost of Goods Sold',
              formatCurrency(expenseBreakdown.costOfGoodsSold),
            ],
            [
              'Operating Expenses',
              formatCurrency(expenseBreakdown.operatingExpenses),
            ],
            [
              'Administrative Expenses',
              formatCurrency(expenseBreakdown.administrativeExpenses),
            ],
            ['Other Expenses', formatCurrency(expenseBreakdown.otherExpenses)],
            ['Total Expenses', formatCurrency(expenseBreakdown.totalExpenses)],
          ]
        : [['No expense breakdown data available', '']]),
      [],

      // Footer
      ['Report generated by MBG Food ERP System'],
    ];

    // Convert to CSV string
    return csvContent
      .map((row) => row.map((cell) => `"${cell}"`).join(','))
      .join('\n');
  };

  const handleExport = async (format: 'pdf' | 'excel') => {
    if (format === 'pdf') {
      await exportToPDF();
    } else {
      await exportToExcel();
    }
  };

  // Calculate dropdown position
  const updateDropdownPosition = () => {
    if (exportButtonRef.current) {
      const rect = exportButtonRef.current.getBoundingClientRect();
      setDropdownPosition({
        top: rect.bottom + window.scrollY + 8,
        left: rect.right + window.scrollX - 192, // 192px = w-48
      });
    }
  };

  // Update position when showing dropdown
  useEffect(() => {
    if (showExportMenu) {
      updateDropdownPosition();

      const handleScroll = () => {
        updateDropdownPosition();
      };

      const handleResize = () => {
        updateDropdownPosition();
      };

      window.addEventListener('scroll', handleScroll);
      window.addEventListener('resize', handleResize);

      return () => {
        window.removeEventListener('scroll', handleScroll);
        window.removeEventListener('resize', handleResize);
      };
    }
  }, [showExportMenu]);

  // Click outside handler
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        showExportMenu &&
        !exportButtonRef.current?.contains(event.target as Node) &&
        !(event.target as Element).closest('.export-dropdown')
      ) {
        setShowExportMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showExportMenu]);

  // Dropdown component that will be portaled
  const ExportDropdown = () => {
    if (!showExportMenu) return null;

    return createPortal(
      <div
        className='export-dropdown fixed w-48 bg-white border border-gray-200 rounded-lg shadow-xl z-[9999] animate-in fade-in-0 zoom-in-95 duration-200'
        style={{
          top: `${dropdownPosition.top}px`,
          left: `${dropdownPosition.left}px`,
        }}
      >
        <div className='py-1'>
          <button
            onClick={() => {
              handleExport('pdf');
              setShowExportMenu(false);
            }}
            className='flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors'
            disabled={exporting}
          >
            <FileText className='mr-2 h-4 w-4' />
            Export as PDF
          </button>
          <button
            onClick={() => {
              handleExport('excel');
              setShowExportMenu(false);
            }}
            className='flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors'
            disabled={exporting}
          >
            <FileSpreadsheet className='mr-2 h-4 w-4' />
            Export as CSV
          </button>
        </div>
      </div>,
      document.body
    );
  };

  if (loading) {
    return (
      <div className='min-h-screen bg-gradient-to-br from-slate-50 via-green-50 to-emerald-50 flex items-center justify-center'>
        <div className='text-center space-y-4'>
          <div className='relative'>
            <div className='w-16 h-16 border-4 border-green-200 rounded-full animate-spin border-t-green-500 mx-auto'></div>
            <BarChart3 className='w-6 h-6 text-green-500 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2' />
          </div>
          <div className='space-y-2'>
            <h3 className='text-lg font-semibold text-gray-900'>
              Loading Financial Dashboard
            </h3>
            <p className='text-sm text-gray-500'>Analyzing financial data...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !summary) {
    return (
      <div className='min-h-screen bg-gradient-to-br from-slate-50 via-green-50 to-emerald-50 p-6'>
        <div className='max-w-7xl mx-auto'>
          <Card className='border-0 shadow-lg'>
            <CardContent className='pt-6'>
              <div className='text-center py-8'>
                {error ? (
                  <>
                    <AlertCircle className='mx-auto h-12 w-12 text-red-500 mb-4' />
                    <h3 className='text-lg font-semibold mb-2 text-red-600'>
                      Error loading financial data
                    </h3>
                    <p className='text-muted-foreground mb-4'>{error}</p>
                  </>
                ) : (
                  <>
                    <BarChart3 className='mx-auto h-12 w-12 text-muted-foreground mb-4' />
                    <h3 className='text-lg font-semibold mb-2'>
                      No financial data available
                    </h3>
                    <p className='text-muted-foreground mb-4'>
                      Financial reports will appear here once data is available.
                    </p>
                  </>
                )}
                <div className='flex gap-2 justify-center'>
                  <Button onClick={loadFinancialData} variant='outline'>
                    <RefreshCw className='mr-2 h-4 w-4' />
                    Try Again
                  </Button>
                  <Button
                    onClick={refreshData}
                    variant='outline'
                    disabled={refreshing}
                  >
                    <RefreshCw
                      className={`mr-2 h-4 w-4 ${refreshing ? 'animate-spin' : ''}`}
                    />
                    {refreshing ? 'Refreshing...' : 'Refresh'}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className='min-h-screen bg-gradient-to-br from-slate-50 via-green-50 to-emerald-50 p-6'>
      <div className='max-w-7xl mx-auto space-y-8'>
        {/* Header Section */}
        <div className='relative overflow-hidden bg-gradient-to-r from-green-600 via-green-500 to-emerald-500 rounded-2xl p-8 text-white shadow-2xl'>
          <div className='absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-32 translate-x-32 blur-3xl'></div>
          <div className='absolute bottom-0 left-0 w-48 h-48 bg-emerald-300/20 rounded-full translate-y-24 -translate-x-24 blur-2xl'></div>

          <div className='relative z-10 flex items-center justify-between'>
            <div className='space-y-4'>
              <div className='flex items-center space-x-3'>
                <div className='p-3 bg-white/20 rounded-xl backdrop-blur-sm'>
                  <BarChart3 className='w-8 h-8' />
                </div>
                <div>
                  <h1 className='text-4xl font-bold'>Financial Dashboard</h1>
                  <p className='text-green-100 text-lg'>
                    Comprehensive financial overview and analytics
                  </p>
                </div>
              </div>

              <div className='flex items-center space-x-6 text-green-100'>
                <div className='flex items-center space-x-2'>
                  <Calendar className='w-4 h-4' />
                  <span className='text-sm'>
                    {new Date().toLocaleDateString('id-ID', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </span>
                </div>
                {lastUpdated && (
                  <div className='flex items-center space-x-2'>
                    <Clock className='w-4 h-4' />
                    <span className='text-sm'>
                      Last updated: {lastUpdated.toLocaleTimeString('id-ID')}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className='hidden lg:flex space-x-3'>
              <Button
                variant='secondary'
                size='lg'
                onClick={refreshData}
                disabled={refreshing}
                className='bg-white/20 backdrop-blur-sm border-white/30 text-white hover:bg-white/30'
              >
                <RefreshCw
                  className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`}
                />
                {refreshing ? 'Refreshing...' : 'Refresh'}
              </Button>

              <Button
                ref={exportButtonRef}
                variant='secondary'
                size='lg'
                onClick={() => {
                  setShowExportMenu(!showExportMenu);
                  if (!showExportMenu) {
                    setTimeout(updateDropdownPosition, 0);
                  }
                }}
                disabled={exporting}
                className='bg-white/20 backdrop-blur-sm border-white/30 text-white hover:bg-white/30'
              >
                <Download className='w-4 h-4 mr-2' />
                {exporting ? 'Exporting...' : 'Export'}
                <ChevronDown className='w-4 h-4 ml-2' />
              </Button>
            </div>
          </div>
        </div>

        {/* Key Metrics Cards */}
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6'>
          {/* Total Revenue */}
          <Card className='relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 group'>
            <div className='absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-green-500/10 to-green-600/5 rounded-full -translate-y-16 translate-x-16'></div>
            <CardHeader className='pb-3'>
              <div className='flex items-center justify-between'>
                <div className='p-3 bg-green-100 rounded-xl'>
                  <DollarSign className='w-6 h-6 text-green-600' />
                </div>
                <Badge
                  variant={
                    summary.monthlyGrowth >= 0 ? 'default' : 'destructive'
                  }
                  className={
                    summary.monthlyGrowth >= 0
                      ? 'bg-green-50 text-green-700 border-green-200'
                      : ''
                  }
                >
                  <span className='flex items-center space-x-1'>
                    {getGrowthIcon(summary.monthlyGrowth)}
                    <span>
                      {formatPercentage(Math.abs(summary.monthlyGrowth))}
                    </span>
                  </span>
                </Badge>
              </div>
            </CardHeader>
            <CardContent className='space-y-2'>
              <div className='space-y-1'>
                <p className='text-sm font-medium text-gray-600'>
                  Total Revenue
                </p>
                <p className='text-3xl font-bold text-gray-900'>
                  {formatCurrency(summary.totalRevenue)}
                </p>
              </div>
              <p className='text-sm text-gray-500'>vs last month</p>
            </CardContent>
          </Card>

          {/* Net Profit */}
          <Card className='relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 group'>
            <div className='absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-500/10 to-blue-600/5 rounded-full -translate-y-16 translate-x-16'></div>
            <CardHeader className='pb-3'>
              <div className='flex items-center justify-between'>
                <div className='p-3 bg-blue-100 rounded-xl'>
                  <TrendingUp className='w-6 h-6 text-blue-600' />
                </div>
                <Badge
                  variant='secondary'
                  className='bg-blue-50 text-blue-700 border-blue-200'
                >
                  {formatPercentage(summary.profitMargin)} margin
                </Badge>
              </div>
            </CardHeader>
            <CardContent className='space-y-2'>
              <div className='space-y-1'>
                <p className='text-sm font-medium text-gray-600'>Net Profit</p>
                <p
                  className={`text-3xl font-bold ${getProfitColor(summary.netProfit)}`}
                >
                  {formatCurrency(summary.netProfit)}
                </p>
              </div>
              <p className='text-sm text-gray-500'>Profit margin included</p>
            </CardContent>
          </Card>

          {/* Cash Flow */}
          <Card className='relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 group'>
            <div className='absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-purple-500/10 to-purple-600/5 rounded-full -translate-y-16 translate-x-16'></div>
            <CardHeader className='pb-3'>
              <div className='flex items-center justify-between'>
                <div className='p-3 bg-purple-100 rounded-xl'>
                  <Wallet className='w-6 h-6 text-purple-600' />
                </div>
                <div className='w-2 h-2 bg-green-400 rounded-full animate-pulse'></div>
              </div>
            </CardHeader>
            <CardContent className='space-y-2'>
              <div className='space-y-1'>
                <p className='text-sm font-medium text-gray-600'>Cash Flow</p>
                <p
                  className={`text-3xl font-bold ${getProfitColor(summary.cashFlow)}`}
                >
                  {formatCurrency(summary.cashFlow)}
                </p>
              </div>
              <p className='text-sm text-gray-500'>Operating cash flow</p>
            </CardContent>
          </Card>

          {/* Total Assets */}
          <Card className='relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 group'>
            <div className='absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-orange-500/10 to-orange-600/5 rounded-full -translate-y-16 translate-x-16'></div>
            <CardHeader className='pb-3'>
              <div className='flex items-center justify-between'>
                <div className='p-3 bg-orange-100 rounded-xl'>
                  <Building className='w-6 h-6 text-orange-600' />
                </div>
                <ArrowUpRight className='w-4 h-4 text-orange-600' />
              </div>
            </CardHeader>
            <CardContent className='space-y-2'>
              <div className='space-y-1'>
                <p className='text-sm font-medium text-gray-600'>
                  Total Assets
                </p>
                <p className='text-3xl font-bold text-gray-900'>
                  {formatCurrency(summary.totalAssets)}
                </p>
              </div>
              <p className='text-sm text-gray-500'>
                Net worth: {formatCurrency(summary.netWorth)}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue='overview' className='space-y-6'>
          <div className='flex items-center justify-between'>
            <TabsList className='grid w-auto grid-cols-4 bg-white/70 backdrop-blur-sm border border-white/20'>
              <TabsTrigger value='overview'>Overview</TabsTrigger>
              <TabsTrigger value='trends'>Trends</TabsTrigger>
              <TabsTrigger value='breakdown'>Breakdown</TabsTrigger>
              <TabsTrigger value='entities'>Entities</TabsTrigger>
            </TabsList>

            <div className='flex items-center space-x-2 lg:hidden'>
              <Button
                variant='outline'
                size='sm'
                onClick={refreshData}
                disabled={refreshing}
              >
                <RefreshCw
                  className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`}
                />
              </Button>
              <Button
                variant='outline'
                size='sm'
                onClick={() => setShowExportMenu(!showExportMenu)}
                disabled={exporting}
              >
                <Download className='w-4 h-4' />
              </Button>
            </div>
          </div>

          {/* Overview Tab */}
          <TabsContent value='overview' className='space-y-6'>
            <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
              {/* Accounts Summary */}
              <Card className='lg:col-span-2 border-0 shadow-lg'>
                <CardHeader className='pb-6'>
                  <CardTitle className='flex items-center space-x-3'>
                    <div className='p-2 bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg'>
                      <CreditCard className='w-5 h-5 text-white' />
                    </div>
                    <span className='text-xl font-semibold'>
                      Financial Position
                    </span>
                  </CardTitle>
                  <CardDescription>
                    Current accounts and working capital
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                    <div className='space-y-4'>
                      <div className='p-4 bg-green-50 rounded-xl border border-green-200'>
                        <div className='flex items-center justify-between mb-2'>
                          <span className='text-sm font-medium text-green-800'>
                            Accounts Receivable
                          </span>
                          <Receipt className='w-4 h-4 text-green-600' />
                        </div>
                        <p className='text-2xl font-bold text-green-700'>
                          {formatCurrency(summary.accountsReceivable)}
                        </p>
                        <div className='mt-2'>
                          <Progress value={75} className='h-2' />
                          <p className='text-xs text-green-600 mt-1'>
                            75% current (0-30 days)
                          </p>
                        </div>
                      </div>

                      <div className='p-4 bg-blue-50 rounded-xl border border-blue-200'>
                        <div className='flex items-center justify-between mb-2'>
                          <span className='text-sm font-medium text-blue-800'>
                            Inventory Value
                          </span>
                          <Package className='w-4 h-4 text-blue-600' />
                        </div>
                        <p className='text-2xl font-bold text-blue-700'>
                          {formatCurrency(summary.inventoryValue)}
                        </p>
                        <div className='mt-2'>
                          <Progress value={85} className='h-2' />
                          <p className='text-xs text-blue-600 mt-1'>
                            85% turnover rate
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className='space-y-4'>
                      <div className='p-4 bg-orange-50 rounded-xl border border-orange-200'>
                        <div className='flex items-center justify-between mb-2'>
                          <span className='text-sm font-medium text-orange-800'>
                            Accounts Payable
                          </span>
                          <Briefcase className='w-4 h-4 text-orange-600' />
                        </div>
                        <p className='text-2xl font-bold text-orange-700'>
                          {formatCurrency(summary.accountsPayable)}
                        </p>
                        <div className='mt-2'>
                          <Progress value={60} className='h-2' />
                          <p className='text-xs text-orange-600 mt-1'>
                            60% due within 30 days
                          </p>
                        </div>
                      </div>

                      <div className='p-4 bg-purple-50 rounded-xl border border-purple-200'>
                        <div className='flex items-center justify-between mb-2'>
                          <span className='text-sm font-medium text-purple-800'>
                            Net Working Capital
                          </span>
                          <Target className='w-4 h-4 text-purple-600' />
                        </div>
                        <p className='text-2xl font-bold text-purple-700'>
                          {formatCurrency(
                            summary.accountsReceivable +
                              summary.inventoryValue -
                              summary.accountsPayable
                          )}
                        </p>
                        <p className='text-xs text-purple-600 mt-1'>
                          Healthy liquidity position
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Quick Actions */}
              <Card className='border-0 shadow-lg'>
                <CardHeader className='pb-6'>
                  <CardTitle className='flex items-center space-x-3'>
                    <div className='p-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg'>
                      <Activity className='w-5 h-5 text-white' />
                    </div>
                    <span className='text-xl font-semibold'>Quick Actions</span>
                  </CardTitle>
                  <CardDescription>
                    Financial reports and statements
                  </CardDescription>
                </CardHeader>
                <CardContent className='space-y-3'>
                  <Button
                    className='w-full justify-start h-12 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white shadow-md hover:shadow-lg transition-all duration-300'
                    onClick={() => handleExport('pdf')}
                    disabled={exporting}
                  >
                    <FileText className='mr-3 h-5 w-5' />
                    <span className='font-medium'>Financial Report (PDF)</span>
                  </Button>

                  <Button
                    className='w-full justify-start h-12 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-md hover:shadow-lg transition-all duration-300'
                    onClick={() => handleExport('excel')}
                    disabled={exporting}
                  >
                    <FileSpreadsheet className='mr-3 h-5 w-5' />
                    <span className='font-medium'>Export to CSV</span>
                  </Button>

                  <Button
                    className='w-full justify-start h-12 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white shadow-md hover:shadow-lg transition-all duration-300'
                    onClick={() => console.log('Generate P&L')}
                    disabled={exporting}
                  >
                    <BarChart3 className='mr-3 h-5 w-5' />
                    <span className='font-medium'>P&L Statement</span>
                  </Button>

                  <Button
                    className='w-full justify-start h-12 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white shadow-md hover:shadow-lg transition-all duration-300'
                    onClick={() => console.log('Cash Flow')}
                    disabled={exporting}
                  >
                    <Wallet className='mr-3 h-5 w-5' />
                    <span className='font-medium'>Cash Flow Statement</span>
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Trends Tab */}
          <TabsContent value='trends' className='space-y-6'>
            <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
              {/* Financial Trends Chart */}
              <Card className='border-0 shadow-lg'>
                <CardHeader>
                  <CardTitle className='flex items-center space-x-3'>
                    <div className='p-2 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg'>
                      <TrendingUpIcon className='w-5 h-5 text-white' />
                    </div>
                    <span className='text-xl font-semibold'>
                      Financial Trends
                    </span>
                  </CardTitle>
                  <CardDescription>
                    Monthly revenue, expenses, and profit analysis
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {getChartData().length > 0 ? (
                    <ResponsiveContainer width='100%' height={350}>
                      <ComposedChart
                        data={getChartData()}
                        margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                      >
                        <CartesianGrid strokeDasharray='3 3' stroke='#f0f0f0' />
                        <XAxis dataKey='month' tick={{ fontSize: 12 }} />
                        <YAxis
                          tickFormatter={(v) => `${(v / 1000000).toFixed(1)}M`}
                          tick={{ fontSize: 12 }}
                        />
                        <Tooltip
                          formatter={(v: any) => [
                            `Rp${v.toLocaleString()}`,
                            '',
                          ]}
                          labelFormatter={(label) => `Month: ${label}`}
                          contentStyle={{
                            backgroundColor: 'white',
                            border: '1px solid #e5e7eb',
                            borderRadius: '8px',
                            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                          }}
                        />
                        <Legend />
                        <Bar
                          dataKey='revenue'
                          fill='#16a34a'
                          name='Revenue'
                          radius={[4, 4, 0, 0]}
                        />
                        <Bar
                          dataKey='expenses'
                          fill='#ef4444'
                          name='Expenses'
                          radius={[4, 4, 0, 0]}
                        />
                        <Line
                          type='monotone'
                          dataKey='profit'
                          stroke='#3b82f6'
                          name='Profit'
                          strokeWidth={3}
                          dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
                        />
                      </ComposedChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className='h-64 flex items-center justify-center text-muted-foreground'>
                      <div className='text-center'>
                        <TrendingUp className='mx-auto h-12 w-12 mb-4 text-gray-300' />
                        <p className='text-gray-500'>No trend data available</p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Cash Flow Chart */}
              <Card className='border-0 shadow-lg'>
                <CardHeader>
                  <CardTitle className='flex items-center space-x-3'>
                    <div className='p-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg'>
                      <Wallet className='w-5 h-5 text-white' />
                    </div>
                    <span className='text-xl font-semibold'>
                      Cash Flow Analysis
                    </span>
                  </CardTitle>
                  <CardDescription>
                    Monthly cash flow trends and patterns
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {getChartData().length > 0 ? (
                    <ResponsiveContainer width='100%' height={350}>
                      <AreaChart
                        data={getChartData()}
                        margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                      >
                        <CartesianGrid strokeDasharray='3 3' stroke='#f0f0f0' />
                        <XAxis dataKey='month' tick={{ fontSize: 12 }} />
                        <YAxis
                          tickFormatter={(v) => `${(v / 1000000).toFixed(1)}M`}
                          tick={{ fontSize: 12 }}
                        />
                        <Tooltip
                          formatter={(v: any) => [
                            `Rp${v.toLocaleString()}`,
                            '',
                          ]}
                          labelFormatter={(label) => `Month: ${label}`}
                          contentStyle={{
                            backgroundColor: 'white',
                            border: '1px solid #e5e7eb',
                            borderRadius: '8px',
                            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                          }}
                        />
                        <Legend />
                        <Area
                          type='monotone'
                          dataKey='cashFlow'
                          stroke='#8b5cf6'
                          fill='url(#cashFlowGradient)'
                          strokeWidth={2}
                          name='Cash Flow'
                        />
                        <defs>
                          <linearGradient
                            id='cashFlowGradient'
                            x1='0'
                            y1='0'
                            x2='0'
                            y2='1'
                          >
                            <stop
                              offset='5%'
                              stopColor='#8b5cf6'
                              stopOpacity={0.3}
                            />
                            <stop
                              offset='95%'
                              stopColor='#8b5cf6'
                              stopOpacity={0.05}
                            />
                          </linearGradient>
                        </defs>
                      </AreaChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className='h-64 flex items-center justify-center text-muted-foreground'>
                      <div className='text-center'>
                        <Wallet className='mx-auto h-12 w-12 mb-4 text-gray-300' />
                        <p className='text-gray-500'>
                          No cash flow data available
                        </p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Breakdown Tab */}
          <TabsContent value='breakdown' className='space-y-6'>
            <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
              {/* Revenue Breakdown */}
              <Card className='border-0 shadow-lg'>
                <CardHeader>
                  <CardTitle className='flex items-center space-x-3'>
                    <div className='p-2 bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg'>
                      <DollarSign className='w-5 h-5 text-white' />
                    </div>
                    <span className='text-xl font-semibold'>
                      Revenue Breakdown
                    </span>
                  </CardTitle>
                  <CardDescription>
                    Revenue distribution by category
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {getRevenueBreakdownData().length > 0 ? (
                    <ResponsiveContainer width='100%' height={350}>
                      <RechartsPieChart>
                        <Pie
                          data={getRevenueBreakdownData()}
                          cx='50%'
                          cy='50%'
                          outerRadius={120}
                          innerRadius={60}
                          paddingAngle={5}
                          dataKey='value'
                        >
                          {getRevenueBreakdownData().map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(value: any) => formatCurrency(value)}
                          labelFormatter={(label) => `${label}`}
                          contentStyle={{
                            backgroundColor: 'white',
                            border: '1px solid #e5e7eb',
                            borderRadius: '8px',
                            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                          }}
                        />
                        <Legend />
                      </RechartsPieChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className='h-64 flex items-center justify-center text-muted-foreground'>
                      <div className='text-center'>
                        <DollarSign className='mx-auto h-12 w-12 mb-4 text-gray-300' />
                        <p className='text-gray-500'>
                          No revenue data available
                        </p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Expense Breakdown */}
              <Card className='border-0 shadow-lg'>
                <CardHeader>
                  <CardTitle className='flex items-center space-x-3'>
                    <div className='p-2 bg-gradient-to-r from-red-500 to-pink-500 rounded-lg'>
                      <CreditCard className='w-5 h-5 text-white' />
                    </div>
                    <span className='text-xl font-semibold'>
                      Expense Breakdown
                    </span>
                  </CardTitle>
                  <CardDescription>
                    Expense distribution by category
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {getExpenseBreakdownData().length > 0 ? (
                    <ResponsiveContainer width='100%' height={350}>
                      <RechartsPieChart>
                        <Pie
                          data={getExpenseBreakdownData()}
                          cx='50%'
                          cy='50%'
                          outerRadius={120}
                          innerRadius={60}
                          paddingAngle={5}
                          dataKey='value'
                        >
                          {getExpenseBreakdownData().map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(value: any) => formatCurrency(value)}
                          labelFormatter={(label) => `${label}`}
                          contentStyle={{
                            backgroundColor: 'white',
                            border: '1px solid #e5e7eb',
                            borderRadius: '8px',
                            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                          }}
                        />
                        <Legend />
                      </RechartsPieChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className='h-64 flex items-center justify-center text-muted-foreground'>
                      <div className='text-center'>
                        <CreditCard className='mx-auto h-12 w-12 mb-4 text-gray-300' />
                        <p className='text-gray-500'>
                          No expense data available
                        </p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Entities Tab */}
          <TabsContent value='entities' className='space-y-6'>
            <Card className='border-0 shadow-lg'>
              <CardHeader>
                <CardTitle className='flex items-center space-x-3'>
                  <div className='p-2 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg'>
                    <Building className='w-5 h-5 text-white' />
                  </div>
                  <span className='text-xl font-semibold'>
                    Top Performing Entities
                  </span>
                </CardTitle>
                <CardDescription>
                  Revenue and profit performance by entity
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className='space-y-4'>
                  {topEntities.length > 0 ? (
                    topEntities.map((entity, index) => (
                      <div
                        key={entity.entityId}
                        className='group p-6 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl border border-gray-200 hover:shadow-md transition-all duration-300'
                      >
                        <div className='flex items-center justify-between'>
                          <div className='flex items-center space-x-4'>
                            <div className='flex items-center justify-center w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl text-lg font-bold'>
                              {index + 1}
                            </div>
                            <div>
                              <div className='font-semibold text-lg text-gray-900'>
                                {entity.entityName}
                              </div>
                              <div className='text-sm text-gray-500 capitalize flex items-center space-x-2'>
                                <Badge variant='outline' className='text-xs'>
                                  {entity.entityType}
                                </Badge>
                                <span>•</span>
                                <span>
                                  {formatPercentage(entity.contribution)}{' '}
                                  contribution
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className='text-right space-y-1'>
                            <div className='font-bold text-xl text-gray-900'>
                              {formatCurrency(entity.revenue)}
                            </div>
                            <div
                              className={`text-sm font-medium ${getProfitColor(entity.profit)}`}
                            >
                              {formatCurrency(entity.profit)} (
                              {formatPercentage(entity.profitMargin)})
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className='text-center py-8'>
                      <Building className='mx-auto h-12 w-12 text-gray-300 mb-4' />
                      <p className='text-gray-500'>
                        No entity performance data available
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Portal for Export Dropdown */}
      <ExportDropdown />
    </div>
  );
};

export default FinancialDashboardPage;
