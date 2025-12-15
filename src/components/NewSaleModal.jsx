import { useState, useEffect } from 'react';
import { menuAPI, salesAPI, outletAPI } from '../services/api';

export default function NewSaleModal({ isOpen, onClose, onSuccess }) {
  const [outlets, setOutlets] = useState([]);
  const [menus, setMenus] = useState([]);
  const [selectedOutlet, setSelectedOutlet] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isOpen) {
      loadData();
    }
  }, [isOpen]);

  const loadData = async () => {
    try {
      const [outletsRes, menusRes] = await Promise.all([
        outletAPI.getAll(),
        menuAPI.getAll()
      ]);
      setOutlets(outletsRes.data);
      setMenus(menusRes.data);
      
      if (outletsRes.data.length > 0) {
        setSelectedOutlet(outletsRes.data[0].id);
      }
    } catch (err) {
      console.error('Load data error:', err);
      if (err.response?.status === 401) {
        setError('Authentication failed. Please login again.');
      } else {
        setError(err.response?.data?.detail || 'Failed to load data');
      }
    }
  };

  const addItem = () => {
    setItems([...items, { menu_id: '', quantity: 1, unit_price: 0, notes: '' }]);
  };

  const removeItem = (index) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const updateItem = (index, field, value) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };
    
    if (field === 'menu_id') {
      const menu = menus.find(m => m.id === value);
      if (menu) {
        newItems[index].unit_price = menu.selling_price || menu.price || 0;
      }
    }
    
    setItems(newItems);
  };

  const calculateTotal = () => {
    return items.reduce((sum, item) => {
      return sum + (item.quantity * item.unit_price);
    }, 0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!selectedOutlet) {
      setError('Please select an outlet');
      return;
    }
    
    if (items.length === 0) {
      setError('Please add at least one item');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const data = {
        outlet_id: selectedOutlet,
        customer_name: customerName || null,
        items: items.map(item => ({
          menu_id: item.menu_id,
          quantity: parseFloat(item.quantity),
          unit_price: parseFloat(item.unit_price),
          notes: item.notes || null
        }))
      };

      await salesAPI.create(data);
      
      setCustomerName('');
      setItems([]);
      
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to create sale');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content animate-slideUp">
        {/* Header */}
        <div className="px-4 sm:px-6 py-4 border-b flex justify-between items-center flex-shrink-0">
          <h3 className="text-lg sm:text-xl font-semibold text-gray-900">New Sale</h3>
          <button 
            onClick={onClose} 
            className="touch-target text-gray-400 hover:text-gray-600 -mr-2"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
          <div className="px-4 sm:px-6 py-4 space-y-4">
            {/* Error */}
            {error && (
              <div className="p-3 sm:p-4 bg-red-50 border border-red-200 rounded-lg animate-fadeIn">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            {/* Outlet & Customer */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label">
                  Outlet <span className="text-red-500">*</span>
                </label>
                <select
                  value={selectedOutlet}
                  onChange={(e) => setSelectedOutlet(e.target.value)}
                  className="input-field"
                  required
                >
                  <option value="">Select Outlet</option>
                  {outlets.map(outlet => (
                    <option key={outlet.id} value={outlet.id}>{outlet.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label">Customer Name (Optional)</label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="input-field"
                  placeholder="Walk-in customer"
                />
              </div>
            </div>

            {/* Items */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="label mb-0">
                  Items <span className="text-red-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={addItem}
                  className="text-sm font-medium text-primary-600 hover:text-primary-700 touch-target"
                >
                  + Add Item
                </button>
              </div>

              <div className="space-y-2">
                {items.map((item, index) => (
                  <div key={index} className="p-3 sm:p-4 bg-gray-50 rounded-lg space-y-2 sm:space-y-0 animate-fadeIn">
                    {/* Mobile: Stack all fields */}
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                      {/* Menu - Full width on mobile, 5 cols on desktop */}
                      <div className="sm:col-span-5">
                        <select
                          value={item.menu_id}
                          onChange={(e) => updateItem(index, 'menu_id', e.target.value)}
                          className="input-field text-sm"
                          required
                        >
                          <option value="">Select Menu</option>
                          {menus.map(menu => (
                            <option key={menu.id} value={menu.id}>
                              {menu.name} - Rp {(menu.selling_price || menu.price || 0).toLocaleString('id-ID')}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Quantity & Price on same row on mobile */}
                      <div className="grid grid-cols-2 gap-2 sm:col-span-6 sm:grid-cols-3">
                        <div>
                          <input
                            type="number"
                            value={item.quantity}
                            onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                            className="input-field text-sm"
                            placeholder="Qty"
                            min="1"
                            step="0.01"
                            required
                          />
                        </div>

                        <div>
                          <input
                            type="number"
                            value={item.unit_price}
                            onChange={(e) => updateItem(index, 'unit_price', e.target.value)}
                            className="input-field text-sm"
                            placeholder="Price"
                            min="0"
                            step="0.01"
                            required
                          />
                        </div>

                        {/* Subtotal */}
                        <div className="col-span-2 sm:col-span-1">
                          <div className="input-field text-sm bg-gray-100 font-medium text-primary-600">
                            Rp {(item.quantity * item.unit_price).toLocaleString('id-ID')}
                          </div>
                        </div>
                      </div>

                      {/* Remove button */}
                      <div className="sm:col-span-1 flex sm:justify-end">
                        <button
                          type="button"
                          onClick={() => removeItem(index)}
                          className="touch-target text-red-600 hover:text-red-700"
                          title="Remove item"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

                {items.length === 0 && (
                  <div className="empty-state py-8">
                    <svg className="w-12 h-12 text-gray-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                    </svg>
                    <p className="text-gray-600 mb-2">No items added</p>
                    <button
                      type="button"
                      onClick={addItem}
                      className="text-primary-600 hover:text-primary-700 font-medium text-sm"
                    >
                      + Add First Item
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Total */}
            {items.length > 0 && (
              <div className="border-t pt-4">
                <div className="flex justify-between items-center">
                  <span className="text-base sm:text-lg font-semibold text-gray-900">Total:</span>
                  <span className="text-lg sm:text-xl font-bold text-primary-600">
                    Rp {calculateTotal().toLocaleString('id-ID')}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-4 sm:px-6 py-4 border-t bg-gray-50 flex flex-col-reverse sm:flex-row justify-end gap-3 flex-shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary w-full sm:w-auto"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary w-full sm:w-auto"
              disabled={loading}
            >
              {loading ? (
                <>
                  <div className="spinner w-4 h-4 border-white mr-2"></div>
                  Creating...
                </>
              ) : (
                'Create Sale'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
