import { useState, useEffect } from 'react';
import { salesAPI, menuAPI, inventoryAPI } from '../services/api';
import Layout from '../components/Layout';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function Reports() {
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('7days');
  const [salesData, setSalesData] = useState([]);
  const [topMenus, setTopMenus] = useState([]);
  const [categoryRevenue, setCategoryRevenue] = useState([]);
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    avgOrderValue: 0,
    growthRate: 0
  });

  const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#ef4444'];

  useEffect(() => {
    loadReportsData();
  }, [dateRange]);

  const loadReportsData = async () => {
    try {
      setLoading(true);
      const [salesRes, menusRes] = await Promise.all([
        salesAPI.getAll(),
        menuAPI.getAll()
      ]);

      const sales = salesRes.data;
      const menus = menusRes.data;

      // Process data based on date range
      const filteredSales = filterByDateRange(sales);
      
      // Calculate daily sales
      const dailySales = calculateDailySales(filteredSales);
      setSalesData(dailySales);

      // Calculate top selling menus
      const menuSales = calculateMenuSales(filteredSales, menus);
      setTopMenus(menuSales.slice(0, 5));

      // Calculate category revenue
      const categoryData = calculateCategoryRevenue(filteredSales, menus);
      setCategoryRevenue(categoryData);

      // Calculate stats
      const totalRevenue = filteredSales.reduce((sum, sale) => sum + sale.total_amount, 0);
      const totalOrders = filteredSales.length;
      const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
      
      setStats({
        totalRevenue,
        totalOrders,
        avgOrderValue,
        growthRate: 12 // Mock growth rate
      });

    } catch (err) {
      console.error('Failed to load reports:', err);
    } finally {
      setLoading(false);
    }
  };

  const filterByDateRange = (sales) => {
    const now = new Date();
    const ranges = {
      '7days': 7,
      '30days': 30,
      '90days': 90
    };
    const days = ranges[dateRange] || 7;
    const cutoff = new Date(now.getTime() - (days * 24 * 60 * 60 * 1000));
    
    return sales.filter(sale => new Date(sale.created_at) >= cutoff);
  };

  const calculateDailySales = (sales) => {
    const dailyMap = {};
    
    sales.forEach(sale => {
      const date = new Date(sale.created_at).toLocaleDateString('id-ID', { 
        month: 'short', 
        day: 'numeric' 
      });
      
      if (!dailyMap[date]) {
        dailyMap[date] = { date, revenue: 0, orders: 0 };
      }
      
      dailyMap[date].revenue += sale.total_amount;
      dailyMap[date].orders += 1;
    });

    return Object.values(dailyMap).sort((a, b) => {
      return new Date(a.date) - new Date(b.date);
    });
  };

  const calculateMenuSales = (sales, menus) => {
    const menuMap = {};
    
    sales.forEach(sale => {
      sale.items?.forEach(item => {
        const menu = menus.find(m => m.id === item.menu_id);
        if (menu) {
          if (!menuMap[menu.id]) {
            menuMap[menu.id] = {
              name: menu.name,
              quantity: 0,
              revenue: 0
            };
          }
          menuMap[menu.id].quantity += item.quantity;
          menuMap[menu.id].revenue += item.subtotal;
        }
      });
    });

    return Object.values(menuMap)
      .sort((a, b) => b.revenue - a.revenue);
  };

  const calculateCategoryRevenue = (sales, menus) => {
    const categoryMap = {};
    
    sales.forEach(sale => {
      sale.items?.forEach(item => {
        const menu = menus.find(m => m.id === item.menu_id);
        if (menu) {
          if (!categoryMap[menu.category]) {
            categoryMap[menu.category] = {
              name: menu.category,
              value: 0
            };
          }
          categoryMap[menu.category].value += item.subtotal;
        }
      });
    });

    return Object.values(categoryMap);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="spinner h-12 w-12 border-primary-600"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Reports & Analytics</h3>
          <p className="text-sm text-gray-600 mt-1">Insights into your business performance</p>
        </div>
        
        <select
          value={dateRange}
          onChange={(e) => setDateRange(e.target.value)}
          className="input-field sm:w-48"
        >
          <option value="7days">Last 7 Days</option>
          <option value="30days">Last 30 Days</option>
          <option value="90days">Last 90 Days</option>
        </select>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6">
        <div className="stat-card-blue animate-slideUp">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-600 font-semibold mb-2">Total Revenue</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(stats.totalRevenue)}</p>
              <p className="text-sm text-green-600 font-semibold mt-1">
                +{stats.growthRate}% vs last period
              </p>
            </div>
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="stat-card-purple animate-slideUp" style={{animationDelay: '0.1s'}}>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-600 font-semibold mb-2">Total Orders</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalOrders}</p>
              <p className="text-sm text-gray-500 mt-1">{dateRange === '7days' ? '7' : dateRange === '30days' ? '30' : '90'} days</p>
            </div>
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
          </div>
        </div>

        <div className="stat-card-green animate-slideUp" style={{animationDelay: '0.2s'}}>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-600 font-semibold mb-2">Avg Order Value</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(stats.avgOrderValue)}</p>
              <p className="text-sm text-gray-500 mt-1">Per transaction</p>
            </div>
            <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
          </div>
        </div>

        <div className="stat-card-orange animate-slideUp" style={{animationDelay: '0.3s'}}>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-600 font-semibold mb-2">Growth Rate</p>
              <p className="text-2xl font-bold text-gray-900">+{stats.growthRate}%</p>
              <p className="text-sm text-green-600 font-semibold mt-1">Trending up</p>
            </div>
            <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-amber-500 rounded-2xl flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Sales Trend */}
        <div className="card animate-slideUp" style={{animationDelay: '0.4s'}}>
          <h4 className="font-bold text-gray-900 mb-4">Sales Trend</h4>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={salesData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="date" stroke="#6b7280" style={{ fontSize: '12px' }} />
              <YAxis stroke="#6b7280" style={{ fontSize: '12px' }} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  border: 'none',
                  borderRadius: '12px',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
                }}
              />
              <Legend />
              <Line type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={3} name="Revenue (Rp)" />
              <Line type="monotone" dataKey="orders" stroke="#8b5cf6" strokeWidth={3} name="Orders" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Category Revenue */}
        <div className="card animate-slideUp" style={{animationDelay: '0.5s'}}>
          <h4 className="font-bold text-gray-900 mb-4">Revenue by Category</h4>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={categoryRevenue}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {categoryRevenue.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                formatter={(value) => formatCurrency(value)}
                contentStyle={{ 
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  border: 'none',
                  borderRadius: '12px',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Selling Products */}
      <div className="card animate-slideUp" style={{animationDelay: '0.6s'}}>
        <h4 className="font-bold text-gray-900 mb-4">Top 5 Best Selling Items</h4>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={topMenus}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="name" stroke="#6b7280" style={{ fontSize: '12px' }} />
            <YAxis stroke="#6b7280" style={{ fontSize: '12px' }} />
            <Tooltip 
              formatter={(value, name) => [
                name === 'revenue' ? formatCurrency(value) : value,
                name === 'revenue' ? 'Revenue' : 'Quantity Sold'
              ]}
              contentStyle={{ 
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                border: 'none',
                borderRadius: '12px',
                boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
              }}
            />
            <Legend />
            <Bar dataKey="quantity" fill="#8b5cf6" name="Quantity Sold" />
            <Bar dataKey="revenue" fill="#3b82f6" name="Revenue (Rp)" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Layout>
  );
}
