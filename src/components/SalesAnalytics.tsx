
'use client';

import React, { useState, useMemo } from 'react';
import { 
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, 
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend 
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, ShoppingBag, PieChart as PieIcon, CalendarDays, Zap, LayoutDashboard } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SalesAnalyticsProps {
  orders: any[] | null;
  products: any[] | null;
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export default function SalesAnalytics({ orders, products }: SalesAnalyticsProps) {
  const [timeRange, setTimeRange] = useState<'7d' | '30d'>('7d');

  const chartData = useMemo(() => {
    if (!orders) return { salesData: [], categoryData: [] };

    const now = new Date();
    const days = timeRange === '7d' ? 7 : 30;
    const dayMap: Record<string, { date: string, revenue: number, count: number }> = {};

    // Initialize map with last N days
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      dayMap[dateStr] = { 
        date: d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric' }), 
        revenue: 0, 
        count: 0 
      };
    }

    // Aggregate orders
    orders.forEach(order => {
      const orderDate = order.createdAt?.split('T')[0];
      if (dayMap[orderDate]) {
        dayMap[orderDate].revenue += order.total || 0;
        dayMap[orderDate].count += 1;
      }
    });

    const salesData = Object.values(dayMap);

    // Aggregate categories for Pie Chart
    const catMap: Record<string, number> = {};
    products?.forEach(p => {
      catMap[p.category] = (catMap[p.category] || 0) + 1;
    });

    const categoryData = Object.entries(catMap).map(([name, value]) => ({ name, value }));

    return { salesData, categoryData };
  }, [orders, products, timeRange]);

  const totalRevenue = useMemo(() => {
    return chartData.salesData.reduce((acc, curr) => acc + curr.revenue, 0);
  }, [chartData.salesData]);

  const totalOrders = useMemo(() => {
    return chartData.salesData.reduce((acc, curr) => acc + curr.count, 0);
  }, [chartData.salesData]);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header & Toggles */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white dark:bg-slate-900 p-6 rounded-[2.5rem] shadow-xl border border-slate-100 dark:border-slate-800">
        <div>
          <h2 className="text-xl font-black uppercase tracking-tight flex items-center gap-3 text-slate-900 dark:text-white">
            <LayoutDashboard className="text-primary w-6 h-6" /> Sales <span className="text-primary">Analytics</span>
          </h2>
          <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mt-1">Operational Intelligence Dashboard</p>
        </div>
        <div className="flex bg-slate-100 dark:bg-slate-800 p-1.5 rounded-2xl">
          <Button 
            variant="ghost" 
            onClick={() => setTimeRange('7d')}
            className={cn(
              "h-10 px-6 rounded-xl font-black uppercase text-[10px] tracking-widest transition-all",
              timeRange === '7d' ? "bg-white dark:bg-slate-700 shadow-sm text-primary" : "text-muted-foreground hover:bg-white/50"
            )}
          >
            Last 7 Days
          </Button>
          <Button 
            variant="ghost" 
            onClick={() => setTimeRange('30d')}
            className={cn(
              "h-10 px-6 rounded-xl font-black uppercase text-[10px] tracking-widest transition-all",
              timeRange === '30d' ? "bg-white dark:bg-slate-700 shadow-sm text-primary" : "text-muted-foreground hover:bg-white/50"
            )}
          >
            Last 30 Days
          </Button>
        </div>
      </div>

      {/* Stats Quick Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="rounded-[2.5rem] bg-gradient-to-br from-blue-600 to-blue-700 border-none text-white shadow-2xl overflow-hidden group">
          <CardContent className="p-8 relative">
            <div className="absolute -right-4 -top-4 w-32 h-32 bg-white/10 rounded-full blur-3xl group-hover:scale-125 transition-transform duration-1000"></div>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-70 mb-2">Targeted Revenue</p>
            <h3 className="text-3xl font-black tracking-tighter mb-4">৳ {totalRevenue.toLocaleString()}</h3>
            <Badge className="bg-white/20 border-none text-white font-black uppercase text-[8px] px-3 py-1 rounded-full backdrop-blur-md">
              <TrendingUp className="w-3 h-3 mr-1" /> {timeRange === '7d' ? 'Weekly' : 'Monthly'} Growth
            </Badge>
          </CardContent>
        </Card>

        <Card className="rounded-[2.5rem] bg-gradient-to-br from-emerald-600 to-emerald-700 border-none text-white shadow-2xl overflow-hidden group">
          <CardContent className="p-8 relative">
            <div className="absolute -right-4 -top-4 w-32 h-32 bg-white/10 rounded-full blur-3xl group-hover:scale-125 transition-transform duration-1000"></div>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-70 mb-2">Order Frequency</p>
            <h3 className="text-3xl font-black tracking-tighter mb-4">{totalOrders} Processed</h3>
            <Badge className="bg-white/20 border-none text-white font-black uppercase text-[8px] px-3 py-1 rounded-full backdrop-blur-md">
              <ShoppingBag className="w-3 h-3 mr-1" /> Dispatch Activity
            </Badge>
          </CardContent>
        </Card>

        <Card className="rounded-[2.5rem] bg-gradient-to-br from-amber-500 to-amber-600 border-none text-white shadow-2xl overflow-hidden group">
          <CardContent className="p-8 relative">
            <div className="absolute -right-4 -top-4 w-32 h-32 bg-white/10 rounded-full blur-3xl group-hover:scale-125 transition-transform duration-1000"></div>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-70 mb-2">Avg. Ticket Value</p>
            <h3 className="text-3xl font-black tracking-tighter mb-4">
              ৳ {totalOrders > 0 ? Math.round(totalRevenue / totalOrders).toLocaleString() : 0}
            </h3>
            <Badge className="bg-white/20 border-none text-white font-black uppercase text-[8px] px-3 py-1 rounded-full backdrop-blur-md">
              <Zap className="w-3 h-3 mr-1" /> Sales Efficiency
            </Badge>
          </CardContent>
        </Card>
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Line Chart: Revenue Trend */}
        <Card className="lg:col-span-8 rounded-[3rem] border-none shadow-xl bg-white dark:bg-slate-900 overflow-hidden">
          <CardHeader className="p-8 pb-0">
            <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
              <TrendingUp className="text-primary w-4 h-4" /> Revenue Flow
            </CardTitle>
            <CardDescription className="text-[10px] font-bold uppercase tracking-tight">Timeline of financial performance</CardDescription>
          </CardHeader>
          <CardContent className="p-8">
            <div className="h-[350px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData.salesData}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" opacity={0.5} />
                  <XAxis 
                    dataKey="date" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 9, fontWeight: 900, fill: '#94a3b8' }}
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 9, fontWeight: 900, fill: '#94a3b8' }}
                    tickFormatter={(val) => `৳${val >= 1000 ? (val/1000).toFixed(1) + 'k' : val}`}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      borderRadius: '1.5rem', 
                      border: 'none', 
                      boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)',
                      backgroundColor: '#0f172a',
                      color: '#fff',
                      fontSize: '10px',
                      fontWeight: 900,
                      textTransform: 'uppercase'
                    }}
                    cursor={{ stroke: '#3b82f6', strokeWidth: 2 }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="#3b82f6" 
                    strokeWidth={4}
                    fillOpacity={1} 
                    fill="url(#colorRevenue)" 
                    animationDuration={1500}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Pie Chart: Inventory Distribution */}
        <Card className="lg:col-span-4 rounded-[3rem] border-none shadow-xl bg-white dark:bg-slate-900">
          <CardHeader className="p-8 pb-0">
            <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
              <PieIcon className="text-emerald-500 w-4 h-4" /> Asset Mix
            </CardTitle>
            <CardDescription className="text-[10px] font-bold uppercase tracking-tight">Category volume distribution</CardDescription>
          </CardHeader>
          <CardContent className="p-8">
            <div className="h-[300px] w-full relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData.categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={8}
                    dataKey="value"
                    animationDuration={1500}
                  >
                    {chartData.categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '10px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
              {/* Legend Summary */}
              <div className="mt-4 space-y-2">
                {chartData.categoryData.slice(0, 4).map((entry, idx) => (
                  <div key={idx} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></div>
                      <span className="text-[9px] font-black uppercase text-slate-500 truncate max-w-[100px]">{entry.name}</span>
                    </div>
                    <span className="text-[9px] font-black">{entry.value} Items</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bar Chart: Order Volume */}
      <Card className="rounded-[3rem] border-none shadow-xl bg-white dark:bg-slate-900 overflow-hidden">
        <CardHeader className="p-8 pb-0">
          <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
            <CalendarDays className="text-amber-500 w-4 h-4" /> Order Volume
          </CardTitle>
          <CardDescription className="text-[10px] font-bold uppercase tracking-tight">Daily operational workload</CardDescription>
        </CardHeader>
        <CardContent className="p-8">
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData.salesData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" opacity={0.5} />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 9, fontWeight: 900, fill: '#94a3b8' }}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 9, fontWeight: 900, fill: '#94a3b8' }}
                />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '10px' }}
                />
                <Bar 
                  dataKey="count" 
                  fill="#f59e0b" 
                  radius={[10, 10, 0, 0]} 
                  barSize={30}
                  animationDuration={1500}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
