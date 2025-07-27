import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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
  Clock
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';
import { 
  financialReportService, 
  FinancialSummary, 
  EntityFinancialData, 
  MonthlyFinancialData,
  RevenueBreakdown,
  ExpenseBreakdown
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
  AreaChart
} from 'recharts';

const FinancialDashboardPage: React.FC = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [progress, setProgress] = useState(0);
  
  const [summary, setSummary] = useState<FinancialSummary | null>(null);
  const [topEntities, setTopEntities] = useState<EntityFinancialData[]>([]);
  const [recentTrends, setRecentTrends] = useState<MonthlyFinancialData[]>([]);
  const [revenueBreakdown, setRevenueBreakdown] = useState<RevenueBreakdown | null>(null);
  const [expenseBreakdown, setExpenseBreakdown] = useState<ExpenseBreakdown | null>(null);

  // Enhanced data loading with progress tracking
  const loadFinancialData = useCallback(async () => {
    try {
      setError(null);
      setProgress(0);
      setLoading(true);
      
      console.log('FinancialDashboard: Starting data load...');
      setProgress(10);

      // Load dashboard data with enhanced error handling
      const dashboardData = await financialReportService.getDashboardData();
      setProgress(40);
      
      console.log('FinancialDashboard: Dashboard data loaded:', dashboardData);
      
      setSummary(dashboardData.summary);
      setTopEntities(dashboardData.topEntities);
      setRecentTrends(dashboardData.recentTrends);

      // Load additional breakdowns with error handling
      try {
        setProgress(60);
        const [revenue, expenses] = await Promise.all([
          financialReportService.getRevenueBreakdown(),
          financialReportService.getExpenseBreakdown()
        ]);
        
        setProgress(80);
        setRevenueBreakdown(revenue);
        setExpenseBreakdown(expenses);
        
        console.log('FinancialDashboard: Breakdown data loaded:', { revenue, expenses });
      } catch (breakdownError) {
        console.warn('FinancialDashboard: Error loading breakdowns, using defaults:', breakdownError);
        // Set default values if breakdowns fail
        setRevenueBreakdown({
          salesRevenue: dashboardData.summary.totalRevenue,
          serviceRevenue: 0,
          otherRevenue: 0,
          totalRevenue: dashboardData.summary.totalRevenue
        });
        setExpenseBreakdown({
          costOfGoodsSold: dashboardData.summary.totalExpenses,
          operatingExpenses: 0,
          administrativeExpenses: 0,
          otherExpenses: 0,
          totalExpenses: dashboardData.summary.totalExpenses
        });
      }

      setProgress(100);
      setLastUpdated(new Date());
      console.log('FinancialDashboard: Data loading completed successfully');

    } catch (error) {
      console.error('FinancialDashboard: Error loading financial data:', error);
      setError('Failed to load financial data. Please try again.');
      toast({
        title: "Error",
        description: "Failed to load financial data. Using default values.",
        variant: "destructive"
      });
      
      // Set default values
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
        monthlyGrowth: 0
      };
      
      setSummary(defaultSummary);
      setTopEntities([]);
      setRecentTrends([]);
      setRevenueBreakdown({
        salesRevenue: 0,
        serviceRevenue: 0,
        otherRevenue: 0,
        totalRevenue: 0
      });
      setExpenseBreakdown({
        costOfGoodsSold: 0,
        operatingExpenses: 0,
        administrativeExpenses: 0,
        otherExpenses: 0,
        totalExpenses: 0
      });
    } finally {
      setLoading(false);
      setProgress(0);
    }
  }, [toast]);

  // Refresh data function
  const refreshData = async () => {
    setRefreshing(true);
    try {
      await loadFinancialData();
      toast({
        title: "Success",
        description: "Financial data refreshed successfully",
      });
    } catch (error) {
      console.error('FinancialDashboard: Error refreshing data:', error);
      toast({
        title: "Error",
        description: "Failed to refresh financial data",
        variant: "destructive",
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
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  const getGrowthIcon = (value: number) => {
    return value >= 0 ? (
      <TrendingUp className="h-4 w-4 text-green-600" />
    ) : (
      <TrendingDown className="h-4 w-4 text-red-600" />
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
      cashFlow: Math.max(0, (trend.revenue || 0) - (trend.expenses || 0)), // Using profit as cash flow approximation
    }));
  };

  const getFinancialPieData = () => {
    if (!summary) return [];
    
    return [
      {
        name: "Revenue",
        value: Math.max(0, summary.totalRevenue || 0),
        color: "#3b82f6",
      },
      {
        name: "Expenses",
        value: Math.max(0, summary.totalExpenses || 0),
        color: "#ef4444",
      },
      {
        name: "Profit",
        value: Math.max(0, summary.netProfit || 0),
        color: "#10b981",
      },
    ].filter(item => item.value > 0);
  };

  const getRevenueBreakdownData = () => {
    if (!revenueBreakdown) return [];
    
    return [
      {
        name: "Sales Revenue",
        value: Math.max(0, revenueBreakdown.salesRevenue || 0),
        color: "#3b82f6",
      },
      {
        name: "Service Revenue",
        value: Math.max(0, revenueBreakdown.serviceRevenue || 0),
        color: "#8b5cf6",
      },
      {
        name: "Other Revenue",
        value: Math.max(0, revenueBreakdown.otherRevenue || 0),
        color: "#06b6d4",
      },
    ].filter(item => item.value > 0);
  };

  const getExpenseBreakdownData = () => {
    if (!expenseBreakdown) return [];
    
    return [
      {
        name: "Cost of Goods Sold",
        value: Math.max(0, expenseBreakdown.costOfGoodsSold || 0),
        color: "#ef4444",
      },
      {
        name: "Operating Expenses",
        value: Math.max(0, expenseBreakdown.operatingExpenses || 0),
        color: "#f97316",
      },
      {
        name: "Administrative Expenses",
        value: Math.max(0, expenseBreakdown.administrativeExpenses || 0),
        color: "#eab308",
      },
      {
        name: "Other Expenses",
        value: Math.max(0, expenseBreakdown.otherExpenses || 0),
        color: "#84cc16",
      },
    ].filter(item => item.value > 0);
  };

  // Export functions
  const exportToPDF = async () => {
    try {
      setExporting(true);
      
      if (!summary) {
        toast({
          title: "Error",
          description: "No financial data available for export",
          variant: "destructive"
        });
        return;
      }

      // Create PDF document
      const doc = new jsPDF();
      
      // Add header
      doc.setFontSize(20);
      doc.text('MBG FOOD ERP - FINANCIAL REPORT', 20, 20);
      
      doc.setFontSize(12);
      doc.text(`Generated on: ${new Date().toLocaleDateString('id-ID')}`, 20, 30);
      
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
        ['Monthly Growth', formatPercentage(summary.monthlyGrowth)]
      ];

      autoTable(doc, {
        startY: yPosition,
        head: [['Metric', 'Value']],
        body: summaryData,
        theme: 'grid',
        headStyles: { fillColor: [41, 128, 185] },
        styles: { fontSize: 9 }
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
        ['Net Working Capital', formatCurrency(summary.accountsReceivable + summary.inventoryValue - summary.accountsPayable)]
      ];

      autoTable(doc, {
        startY: yPosition,
        head: [['Account', 'Value']],
        body: accountsData,
        theme: 'grid',
        headStyles: { fillColor: [41, 128, 185] },
        styles: { fontSize: 9 }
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
          formatPercentage(entity.contribution)
        ]);

        autoTable(doc, {
          startY: yPosition,
          head: [['Rank', 'Entity Name', 'Type', 'Revenue', 'Profit', 'Margin', 'Contribution']],
          body: entitiesData,
          theme: 'grid',
          headStyles: { fillColor: [41, 128, 185] },
          styles: { fontSize: 8 }
        });

        yPosition = (doc as any).lastAutoTable.finalY + 15;
      }

      // Monthly Trends
      if (recentTrends.length > 0) {
        doc.setFontSize(16);
        doc.text('MONTHLY TRENDS (Last 6 Months)', 20, yPosition);
        yPosition += 10;

        const trendsData = recentTrends.slice(-6).map(trend => [
          trend.month,
          formatCurrency(trend.revenue),
          formatCurrency(trend.expenses),
          formatCurrency(trend.profit),
          formatPercentage(trend.profitMargin)
        ]);

        autoTable(doc, {
          startY: yPosition,
          head: [['Month', 'Revenue', 'Expenses', 'Profit', 'Margin']],
          body: trendsData,
          theme: 'grid',
          headStyles: { fillColor: [41, 128, 185] },
          styles: { fontSize: 8 }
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
          ['Total Revenue', formatCurrency(revenueBreakdown.totalRevenue)]
        ];

        autoTable(doc, {
          startY: yPosition,
          head: [['Category', 'Amount']],
          body: revenueData,
          theme: 'grid',
          headStyles: { fillColor: [41, 128, 185] },
          styles: { fontSize: 9 }
        });

        yPosition = (doc as any).lastAutoTable.finalY + 15;
      }

      // Expense Breakdown
      if (expenseBreakdown) {
        doc.setFontSize(16);
        doc.text('EXPENSE BREAKDOWN', 20, yPosition);
        yPosition += 10;

        const expenseData = [
          ['Cost of Goods Sold', formatCurrency(expenseBreakdown.costOfGoodsSold)],
          ['Operating Expenses', formatCurrency(expenseBreakdown.operatingExpenses)],
          ['Administrative Expenses', formatCurrency(expenseBreakdown.administrativeExpenses)],
          ['Other Expenses', formatCurrency(expenseBreakdown.otherExpenses)],
          ['Total Expenses', formatCurrency(expenseBreakdown.totalExpenses)]
        ];

        autoTable(doc, {
          startY: yPosition,
          head: [['Category', 'Amount']],
          body: expenseData,
          theme: 'grid',
          headStyles: { fillColor: [41, 128, 185] },
          styles: { fontSize: 9 }
        });
      }

      // Footer
      const pageCount = doc.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.text(`Page ${i} of ${pageCount}`, 20, doc.internal.pageSize.height - 10);
        doc.text('Report generated by MBG Food ERP System', 20, doc.internal.pageSize.height - 5);
      }

      // Save PDF
      doc.save(`financial-report-${new Date().toISOString().split('T')[0]}.pdf`);

      toast({
        title: "Success",
        description: "Financial report exported as PDF",
      });
    } catch (error) {
      console.error('Error exporting PDF:', error);
      toast({
        title: "Error",
        description: "Failed to export PDF report",
        variant: "destructive"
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
          title: "Error",
          description: "No P&L data available for export",
          variant: "destructive"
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
        ['Other Revenue', formatCurrency(revenueBreakdown.otherRevenue)]
      ];

      autoTable(doc, {
        startY: yPosition,
        body: revenueData,
        theme: 'grid',
        styles: { fontSize: 10 }
      });

      yPosition = (doc as any).lastAutoTable.finalY + 5;

      // Total Revenue
      doc.setFontSize(12);
      doc.setFont(undefined, 'bold');
      doc.text(`Total Revenue: ${formatCurrency(revenueBreakdown.totalRevenue)}`, 20, yPosition);
      yPosition += 15;

      // Expenses Section
      doc.setFontSize(16);
      doc.text('EXPENSES', 20, yPosition);
      yPosition += 10;

      const expenseData = [
        ['Cost of Goods Sold', formatCurrency(expenseBreakdown.costOfGoodsSold)],
        ['Operating Expenses', formatCurrency(expenseBreakdown.operatingExpenses)],
        ['Administrative Expenses', formatCurrency(expenseBreakdown.administrativeExpenses)],
        ['Other Expenses', formatCurrency(expenseBreakdown.otherExpenses)]
      ];

      autoTable(doc, {
        startY: yPosition,
        body: expenseData,
        theme: 'grid',
        styles: { fontSize: 10 }
      });

      yPosition = (doc as any).lastAutoTable.finalY + 5;

      // Total Expenses
      doc.setFontSize(12);
      doc.setFont(undefined, 'bold');
      doc.text(`Total Expenses: ${formatCurrency(expenseBreakdown.totalExpenses)}`, 20, yPosition);
      yPosition += 15;

      // Net Profit
      doc.setFontSize(14);
      doc.setFont(undefined, 'bold');
      const netProfit = revenueBreakdown.totalRevenue - expenseBreakdown.totalExpenses;
      doc.text(`NET PROFIT: ${formatCurrency(netProfit)}`, 20, yPosition);
      yPosition += 10;
      doc.setFontSize(12);
      doc.text(`Profit Margin: ${formatPercentage((netProfit / revenueBreakdown.totalRevenue) * 100)}`, 20, yPosition);

      // Footer
      const pageCount = doc.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.text(`Page ${i} of ${pageCount}`, 20, doc.internal.pageSize.height - 10);
        doc.text('P&L Statement generated by MBG Food ERP System', 20, doc.internal.pageSize.height - 5);
      }

      doc.save(`pl-statement-${new Date().toISOString().split('T')[0]}.pdf`);

      toast({
        title: "Success",
        description: "P&L Statement exported as PDF",
      });
    } catch (error) {
      console.error('Error exporting P&L:', error);
      toast({
        title: "Error",
        description: "Failed to export P&L Statement",
        variant: "destructive"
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
          title: "Error",
          description: "No cash flow data available for export",
          variant: "destructive"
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
        ['Accounts Receivable', `(${formatCurrency(summary.accountsReceivable)})`],
        ['Accounts Payable', formatCurrency(summary.accountsPayable)],
        ['Inventory Changes', formatCurrency(summary.inventoryValue)]
      ];

      autoTable(doc, {
        startY: yPosition,
        body: operatingData,
        theme: 'grid',
        styles: { fontSize: 10 }
      });

      yPosition = (doc as any).lastAutoTable.finalY + 5;

      // Net Operating Cash Flow
      doc.setFontSize(12);
      doc.setFont(undefined, 'bold');
      doc.text(`Net Operating Cash Flow: ${formatCurrency(summary.cashFlow)}`, 20, yPosition);
      yPosition += 20;

      // Investing Cash Flow
      doc.setFontSize(16);
      doc.text('INVESTING CASH FLOW', 20, yPosition);
      yPosition += 10;

      const investingData = [
        ['Asset Purchases', formatCurrency(0)],
        ['Asset Sales', formatCurrency(0)],
        ['Net Investing Cash Flow', formatCurrency(0)]
      ];

      autoTable(doc, {
        startY: yPosition,
        body: investingData,
        theme: 'grid',
        styles: { fontSize: 10 }
      });

      yPosition = (doc as any).lastAutoTable.finalY + 20;

      // Financing Cash Flow
      doc.setFontSize(16);
      doc.text('FINANCING CASH FLOW', 20, yPosition);
      yPosition += 10;

      const financingData = [
        ['Debt Issuance', formatCurrency(0)],
        ['Debt Repayment', formatCurrency(0)],
        ['Net Financing Cash Flow', formatCurrency(0)]
      ];

      autoTable(doc, {
        startY: yPosition,
        body: financingData,
        theme: 'grid',
        styles: { fontSize: 10 }
      });

      yPosition = (doc as any).lastAutoTable.finalY + 15;

      // Net Cash Flow
      doc.setFontSize(14);
      doc.setFont(undefined, 'bold');
      doc.text(`NET CASH FLOW: ${formatCurrency(summary.cashFlow)}`, 20, yPosition);

      // Footer
      const pageCount = doc.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.text(`Page ${i} of ${pageCount}`, 20, doc.internal.pageSize.height - 10);
        doc.text('Cash Flow Statement generated by MBG Food ERP System', 20, doc.internal.pageSize.height - 5);
      }

      doc.save(`cash-flow-statement-${new Date().toISOString().split('T')[0]}.pdf`);

      toast({
        title: "Success",
        description: "Cash Flow Statement exported as PDF",
      });
    } catch (error) {
      console.error('Error exporting Cash Flow:', error);
      toast({
        title: "Error",
        description: "Failed to export Cash Flow Statement",
        variant: "destructive"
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
          title: "Error",
          description: "No AR/AP data available for export",
          variant: "destructive"
        });
        return;
      }

      const doc = new jsPDF();
      
      // Header
      doc.setFontSize(20);
      doc.text('MBG FOOD ERP - AR/AP AGING REPORT', 20, 20);
      
      doc.setFontSize(12);
      doc.text(`Generated on: ${new Date().toLocaleDateString('id-ID')}`, 20, 30);
      
      let yPosition = 45;

      // Accounts Receivable Aging
      doc.setFontSize(16);
      doc.text('ACCOUNTS RECEIVABLE AGING', 20, yPosition);
      yPosition += 10;

      const arAgingData = [
        ['Current (0-30 days)', formatCurrency(summary.accountsReceivable * 0.6)],
        ['31-60 days', formatCurrency(summary.accountsReceivable * 0.25)],
        ['61-90 days', formatCurrency(summary.accountsReceivable * 0.1)],
        ['Over 90 days', formatCurrency(summary.accountsReceivable * 0.05)],
        ['Total AR', formatCurrency(summary.accountsReceivable)]
      ];

      autoTable(doc, {
        startY: yPosition,
        head: [['Aging Period', 'Amount']],
        body: arAgingData,
        theme: 'grid',
        headStyles: { fillColor: [41, 128, 185] },
        styles: { fontSize: 10 }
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
        ['Total AP', formatCurrency(summary.accountsPayable)]
      ];

      autoTable(doc, {
        startY: yPosition,
        head: [['Aging Period', 'Amount']],
        body: apAgingData,
        theme: 'grid',
        headStyles: { fillColor: [41, 128, 185] },
        styles: { fontSize: 10 }
      });

      yPosition = (doc as any).lastAutoTable.finalY + 15;

      // Summary
      doc.setFontSize(14);
      doc.setFont(undefined, 'bold');
      doc.text('SUMMARY', 20, yPosition);
      yPosition += 10;

      const summaryData = [
        ['Net Working Capital', formatCurrency(summary.accountsReceivable - summary.accountsPayable)],
        ['Days Sales Outstanding', '45 days'],
        ['Days Payable Outstanding', '30 days'],
        ['Cash Conversion Cycle', '15 days']
      ];

      autoTable(doc, {
        startY: yPosition,
        body: summaryData,
        theme: 'grid',
        styles: { fontSize: 10 }
      });

      // Footer
      const pageCount = doc.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.text(`Page ${i} of ${pageCount}`, 20, doc.internal.pageSize.height - 10);
        doc.text('AR/AP Aging Report generated by MBG Food ERP System', 20, doc.internal.pageSize.height - 5);
      }

      doc.save(`ar-ap-aging-${new Date().toISOString().split('T')[0]}.pdf`);

      toast({
        title: "Success",
        description: "AR/AP Aging Report exported as PDF",
      });
    } catch (error) {
      console.error('Error exporting AR/AP Aging:', error);
      toast({
        title: "Error",
        description: "Failed to export AR/AP Aging Report",
        variant: "destructive"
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
          title: "Error",
          description: "No financial data available for export",
          variant: "destructive"
        });
        return;
      }

      // Generate Excel content
      const excelContent = generateExcelContent();
      
      // Create blob and download
      const blob = new Blob([excelContent], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `financial-report-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      toast({
        title: "Success",
        description: "Financial report exported as CSV",
      });
    } catch (error) {
      console.error('Error exporting Excel:', error);
      toast({
        title: "Error",
        description: "Failed to export CSV report",
        variant: "destructive"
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
      ['Net Working Capital', formatCurrency(summary.accountsReceivable + summary.inventoryValue - summary.accountsPayable)],
      [],
      
      // Top Entities
      ['TOP PERFORMING ENTITIES'],
      ['Rank', 'Entity Name', 'Entity Type', 'Revenue', 'Profit', 'Profit Margin', 'Contribution'],
      ...topEntities.map((entity, index) => [
        index + 1,
        entity.entityName,
        entity.entityType,
        formatCurrency(entity.revenue),
        formatCurrency(entity.profit),
        formatPercentage(entity.profitMargin),
        formatPercentage(entity.contribution)
      ]),
      [],
      
      // Monthly Trends
      ['MONTHLY TRENDS (Last 6 Months)'],
      ['Month', 'Revenue', 'Expenses', 'Profit', 'Profit Margin'],
      ...recentTrends.slice(-6).map(trend => [
        trend.month,
        formatCurrency(trend.revenue),
        formatCurrency(trend.expenses),
        formatCurrency(trend.profit),
        formatPercentage(trend.profitMargin)
      ]),
      [],
      
      // Revenue Breakdown
      ['REVENUE BREAKDOWN'],
      ['Category', 'Amount'],
      ...(revenueBreakdown ? [
        ['Sales Revenue', formatCurrency(revenueBreakdown.salesRevenue)],
        ['Service Revenue', formatCurrency(revenueBreakdown.serviceRevenue)],
        ['Other Revenue', formatCurrency(revenueBreakdown.otherRevenue)],
        ['Total Revenue', formatCurrency(revenueBreakdown.totalRevenue)]
      ] : [['No revenue breakdown data available', '']]),
      [],
      
      // Expense Breakdown
      ['EXPENSE BREAKDOWN'],
      ['Category', 'Amount'],
      ...(expenseBreakdown ? [
        ['Cost of Goods Sold', formatCurrency(expenseBreakdown.costOfGoodsSold)],
        ['Operating Expenses', formatCurrency(expenseBreakdown.operatingExpenses)],
        ['Administrative Expenses', formatCurrency(expenseBreakdown.administrativeExpenses)],
        ['Other Expenses', formatCurrency(expenseBreakdown.otherExpenses)],
        ['Total Expenses', formatCurrency(expenseBreakdown.totalExpenses)]
      ] : [['No expense breakdown data available', '']]),
      [],
      
      // Footer
      ['Report generated by MBG Food ERP System']
    ];

    // Convert to CSV string
    return csvContent.map(row => 
      row.map(cell => `"${cell}"`).join(',')
    ).join('\n');
  };

  const handleExport = async (format: 'pdf' | 'excel') => {
    if (format === 'pdf') {
      await exportToPDF();
    } else {
      await exportToExcel();
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold">Financial Dashboard</h1>
            <p className="text-muted-foreground">Comprehensive financial overview and analysis</p>
          </div>
        </div>
        
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Loading Financial Data...
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
                <span className="text-sm text-muted-foreground">{progress}%</span>
              </div>
              <div className="animate-pulse space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="h-24 bg-gray-200 rounded-lg"></div>
                  ))}
                </div>
                <div className="h-64 bg-gray-200 rounded-lg"></div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error || !summary) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold">Financial Dashboard</h1>
            <p className="text-muted-foreground">Comprehensive financial overview and analysis</p>
          </div>
        </div>
        
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-8">
              {error ? (
                <>
                  <AlertCircle className="mx-auto h-12 w-12 text-red-500 mb-4" />
                  <h3 className="text-lg font-semibold mb-2 text-red-600">Error loading financial data</h3>
                  <p className="text-muted-foreground mb-4">{error}</p>
                </>
              ) : (
                <>
                  <BarChart3 className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No financial data available</h3>
                  <p className="text-muted-foreground mb-4">
                    Financial reports will appear here once data is available.
                  </p>
                </>
              )}
              <div className="flex gap-2 justify-center">
                <Button onClick={loadFinancialData} variant="outline">
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Try Again
                </Button>
                <Button onClick={refreshData} variant="outline" disabled={refreshing}>
                  <RefreshCw className={`mr-2 h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
                  {refreshing ? 'Refreshing...' : 'Refresh'}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <BarChart3 className="h-6 w-6" />
              Financial Dashboard
            </h1>
            <p className="text-muted-foreground">
              Comprehensive financial overview and performance metrics
              {lastUpdated && (
                <span className="block text-xs text-muted-foreground mt-1">
                  Last updated: {lastUpdated.toLocaleString('id-ID')}
                </span>
              )}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            onClick={refreshData}
            disabled={refreshing}
          >
            <RefreshCw className={`mr-2 h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </Button>
          
          {/* Export Dropdown */}
          <div className="relative">
            <Button 
              variant="outline" 
              onClick={() => document.getElementById('export-dropdown')?.classList.toggle('hidden')}
              disabled={exporting}
            >
              <Download className="mr-2 h-4 w-4" />
              {exporting ? 'Exporting...' : 'Export'}
            </Button>
            
            <div 
              id="export-dropdown" 
              className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-md shadow-lg z-50 hidden"
            >
              <div className="py-1">
                <button
                  onClick={() => {
                    handleExport('pdf');
                    document.getElementById('export-dropdown')?.classList.add('hidden');
                  }}
                  className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  disabled={exporting}
                >
                  <FileText className="mr-2 h-4 w-4" />
                  Export as PDF
                </button>
                <button
                  onClick={() => {
                    handleExport('excel');
                    document.getElementById('export-dropdown')?.classList.add('hidden');
                  }}
                  className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  disabled={exporting}
                >
                  <FileSpreadsheet className="mr-2 h-4 w-4" />
                  Export as CSV
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(summary.totalRevenue)}</div>
            <div className="flex items-center text-xs text-muted-foreground mt-1">
              {getGrowthIcon(summary.monthlyGrowth)}
              <span className="ml-1">{formatPercentage(Math.abs(summary.monthlyGrowth))} from last month</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Net Profit</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getProfitColor(summary.netProfit)}`}>
              {formatCurrency(summary.netProfit)}
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              {formatPercentage(summary.profitMargin)} margin
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Assets</CardTitle>
            <Building className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(summary.totalAssets)}</div>
            <div className="text-xs text-muted-foreground mt-1">
              Net worth: {formatCurrency(summary.netWorth)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Cash Flow</CardTitle>
            <Wallet className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getProfitColor(summary.cashFlow)}`}>
              {formatCurrency(summary.cashFlow)}
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              Operating cash flow
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Analysis */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="entities">Top Entities</TabsTrigger>
          <TabsTrigger value="trends">Trends</TabsTrigger>
          <TabsTrigger value="breakdown">Breakdown</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Accounts Summary */}
            <Card>
              <CardHeader>
                <CardTitle>Accounts Summary</CardTitle>
                <CardDescription>Current financial position</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Accounts Receivable</span>
                  <span className="font-medium">{formatCurrency(summary.accountsReceivable)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Accounts Payable</span>
                  <span className="font-medium">{formatCurrency(summary.accountsPayable)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Inventory Value</span>
                  <span className="font-medium">{formatCurrency(summary.inventoryValue)}</span>
                </div>
                <div className="flex justify-between items-center border-t pt-2">
                  <span className="text-sm font-medium">Net Working Capital</span>
                  <span className="font-bold">
                    {formatCurrency(summary.accountsReceivable + summary.inventoryValue - summary.accountsPayable)}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Common financial tasks</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  className="w-full justify-start" 
                  variant="outline"
                  onClick={() => handleExport('pdf')}
                  disabled={exporting}
                >
                  <FileText className="mr-2 h-4 w-4" />
                  Export Financial Report (PDF)
                </Button>
                <Button 
                  className="w-full justify-start" 
                  variant="outline"
                  onClick={() => handleExport('excel')}
                  disabled={exporting}
                >
                  <FileSpreadsheet className="mr-2 h-4 w-4" />
                  Export Financial Report (CSV)
                </Button>
                <Button 
                  className="w-full justify-start" 
                  variant="outline"
                  onClick={exportPLStatement}
                  disabled={exporting}
                >
                  <BarChart3 className="mr-2 h-4 w-4" />
                  Generate P&L Statement
                </Button>
                <Button 
                  className="w-full justify-start" 
                  variant="outline"
                  onClick={exportCashFlowStatement}
                  disabled={exporting}
                >
                  <PieChart className="mr-2 h-4 w-4" />
                  View Cash Flow Statement
                </Button>
                <Button 
                  className="w-full justify-start" 
                  variant="outline"
                  onClick={exportARAPAging}
                  disabled={exporting}
                >
                  <CreditCard className="mr-2 h-4 w-4" />
                  Review AR/AP Aging
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="entities" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Top Performing Entities</CardTitle>
              <CardDescription>Revenue and profit by entity</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {topEntities.map((entity, index) => (
                  <div key={entity.entityId} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center justify-center w-8 h-8 bg-primary text-primary-foreground rounded-full text-sm font-medium">
                        {index + 1}
                      </div>
                      <div>
                        <div className="font-medium">{entity.entityName}</div>
                        <div className="text-sm text-muted-foreground capitalize">{entity.entityType}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium">{formatCurrency(entity.revenue)}</div>
                      <div className={`text-sm ${getProfitColor(entity.profit)}`}>
                        {formatCurrency(entity.profit)} ({formatPercentage(entity.profitMargin)})
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="trends" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Financial Trends Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Financial Trends</CardTitle>
                <CardDescription>Monthly revenue, expenses, and profit trends</CardDescription>
              </CardHeader>
              <CardContent>
                {getChartData().length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart
                      data={getChartData()}
                      margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis
                        tickFormatter={(v) => `Rp${(v / 1000000).toFixed(1)}M`}
                      />
                      <Tooltip 
                        formatter={(v: any) => [`Rp${v.toLocaleString()}`, '']}
                        labelFormatter={(label) => `Month: ${label}`}
                      />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="revenue"
                        stroke="#3b82f6"
                        name="Revenue"
                        strokeWidth={2}
                      />
                      <Line
                        type="monotone"
                        dataKey="expenses"
                        stroke="#ef4444"
                        name="Expenses"
                        strokeWidth={2}
                      />
                      <Line
                        type="monotone"
                        dataKey="profit"
                        stroke="#10b981"
                        name="Profit"
                        strokeWidth={2}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-64 flex items-center justify-center text-muted-foreground">
                    <div className="text-center">
                      <TrendingUp className="mx-auto h-12 w-12 mb-4" />
                      <p>No trend data available</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Cash Flow Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Cash Flow Analysis</CardTitle>
                <CardDescription>Monthly cash flow trends</CardDescription>
              </CardHeader>
              <CardContent>
                {getChartData().length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart
                      data={getChartData()}
                      margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis
                        tickFormatter={(v) => `Rp${(v / 1000000).toFixed(1)}M`}
                      />
                      <Tooltip 
                        formatter={(v: any) => [`Rp${v.toLocaleString()}`, '']}
                        labelFormatter={(label) => `Month: ${label}`}
                      />
                      <Legend />
                      <Area
                        type="monotone"
                        dataKey="cashFlow"
                        stroke="#8b5cf6"
                        fill="#8b5cf6"
                        fillOpacity={0.3}
                        name="Cash Flow"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-64 flex items-center justify-center text-muted-foreground">
                    <div className="text-center">
                      <Wallet className="mx-auto h-12 w-12 mb-4" />
                      <p>No cash flow data available</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="breakdown" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Revenue Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle>Revenue Breakdown</CardTitle>
                <CardDescription>Revenue by category</CardDescription>
              </CardHeader>
              <CardContent>
                {getRevenueBreakdownData().length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <RechartsPieChart>
                      <Pie
                        data={getRevenueBreakdownData()}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {getRevenueBreakdownData().map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value: any) => formatCurrency(value)}
                        labelFormatter={(label) => `${label}`}
                      />
                      <Legend />
                    </RechartsPieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-64 flex items-center justify-center text-muted-foreground">
                    <div className="text-center">
                      <DollarSign className="mx-auto h-12 w-12 mb-4" />
                      <p>No revenue data available</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Expense Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle>Expense Breakdown</CardTitle>
                <CardDescription>Expenses by category</CardDescription>
              </CardHeader>
              <CardContent>
                {getExpenseBreakdownData().length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <RechartsPieChart>
                      <Pie
                        data={getExpenseBreakdownData()}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {getExpenseBreakdownData().map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value: any) => formatCurrency(value)}
                        labelFormatter={(label) => `${label}`}
                      />
                      <Legend />
                    </RechartsPieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-64 flex items-center justify-center text-muted-foreground">
                    <div className="text-center">
                      <CreditCard className="mx-auto h-12 w-12 mb-4" />
                      <p>No expense data available</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default FinancialDashboardPage; 