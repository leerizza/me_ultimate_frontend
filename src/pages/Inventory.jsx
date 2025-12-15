import { useState, useEffect } from 'react';
import { inventoryAPI, unitAPI } from '../services/api';
import Layout from '../components/Layout';

export default function Inventory() {
  const [ingredients, setIngredients] = useState([]);
  const [units, setUnits] = useState([]);
  const [filteredIngredients, setFilteredIngredients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    unit_id: '',
    stock: 0,
    min_stock: 0,
    cost_per_unit: 0,
    notes: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    filterIngredients();
  }, [ingredients, searchTerm]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [ingredientsRes, unitsRes] = await Promise.all([
        inventoryAPI.getAll(),
        unitAPI.getAll()
      ]);
      setIngredients(ingredientsRes.data);
      setUnits(unitsRes.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const filterIngredients = () => {
    let filtered = [...ingredients];
    
    if (searchTerm) {
      filtered = filtered.filter(ing => 
        ing.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    setFilteredIngredients(filtered);
  };

  const openModal = (ingredient = null) => {
    if (ingredient) {
      setEditingId(ingredient.id);
      setFormData({
        name: ingredient.name,
        unit_id: ingredient.unit_id,
        stock: ingredient.stock,
        min_stock: ingredient.min_stock,
        cost_per_unit: ingredient.cost_per_unit || 0,
        notes: ingredient.notes || ''
      });
    } else {
      setEditingId(null);
      setFormData({
        name: '',
        unit_id: units.length > 0 ? units[0].id : '',
        stock: 0,
        min_stock: 0,
        cost_per_unit: 0,
        notes: ''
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
        await inventoryAPI.update(editingId, formData);
      } else {
        await inventoryAPI.create(formData);
      }
      
      await loadData();
      closeModal();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to save ingredient');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this ingredient?')) return;

    try {
      await inventoryAPI.delete(id);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to delete ingredient');
    }
  };

  const getStockStatus = (ingredient) => {
    if (ingredient.stock <= ingredient.min_stock) {
      return { text: 'Low Stock', class: 'badge-danger' };
    } else if (ingredient.stock <= ingredient.min_stock * 1.5) {
      return { text: 'Running Low', class: 'badge-warning' };
    }
    return { text: 'In Stock', class: 'badge-success' };
  };

  const getUnitName = (unitId) => {
    const unit = units.find(u => u.id === unitId);
    return unit ? unit.abbreviation : '';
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
          <h3 className="text-lg font-semibold text-gray-900">Inventory Management</h3>
          <p className="text-sm text-gray-600 mt-1">Manage your ingredients and stock levels</p>
        </div>
        <button onClick={() => openModal()} className="btn-primary">
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          Add Ingredient
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg animate-fadeIn">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      {/* Search & Stats */}
      <div className="card mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search ingredients..."
                className="input-field pl-10"
              />
              <svg className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t flex flex-wrap gap-4 sm:gap-6 text-sm">
          <div>
            <span className="text-gray-600">Total Items: </span>
            <span className="font-semibold text-gray-900">{filteredIngredients.length}</span>
          </div>
          <div>
            <span className="text-gray-600">Low Stock: </span>
            <span className="font-semibold text-red-600">
              {filteredIngredients.filter(i => i.stock <= i.min_stock).length}
            </span>
          </div>
          <div>
            <span className="text-gray-600">In Stock: </span>
            <span className="font-semibold text-green-600">
              {filteredIngredients.filter(i => i.stock > i.min_stock * 1.5).length}
            </span>
          </div>
        </div>
      </div>

      {/* Inventory Grid - Desktop */}
      <div className="hidden md:block card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Ingredient</th>
                <th>Stock</th>
                <th>Min Stock</th>
                <th>Status</th>
                <th>Cost/Unit</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredIngredients.length === 0 ? (
                <tr>
                  <td colSpan="6">
                    <div className="empty-state">
                      <svg className="w-12 h-12 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                      </svg>
                      <p className="text-gray-600 font-medium mb-2">No ingredients found</p>
                      <button onClick={() => openModal()} className="btn-primary">
                        Add First Ingredient
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredIngredients.map((ingredient) => {
                  const status = getStockStatus(ingredient);
                  return (
                    <tr key={ingredient.id}>
                      <td>
                        <div className="font-medium text-gray-900">{ingredient.name}</div>
                        {ingredient.notes && (
                          <div className="text-xs text-gray-500 mt-1">{ingredient.notes}</div>
                        )}
                      </td>
                      <td>
                        <div className="font-medium text-gray-900">
                          {ingredient.stock} {getUnitName(ingredient.unit_id)}
                        </div>
                      </td>
                      <td>
                        <div className="text-gray-600">
                          {ingredient.min_stock} {getUnitName(ingredient.unit_id)}
                        </div>
                      </td>
                      <td>
                        <span className={`badge ${status.class}`}>
                          {status.text}
                        </span>
                      </td>
                      <td>
                        <div className="font-medium text-gray-900">
                          Rp {(ingredient.cost_per_unit || 0).toLocaleString('id-ID')}
                        </div>
                      </td>
                      <td>
                        <div className="flex gap-2">
                          <button 
                            onClick={() => openModal(ingredient)}
                            className="text-primary-600 hover:text-primary-900 text-sm font-medium"
                          >
                            Edit
                          </button>
                          <button 
                            onClick={() => handleDelete(ingredient.id)}
                            className="text-red-600 hover:text-red-900 text-sm font-medium"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Inventory Cards - Mobile */}
      <div className="md:hidden space-y-4">
        {filteredIngredients.length === 0 ? (
          <div className="card">
            <div className="empty-state">
              <svg className="w-12 h-12 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
              <p className="text-gray-600 font-medium mb-2">No ingredients found</p>
              <button onClick={() => openModal()} className="btn-primary">
                Add First Ingredient
              </button>
            </div>
          </div>
        ) : (
          filteredIngredients.map((ingredient) => {
            const status = getStockStatus(ingredient);
            return (
              <div key={ingredient.id} className="card">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex-1">
                    <div className="font-semibold text-gray-900">{ingredient.name}</div>
                    {ingredient.notes && (
                      <div className="text-sm text-gray-500 mt-1">{ingredient.notes}</div>
                    )}
                  </div>
                  <span className={`badge ${status.class}`}>
                    {status.text}
                  </span>
                </div>
                
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Stock:</span>
                    <span className="text-gray-900 font-medium">
                      {ingredient.stock} {getUnitName(ingredient.unit_id)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Min Stock:</span>
                    <span className="text-gray-900">
                      {ingredient.min_stock} {getUnitName(ingredient.unit_id)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Cost/Unit:</span>
                    <span className="text-gray-900 font-medium">
                      Rp {(ingredient.cost_per_unit || 0).toLocaleString('id-ID')}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2 mt-4">
                  <button
                    onClick={() => openModal(ingredient)}
                    className="btn-secondary flex-1"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(ingredient.id)}
                    className="btn-danger flex-1"
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content animate-slideUp">
            <div className="px-4 sm:px-6 py-4 border-b flex justify-between items-center">
              <h3 className="text-lg sm:text-xl font-semibold text-gray-900">
                {editingId ? 'Edit Ingredient' : 'Add Ingredient'}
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
                      Unit <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formData.unit_id}
                      onChange={(e) => setFormData({...formData, unit_id: e.target.value})}
                      className="input-field"
                      required
                    >
                      {units.map(unit => (
                        <option key={unit.id} value={unit.id}>
                          {unit.name} ({unit.abbreviation})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="label">
                      Cost per Unit
                    </label>
                    <input
                      type="number"
                      value={formData.cost_per_unit}
                      onChange={(e) => setFormData({...formData, cost_per_unit: parseFloat(e.target.value) || 0})}
                      className="input-field"
                      min="0"
                      step="0.01"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="label">
                      Current Stock <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      value={formData.stock}
                      onChange={(e) => setFormData({...formData, stock: parseFloat(e.target.value) || 0})}
                      className="input-field"
                      min="0"
                      step="0.01"
                      required
                    />
                  </div>

                  <div>
                    <label className="label">
                      Minimum Stock <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      value={formData.min_stock}
                      onChange={(e) => setFormData({...formData, min_stock: parseFloat(e.target.value) || 0})}
                      className="input-field"
                      min="0"
                      step="0.01"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="label">Notes</label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({...formData, notes: e.target.value})}
                    className="input-field"
                    rows="3"
                    placeholder="Optional notes about this ingredient"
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
