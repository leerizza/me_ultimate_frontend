import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';

export default function Dashboard() {
  const { user } = useAuth();

  const stats = [
    { 
      name: 'Total Sales', 
      value: 'Rp 12.5M', 
      change: '+12%', 
      changeType: 'increase',
      icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
      gradient: 'from-blue-500 to-cyan-500',
      bgClass: 'stat-card-blue'
    },
    { 
      name: 'Orders Today', 
      value: '248', 
      change: '+8%', 
      changeType: 'increase',
      icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2',
      gradient: 'from-purple-500 to-pink-500',
      bgClass: 'stat-card-purple'
    },
    { 
      name: 'Menu Items', 
      value: '127', 
      change: 'Active', 
      changeType: 'neutral',
      icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253',
      gradient: 'from-orange-500 to-amber-500',
      bgClass: 'stat-card-orange'
    },
    { 
      name: 'Low Stock', 
      value: '12', 
      change: 'Needs attention', 
      changeType: 'decrease',
      icon: 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z',
      gradient: 'from-green-500 to-emerald-500',
      bgClass: 'stat-card-green'
    },
  ];

  const quickActions = [
    { name: 'New Sale', href: '/sales', gradient: 'from-blue-500 to-cyan-500', icon: 'M12 6v6m0 0v6m0-6h6m-6 0H6' },
    { name: 'View Orders', href: '/sales', gradient: 'from-purple-500 to-pink-500', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2' },
    { name: 'Inventory', href: '/inventory', gradient: 'from-green-500 to-emerald-500', icon: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4' },
    { name: 'Menu Items', href: '/menu', gradient: 'from-orange-500 to-amber-500', icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253' },
  ];

  const getChangeColor = (type) => {
    const colors = {
      increase: 'text-green-600',
      decrease: 'text-red-600',
      neutral: 'text-gray-600'
    };
    return colors[type] || colors.neutral;
  };

  return (
    <Layout>
      {/* Welcome Card */}
      <div className="card-premium mb-6 sm:mb-8 animate-slideUp">
        <h2 className="text-2xl sm:text-3xl font-bold text-gradient-premium mb-2">
          Welcome back, {user?.full_name}! 👋
        </h2>
        <p className="text-sm sm:text-base text-gray-600">
          Here's what's happening with your restaurant today.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
        {stats.map((stat, index) => (
          <div 
            key={stat.name} 
            className={`${stat.bgClass} animate-slideUp`}
            style={{animationDelay: `${index * 0.1}s`}}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <p className="text-xs sm:text-sm text-gray-600 mb-2 font-semibold uppercase tracking-wide">{stat.name}</p>
                <p className="text-2xl sm:text-3xl font-bold text-gray-900 mb-1">{stat.value}</p>
                <p className={`text-xs sm:text-sm font-semibold ${getChangeColor(stat.changeType)}`}>
                  {stat.change}
                </p>
              </div>
              <div className={`w-14 h-14 sm:w-16 sm:h-16 bg-gradient-to-br ${stat.gradient} rounded-2xl flex items-center justify-center shadow-card flex-shrink-0 ml-3`}>
                <svg className="w-7 h-7 sm:w-8 sm:h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={stat.icon} />
                </svg>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="card-premium animate-slideUp" style={{animationDelay: '0.4s'}}>
        <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-6 flex items-center">
          <span className="text-gradient-premium">Quick Actions</span>
        </h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {quickActions.map((action) => (
            <Link
              key={action.name}
              to={action.href}
              className="group p-5 sm:p-6 border-2 border-transparent rounded-2xl 
                       bg-white/50 backdrop-blur-sm
                       hover:border-white hover:bg-white/80 hover:shadow-card
                       transition-all duration-300 text-center
                       transform hover:scale-105 active:scale-95"
            >
              <div className={`w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br ${action.gradient} rounded-2xl mx-auto mb-3 flex items-center justify-center shadow-card transition-transform group-hover:scale-110`}>
                <svg className="w-6 h-6 sm:w-7 sm:h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={action.icon} />
                </svg>
              </div>
              <p className="text-sm sm:text-base font-semibold text-gray-900">{action.name}</p>
            </Link>
          ))}
        </div>
      </div>
    </Layout>
  );
}
