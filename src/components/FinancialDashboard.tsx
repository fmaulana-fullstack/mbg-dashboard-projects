import React, { useState, useEffect } from 'react';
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
  Wallet
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { 
  financialReportService, 
  FinancialSummary, 
  EntityFinancialData, 
  MonthlyFinancialData,
  RevenueBreakdown,
  ExpenseBreakdown
} from '@/services/financialReportService';

interface FinancialDashboardProps {
  className?: string;
}

const FinancialDashboard: React.FC<FinancialDashboardProps> = ({ className }) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<FinancialSummary | null>(null);
  const [topEntities, setTopEntities] = useState<EntityFinancialData[]>([]);
  const [recentTrends, setRecentTrends] = useState<MonthlyFinancialData[]>([]);
  const [revenueBreakdown, setRevenueBreakdown] = useState<RevenueBreakdown | null>(null);
  const [expenseBreakdown, setExpenseBreakdown] = useState<ExpenseBreakdown | null>(null);

  useEffect(() => {
    loadFinancialData();
  }, []);

  const loadFinancialData = async () => {
    try {
      setLoading(true);
      
      // Load dashboard data
      const dashboardData = await financialReportService.getDashboardData();
      setSummary(dashboardData.summary);
      setTopEntities(dashboardData.topEntities);
      setRecentTrends(dashboardData.recentTrends);

      // Load additional breakdowns
      const [revenue, expenses] = await Promise.all([
        financialReportService.getRevenueBreakdown(),
        financialReportService.getExpenseBreakdown()
      ]);
      
      setRevenueBreakdown(revenue);
      setExpenseBreakdown(expenses);

    } catch (error) {
      console.error('Error loading financial data:', error);
      toast({
        title: "Error",
        description: "Failed to load financial data",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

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

  if (loading) {
    return (
      <div className={`space-y-6 ${className}`}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Financial Dashboard
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="animate-pulse space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="h-24 bg-gray-200 rounded-lg"></div>
                ))}
              </div>
              <div className="h-64 bg-gray-200 rounded-lg"></div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!summary) {
    return (
      <div className={`space-y-6 ${className}`}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Financial Dashboard
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8">
              <BarChart3 className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No financial data available</h3>
              <p className="text-muted-foreground mb-4">
                Financial reports will appear here once data is available.
              </p>
              <Button onClick={loadFinancialData} variant="outline">
                <RefreshCw className="mr-2 h-4 w-4" />
                Refresh
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <BarChart3 className="h-6 w-6" />
            Financial Dashboard
          </h2>
          <p className="text-muted-foreground">
            Real-time financial overview and performance metrics
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={loadFinancialData}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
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
                <Button className="w-full justify-start" variant="outline">
                  <Download className="mr-2 h-4 w-4" />
                  Export Financial Report
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <BarChart3 className="mr-2 h-4 w-4" />
                  Generate P&L Statement
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <PieChart className="mr-2 h-4 w-4" />
                  View Cash Flow Statement
                </Button>
                <Button className="w-full justify-start" variant="outline">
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
          <Card>
            <CardHeader>
              <CardTitle>Monthly Trends</CardTitle>
              <CardDescription>Revenue and profit trends over time</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentTrends.slice(-6).map((trend, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="font-medium">{trend.month}</div>
                    <div className="flex items-center space-x-6">
                      <div className="text-right">
                        <div className="text-sm text-muted-foreground">Revenue</div>
                        <div className="font-medium">{formatCurrency(trend.revenue)}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-muted-foreground">Profit</div>
                        <div className={`font-medium ${getProfitColor(trend.profit)}`}>
                          {formatCurrency(trend.profit)}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-muted-foreground">Margin</div>
                        <div className="font-medium">{formatPercentage(trend.profitMargin)}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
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
                {revenueBreakdown && (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Sales Revenue</span>
                      <span className="font-medium">{formatCurrency(revenueBreakdown.salesRevenue)}</span>
                    </div>
                    <Progress value={(revenueBreakdown.salesRevenue / revenueBreakdown.totalRevenue) * 100} />
                    
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Service Revenue</span>
                      <span className="font-medium">{formatCurrency(revenueBreakdown.serviceRevenue)}</span>
                    </div>
                    <Progress value={(revenueBreakdown.serviceRevenue / revenueBreakdown.totalRevenue) * 100} />
                    
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Other Revenue</span>
                      <span className="font-medium">{formatCurrency(revenueBreakdown.otherRevenue)}</span>
                    </div>
                    <Progress value={(revenueBreakdown.otherRevenue / revenueBreakdown.totalRevenue) * 100} />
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
                {expenseBreakdown && (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Cost of Goods Sold</span>
                      <span className="font-medium">{formatCurrency(expenseBreakdown.costOfGoodsSold)}</span>
                    </div>
                    <Progress value={(expenseBreakdown.costOfGoodsSold / expenseBreakdown.totalExpenses) * 100} />
                    
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Operating Expenses</span>
                      <span className="font-medium">{formatCurrency(expenseBreakdown.operatingExpenses)}</span>
                    </div>
                    <Progress value={(expenseBreakdown.operatingExpenses / expenseBreakdown.totalExpenses) * 100} />
                    
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Administrative</span>
                      <span className="font-medium">{formatCurrency(expenseBreakdown.administrativeExpenses)}</span>
                    </div>
                    <Progress value={(expenseBreakdown.administrativeExpenses / expenseBreakdown.totalExpenses) * 100} />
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

export default FinancialDashboard; 