import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { outletAPI } from '../services/api';
import Layout from '../components/Layout';

export default function Settings() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [outlets, setOutlets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [showOutletModal, setShowOutletModal] = useState(false);
  const [editingOutlet, setEditingOutlet] = useState(null);
  
  const [profileData, setProfileData] = useState({
    full_name: user?.full_name || '',
    email: user?.email || '',
    phone: user?.phone || ''
  });

  const [outletFormData, setOutletFormData] = useState({
    name: '',
    address: '',
    phone: ''
  });

  useEffect(() => {
    if (activeTab === 'outlets') {
      loadOutlets();
    }
  }, [activeTab]);

  const loadOutlets = async () => {
    try {
      setLoading(true);
      const response = await outletAPI.getAll();
      setOutlets(response.data);
    } catch (err) {
      setError('Failed to load outlets');
    } finally {
      setLoading(false);
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setSuccess('Profile updated successfully! (Mock)');
    setTimeout(() => setSuccess(null), 3000);
  };

  const openOutletModal = (outlet = null) => {
    if (outlet) {
      setEditingOutlet(outlet);
      setOutletFormData({
        name: outlet.name,
        address: outlet.address,
        phone: outlet.phone
      });
    } else {
      setEditingOutlet(null);
      setOutletFormData({ name: '', address: '', phone: '' });
    }
    setShowOutletModal(true);
  };

  const closeOutletModal = () => {
    setShowOutletModal(false);
    setEditingOutlet(null);
    setError(null);
  };

  const handleOutletSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    try {
      if (editingOutlet) {
        await outletAPI.update(editingOutlet.id, outletFormData);
        setSuccess('Outlet updated successfully!');
      } else {
        await outletAPI.create(outletFormData);
        setSuccess('Outlet created successfully!');
      }
      
      await loadOutlets();
      closeOutletModal();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to save outlet');
    }
  };

  const handleDeleteOutlet = async (id) => {
    if (!confirm('Are you sure you want to delete this outlet?')) return;

    try {
      await outletAPI.delete(id);
      setSuccess('Outlet deleted successfully!');
      await loadOutlets();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError('Failed to delete outlet');
    }
  };

  const tabs = [
    { id: 'profile', name: 'Profile', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' },
    { id: 'outlets', name: 'Outlets', icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4' },
    { id: 'appearance', name: 'Appearance', icon: 'M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01' },
  ];

  return (
    <Layout>
      {/* Header */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Settings</h3>
        <p className="text-sm text-gray-600 mt-1">Manage your account and preferences</p>
      </div>

      {/* Success/Error Messages */}
      {success && (
        <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg animate-fadeIn">
          <p className="text-sm text-green-600 font-medium">{success}</p>
        </div>
      )}

      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg animate-fadeIn">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      {/* Tabs */}
      <div className="card mb-6">
        <div className="flex flex-wrap gap-2 border-b pb-4">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`
                flex items-center px-4 py-2 rounded-lg font-medium transition-all text-sm
                ${activeTab === tab.id
                  ? 'bg-gradient-to-r from-primary-600 to-primary-700 text-white shadow-button'
                  : 'text-gray-700 hover:bg-gray-100'
                }
              `}
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={tab.icon} />
              </svg>
              {tab.name}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="pt-6">
          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <div className="max-w-2xl animate-fadeIn">
              <h4 className="font-bold text-gray-900 mb-4">Profile Information</h4>
              
              <form onSubmit={handleProfileUpdate} className="space-y-4">
                <div>
                  <label className="label">Full Name</label>
                  <input
                    type="text"
                    value={profileData.full_name}
                    onChange={(e) => setProfileData({...profileData, full_name: e.target.value})}
                    className="input-field"
                    required
                  />
                </div>

                <div>
                  <label className="label">Username</label>
                  <input
                    type="text"
                    value={user?.username}
                    className="input-field bg-gray-100"
                    disabled
                  />
                  <p className="text-xs text-gray-500 mt-1">Username cannot be changed</p>
                </div>

                <div>
                  <label className="label">Role</label>
                  <input
                    type="text"
                    value={user?.role}
                    className="input-field bg-gray-100"
                    disabled
                  />
                </div>

                <div>
                  <label className="label">Email</label>
                  <input
                    type="email"
                    value={profileData.email}
                    onChange={(e) => setProfileData({...profileData, email: e.target.value})}
                    className="input-field"
                    placeholder="your.email@example.com"
                  />
                </div>

                <div>
                  <label className="label">Phone</label>
                  <input
                    type="tel"
                    value={profileData.phone}
                    onChange={(e) => setProfileData({...profileData, phone: e.target.value})}
                    className="input-field"
                    placeholder="+62 812 3456 7890"
                  />
                </div>

                <div className="pt-4 border-t">
                  <button type="submit" className="btn-primary">
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Outlets Tab */}
          {activeTab === 'outlets' && (
            <div className="animate-fadeIn">
              <div className="flex justify-between items-center mb-4">
                <h4 className="font-bold text-gray-900">Manage Outlets</h4>
                <button onClick={() => openOutletModal()} className="btn-primary">
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  Add Outlet
                </button>
              </div>

              {loading ? (
                <div className="flex justify-center py-8">
                  <div className="spinner h-8 w-8 border-primary-600"></div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {outlets.map((outlet) => (
                    <div key={outlet.id} className="p-4 border-2 border-gray-200 rounded-2xl hover:border-primary-300 transition-all">
                      <div className="flex items-start justify-between mb-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
                          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                          </svg>
                        </div>
                      </div>
                      
                      <h5 className="font-bold text-gray-900 mb-2">{outlet.name}</h5>
                      <p className="text-sm text-gray-600 mb-1">{outlet.address}</p>
                      <p className="text-sm text-gray-600 mb-4">{outlet.phone}</p>

                      <div className="flex gap-2">
                        <button
                          onClick={() => openOutletModal(outlet)}
                          className="btn-secondary flex-1 text-sm"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteOutlet(outlet.id)}
                          className="btn-danger flex-1 text-sm"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Appearance Tab */}
          {activeTab === 'appearance' && (
            <div className="max-w-2xl animate-fadeIn">
              <h4 className="font-bold text-gray-900 mb-4">Appearance Settings</h4>
              
              <div className="space-y-6">
                <div>
                  <label className="label">Theme</label>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 border-2 border-primary-600 rounded-xl cursor-pointer">
                      <div className="w-full h-32 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg mb-3"></div>
                      <p className="font-semibold text-center">Premium Gradient</p>
                      <p className="text-xs text-center text-gray-600 mt-1">Current</p>
                    </div>
                    
                    <div className="p-4 border-2 border-gray-200 rounded-xl cursor-pointer opacity-50">
                      <div className="w-full h-32 bg-gray-900 rounded-lg mb-3"></div>
                      <p className="font-semibold text-center">Dark Mode</p>
                      <p className="text-xs text-center text-gray-600 mt-1">Coming Soon</p>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="label">Display Density</label>
                  <select className="input-field">
                    <option>Comfortable (Recommended)</option>
                    <option>Compact</option>
                    <option>Spacious</option>
                  </select>
                </div>

                <div>
                  <label className="label">Language</label>
                  <select className="input-field">
                    <option>English (US)</option>
                    <option>Bahasa Indonesia</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Outlet Modal */}
      {showOutletModal && (
        <div className="modal-overlay">
          <div className="modal-content max-w-2xl animate-slideUp">
            <div className="px-4 sm:px-6 py-4 border-b flex justify-between items-center">
              <h3 className="text-lg sm:text-xl font-semibold text-gray-900">
                {editingOutlet ? 'Edit Outlet' : 'Add Outlet'}
              </h3>
              <button onClick={closeOutletModal} className="touch-target text-gray-400 hover:text-gray-600 -mr-2">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleOutletSubmit} className="flex-1 overflow-y-auto">
              <div className="px-4 sm:px-6 py-4 space-y-4">
                {error && (
                  <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-sm text-red-600">{error}</p>
                  </div>
                )}

                <div>
                  <label className="label">
                    Outlet Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={outletFormData.name}
                    onChange={(e) => setOutletFormData({...outletFormData, name: e.target.value})}
                    className="input-field"
                    required
                  />
                </div>

                <div>
                  <label className="label">
                    Address <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={outletFormData.address}
                    onChange={(e) => setOutletFormData({...outletFormData, address: e.target.value})}
                    className="input-field"
                    rows="3"
                    required
                  />
                </div>

                <div>
                  <label className="label">
                    Phone <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    value={outletFormData.phone}
                    onChange={(e) => setOutletFormData({...outletFormData, phone: e.target.value})}
                    className="input-field"
                    required
                  />
                </div>
              </div>

              <div className="px-4 sm:px-6 py-4 border-t bg-gray-50 flex flex-col-reverse sm:flex-row justify-end gap-3">
                <button
                  type="button"
                  onClick={closeOutletModal}
                  className="btn-secondary w-full sm:w-auto"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary w-full sm:w-auto"
                >
                  {editingOutlet ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}
