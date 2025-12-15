import { useState, useEffect } from 'react';
import { menuAPI } from '../services/api';
import Layout from '../components/Layout';

export default function Menu() {
  const [menus, setMenus] = useState([]);
  const [filteredMenus, setFilteredMenus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    selling_price: 0,
    description: '',
    image_url: ''
  });

  const categories = ['Main Course', 'Beverages', 'Appetizers', 'Desserts', 'Snacks'];

  useEffect(() => {
    loadMenus();
  }, []);

  useEffect(() => {
    filterMenus();
  }, [menus, searchTerm, categoryFilter]);

  const loadMenus = async () => {
    try {
      setLoading(true);
      const response = await menuAPI.getAll();
      setMenus(response.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to load menus');
    } finally {
      setLoading(false);
    }
  };

  const filterMenus = () => {
    let filtered = [...menus];
    
    if (searchTerm) {
      filtered = filtered.filter(menu => 
        menu.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        menu.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (categoryFilter !== 'ALL') {
      filtered = filtered.filter(menu => menu.category === categoryFilter);
    }
    
    setFilteredMenus(filtered);
  };

  const openModal = (menu = null) => {
    if (menu) {
      setEditingId(menu.id);
      setFormData({
        name: menu.name,
        category: menu.category,
        selling_price: menu.selling_price,
        description: menu.description || '',
        image_url: menu.image_url || ''
      });
    } else {
      setEditingId(null);
      setFormData({
        name: '',
        category: categories[0],
        selling_price: 0,
        description: '',
        image_url: ''
      });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingId(null);
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    try {
      if (editingId) {
        await menuAPI.update(editingId, formData);
      } else {
        await menuAPI.create(formData);
      }
      
      await loadMenus();
      closeModal();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to save menu');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this menu?')) return;

    try {
      await menuAPI.delete(id);
      await loadMenus();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to delete menu');
    }
  };

  const getCategoryColor = (category) => {
    const colors = {
      'Main Course': 'from-blue-500 to-cyan-500',
      'Beverages': 'from-purple-500 to-pink-500',
      'Appetizers': 'from-green-500 to-emerald-500',
      'Desserts': 'from-orange-500 to-amber-500',
      'Snacks': 'from-red-500 to-pink-500'
    };
    return colors[category] || 'from-gray-500 to-gray-600';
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
          <h3 className="text-lg font-semibold text-gray-900">Menu Management</h3>
          <p className="text-sm text-gray-600 mt-1">Manage your menu items and pricing</p>
        </div>
        <button onClick={() => openModal()} className="btn-primary">
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          Add Menu Item
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg animate-fadeIn">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      {/* Filters */}
      <div className="card mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search menu items..."
                className="input-field pl-10"
              />
              <svg className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="input-field sm:w-48"
          >
            <option value="ALL">All Categories</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div className="mt-4 pt-4 border-t flex flex-wrap gap-4 sm:gap-6 text-sm">
          <div>
            <span className="text-gray-600">Total Items: </span>
            <span className="font-semibold text-gray-900">{filteredMenus.length}</span>
          </div>
          <div>
            <span className="text-gray-600">Avg Price: </span>
            <span className="font-semibold text-primary-600">
              Rp {filteredMenus.length > 0 
                ? Math.round(filteredMenus.reduce((sum, m) => sum + m.selling_price, 0) / filteredMenus.length).toLocaleString('id-ID')
                : 0
              }
            </span>
          </div>
        </div>
      </div>

      {/* Menu Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
        {filteredMenus.length === 0 ? (
          <div className="col-span-full card">
            <div className="empty-state">
              <svg className="w-12 h-12 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
              <p className="text-gray-600 font-medium mb-2">No menu items found</p>
              <button onClick={() => openModal()} className="btn-primary">
                Add First Menu Item
              </button>
            </div>
          </div>
        ) : (
          filteredMenus.map((menu) => (
            <div key={menu.id} className="card group hover:shadow-lg transition-all duration-300 animate-fadeIn">
              {/* Category Badge */}
              <div className="flex justify-between items-start mb-3">
                <div className={`px-3 py-1 rounded-full text-xs font-bold text-white bg-gradient-to-r ${getCategoryColor(menu.category)}`}>
                  {menu.category}
                </div>
              </div>

              {/* Menu Info */}
              <div className="mb-4">
                <h4 className="font-bold text-gray-900 text-lg mb-1">{menu.name}</h4>
                {menu.description && (
                  <p className="text-sm text-gray-600 line-clamp-2">{menu.description}</p>
                )}
              </div>

              {/* Price */}
              <div className="mb-4 pb-4 border-b">
                <div className="text-2xl font-bold text-gradient">
                  Rp {menu.selling_price.toLocaleString('id-ID')}
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <button
                  onClick={() => openModal(menu)}
                  className="btn-secondary flex-1 text-sm"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(menu.id)}
                  className="btn-danger flex-1 text-sm"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content max-w-2xl animate-slideUp">
            <div className="px-4 sm:px-6 py-4 border-b flex justify-between items-center">
              <h3 className="text-lg sm:text-xl font-semibold text-gray-900">
                {editingId ? 'Edit Menu Item' : 'Add Menu Item'}
              </h3>
              <button onClick={closeModal} className="touch-target text-gray-400 hover:text-gray-600 -mr-2">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
              <div className="px-4 sm:px-6 py-4 space-y-4">
                {error && (
                  <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-sm text-red-600">{error}</p>
                  </div>
                )}

                <div>
                  <label className="label">
                    Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="input-field"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="label">
                      Category <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({...formData, category: e.target.value})}
                      className="input-field"
                      required
                    >
                      {categories.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="label">
                      Selling Price <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      value={formData.selling_price}
                      onChange={(e) => setFormData({...formData, selling_price: parseFloat(e.target.value) || 0})}
                      className="input-field"
                      min="0"
                      step="1000"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="label">Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    className="input-field"
                    rows="3"
                    placeholder="Describe this menu item..."
                  />
                </div>

                <div>
                  <label className="label">Image URL (Optional)</label>
                  <input
                    type="url"
                    value={formData.image_url}
                    onChange={(e) => setFormData({...formData, image_url: e.target.value})}
                    className="input-field"
                    placeholder="https://example.com/image.jpg"
                  />
                </div>
              </div>

              <div className="px-4 sm:px-6 py-4 border-t bg-gray-50 flex flex-col-reverse sm:flex-row justify-end gap-3">
                <button
                  type="button"
                  onClick={closeModal}
                  className="btn-secondary w-full sm:w-auto"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary w-full sm:w-auto"
                >
                  {editingId ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}
