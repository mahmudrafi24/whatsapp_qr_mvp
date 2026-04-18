import { useState, createContext, useContext } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import {
  Menu,
  X,
  Home,
  FileText,
  QrCode,
  Users,
  Send,
  BarChart3,
  Settings,
  LogOut,
  Plus,
  Loader2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useRestaurant } from '../../hooks/useRestaurant';
import { createRestaurant } from '../../services/restaurant.service';
import toast from 'react-hot-toast';
import Modal from '../common/Modal';
import Input from '../common/Input';
import Button from '../common/Button';

const RestaurantContext = createContext(null);

export function useRestaurantContext() {
  const context = useContext(RestaurantContext);
  if (!context) {
    throw new Error('useRestaurantContext must be used within DashboardLayout');
  }
  return context;
}

const navItems = [
  { to: '/dashboard', icon: Home, label: 'Dashboard', end: true },
  { to: '/dashboard/menus', icon: FileText, label: 'Menus' },
  { to: '/dashboard/qr', icon: QrCode, label: 'QR Codes' },
  { to: '/dashboard/contacts', icon: Users, label: 'Contacts' },
  { to: '/dashboard/campaigns', icon: Send, label: 'Campaigns' },
  { to: '/dashboard/analytics', icon: BarChart3, label: 'Analytics' },
  { to: '/dashboard/settings', icon: Settings, label: 'Settings' },
];

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newRestaurantName, setNewRestaurantName] = useState('');
  const [creating, setCreating] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const {
    restaurants,
    selectedRestaurant,
    setSelectedRestaurant,
    loading: restaurantLoading,
    refetch,
  } = useRestaurant();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleCreateRestaurant = async (e) => {
    e.preventDefault();
    if (!newRestaurantName.trim()) return;
    try {
      setCreating(true);
      await createRestaurant({ name: newRestaurantName.trim() });
      toast.success('Restaurant created successfully!');
      setShowCreateModal(false);
      setNewRestaurantName('');
      await refetch();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create restaurant');
    } finally {
      setCreating(false);
    }
  };

  if (restaurantLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <RestaurantContext.Provider value={{ selectedRestaurant, setSelectedRestaurant, restaurants, refetch }}>
      <div className="min-h-screen bg-gray-50">
        {/* Mobile sidebar overlay */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/50 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="flex items-center justify-between h-16 px-4 border-b border-gray-200">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <QrCode className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-bold text-gray-900">QR Menu</span>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Restaurant selector */}
          <div className="p-4 border-b border-gray-200">
            {restaurants.length > 0 ? (
              <select
                value={selectedRestaurant?._id || ''}
                onChange={(e) => {
                  const r = restaurants.find((r) => r._id === e.target.value);
                  if (r) setSelectedRestaurant(r);
                }}
                className="w-full rounded-lg border border-gray-300 py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {restaurants.map((r) => (
                  <option key={r._id} value={r._id}>
                    {r.name}
                  </option>
                ))}
              </select>
            ) : (
              <button
                onClick={() => setShowCreateModal(true)}
                className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg border-2 border-dashed border-gray-300 text-sm text-gray-500 hover:border-indigo-400 hover:text-indigo-600 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Add Restaurant
              </button>
            )}
          </div>

          {/* Navigation */}
          <nav className="p-4 space-y-1 flex-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`
                }
              >
                <item.icon className="w-5 h-5" />
                {item.label}
              </NavLink>
            ))}
          </nav>
        </aside>

        {/* Main content */}
        <div className="lg:pl-64">
          {/* Top bar */}
          <header className="sticky top-0 z-30 h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 lg:px-6">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100"
              >
                <Menu className="w-5 h-5" />
              </button>
              <h1 className="text-lg font-semibold text-gray-900 truncate">
                {selectedRestaurant?.name || 'No Restaurant Selected'}
              </h1>
            </div>
            <div className="flex items-center gap-3">
              <span className="hidden sm:inline text-sm text-gray-500">{user?.name || user?.email}</span>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </header>

          {/* Page content */}
          <main className="p-4 lg:p-6">
            {!selectedRestaurant && restaurants.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20">
                <div className="w-16 h-16 rounded-full bg-indigo-50 flex items-center justify-center mb-4">
                  <Plus className="w-8 h-8 text-indigo-400" />
                </div>
                <h2 className="text-xl font-semibold text-gray-900 mb-2">Welcome to QR Menu Dashboard</h2>
                <p className="text-gray-500 mb-6 text-center max-w-md">
                  Get started by creating your first restaurant. You will be able to create menus,
                  generate QR codes, and manage your contacts.
                </p>
                <Button onClick={() => setShowCreateModal(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Create Restaurant
                </Button>
              </div>
            ) : (
              <Outlet context={{ selectedRestaurant, refetch }} />
            )}
          </main>
        </div>

        {/* Create Restaurant Modal */}
        <Modal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          title="Create Restaurant"
        >
          <form onSubmit={handleCreateRestaurant}>
            <Input
              label="Restaurant Name"
              placeholder="Enter restaurant name"
              value={newRestaurantName}
              onChange={(e) => setNewRestaurantName(e.target.value)}
              required
            />
            <div className="flex justify-end gap-3 mt-6">
              <Button variant="secondary" onClick={() => setShowCreateModal(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={creating}>
                Create
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </RestaurantContext.Provider>
  );
}
