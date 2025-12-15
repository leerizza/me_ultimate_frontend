import { useState, useEffect } from 'react';
import { salesAPI } from '../services/api';
import Layout from '../components/Layout';
import NewSaleModal from '../components/NewSaleModal';
import ViewSaleModal from '../components/ViewSaleModal';

export default function Sales() {
  const [sales, setSales] = useState([]);
  const [filteredSales, setFilteredSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showNewSale, setShowNewSale] = useState(false);
  const [viewSaleId, setViewSaleId] = useState(null);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  useEffect(() => {
    loadSales();
  }, []);

  useEffect(() => {
    filterSales();
  }, [sales, searchTerm, statusFilter]);

  const loadSales = async () => {
    try {
      setLoading(true);
      const response = await salesAPI.getAll();
      setSales(response.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to load sales');
    } finally {
      setLoading(false);
    }
  };

  const filterSales = () => {
    let filtered = [...sales];

    if (searchTerm) {
      filtered = filtered.filter(sale => 
        sale.order_no?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sale.customer_name?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== 'ALL') {
      filtered = filtered.filter(sale => sale.status === statusFilter);
    }

    setFilteredSales(filtered);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status) => {
    const colors = {
      COMPLETED: 'badge-success',
      PENDING: 'badge-warning',
      CANCELLED: 'badge-danger'
    };
    return colors[status] || 'badge bg-gray-100 text-gray-800';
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
          <h3 className="text-lg font-semibold text-gray-900">Sales Orders</h3>
          <p className="text-sm text-gray-600 mt-1">Manage your sales transactions</p>
        </div>
        <button onClick={() => setShowNewSale(true)} className="btn-primary">
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          New Sale
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      {/* Filters */}
      <div className="card mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by order number or customer..."
                className="input-field pl-10"
              />
              <svg className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field sm:w-48"
          >
            <option value="ALL">All Status</option>
            <option value="COMPLETED">Completed</option>
            <option value="PENDING">Pending</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>

        {/* Stats */}
        <div className="mt-4 pt-4 border-t flex flex-wrap gap-4 sm:gap-6 text-sm">
          <div>
            <span className="text-gray-600">Total Orders: </span>
            <span className="font-semibold text-gray-900">{filteredSales.length}</span>
          </div>
          <div>
            <span className="text-gray-600">Total Amount: </span>
            <span className="font-semibold text-primary-600">
              {formatCurrency(filteredSales.reduce((sum, sale) => sum + sale.total_amount, 0))}
            </span>
          </div>
        </div>
      </div>

      {/* Sales Table - Desktop */}
      <div className="hidden md:block card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Order No</th>
                <th>Date</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredSales.length === 0 ? (
                <tr>
                  <td colSpan="7">
                    <div className="empty-state">
                      <svg className="w-12 h-12 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <p className="text-gray-600 font-medium mb-2">
                        {searchTerm || statusFilter !== 'ALL' ? 'No sales found' : 'No sales orders yet'}
                      </p>
                      <p className="text-sm text-gray-500 mb-4">
                        {searchTerm || statusFilter !== 'ALL' 
                          ? 'Try adjusting your filters'
                          : 'Create your first sale to get started'
                        }
                      </p>
                      {!searchTerm && statusFilter === 'ALL' && (
                        <button onClick={() => setShowNewSale(true)} className="btn-primary">
                          Create First Sale
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                filteredSales.map((sale) => (
                  <tr key={sale.id}>
                    <td>
                      <div className="font-medium text-gray-900">{sale.order_no}</div>
                    </td>
                    <td>
                      <div className="text-gray-600">{formatDate(sale.created_at)}</div>
                    </td>
                    <td>
                      <div className="text-gray-900">{sale.customer_name || '-'}</div>
                    </td>
                    <td>
                      <div className="text-gray-600">{sale.items?.length || 0} items</div>
                    </td>
                    <td>
                      <div className="font-medium text-gray-900">{formatCurrency(sale.total_amount)}</div>
                    </td>
                    <td>
                      <span className={`badge ${getStatusColor(sale.status)}`}>
                        {sale.status}
                      </span>
                    </td>
                    <td>
                      <button 
                        onClick={() => setViewSaleId(sale.id)}
                        className="text-primary-600 hover:text-primary-900 mr-3 text-sm font-medium"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Sales Cards - Mobile */}
      <div className="md:hidden space-y-4">
        {filteredSales.length === 0 ? (
          <div className="card">
            <div className="empty-state">
              <svg className="w-12 h-12 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <p className="text-gray-600 font-medium mb-2">
                {searchTerm || statusFilter !== 'ALL' ? 'No sales found' : 'No sales orders yet'}
              </p>
              <p className="text-sm text-gray-500 mb-4">
                {searchTerm || statusFilter !== 'ALL' 
                  ? 'Try adjusting your filters'
                  : 'Create your first sale to get started'
                }
              </p>
              {!searchTerm && statusFilter === 'ALL' && (
                <button onClick={() => setShowNewSale(true)} className="btn-primary">
                  Create First Sale
                </button>
              )}
            </div>
          </div>
        ) : (
          filteredSales.map((sale) => (
            <div key={sale.id} className="card">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <div className="font-semibold text-gray-900">{sale.order_no}</div>
                  <div className="text-sm text-gray-600 mt-1">{formatDate(sale.created_at)}</div>
                </div>
                <span className={`badge ${getStatusColor(sale.status)}`}>
                  {sale.status}
                </span>
              </div>
              
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Customer:</span>
                  <span className="text-gray-900 font-medium">{sale.customer_name || 'Walk-in'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Items:</span>
                  <span className="text-gray-900">{sale.items?.length || 0} items</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Total:</span>
                  <span className="text-gray-900 font-semibold">{formatCurrency(sale.total_amount)}</span>
                </div>
              </div>

              <button
                onClick={() => setViewSaleId(sale.id)}
                className="btn-primary w-full mt-4"
              >
                View Details
              </button>
            </div>
          ))
        )}
      </div>

      {/* Modals */}
      <NewSaleModal 
        isOpen={showNewSale} 
        onClose={() => setShowNewSale(false)}
        onSuccess={loadSales}
      />
      
      <ViewSaleModal
        saleId={viewSaleId}
        isOpen={!!viewSaleId}
        onClose={() => setViewSaleId(null)}
      />
    </Layout>
  );
}
