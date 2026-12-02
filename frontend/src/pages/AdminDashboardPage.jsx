import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';

const ORDER_STATUS_OPTIONS = [
  { value: 'preparing', label: 'Preparing' },
  { value: 'ready', label: 'Ready for Pickup' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

const CATEGORIES = ['Indian', 'Chinese', 'Italian', 'South Indian', 'Beverages', 'Desserts'];

export default function AdminDashboardPage() {
  const { user, loading: authLoading, isAdmin, logout, settings, refreshSettings } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [kpis, setKpis] = useState({
    todayOrders: 0,
    grossRevenue: 0,
    activeDishes: 0,
    openInquiries: 0,
  });
  const [orders, setOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [messages, setMessages] = useState([]);
  const [subscribers, setSubscribers] = useState([]);
  const [settingsForm, setSettingsForm] = useState({
    locationAddress: '',
    openingHours: '',
    contactEmail: '',
    contactPhone: '',
    socialChannels: '',
    gstRatePercent: 5,
  });
  const [settingsSavedMsg, setSettingsSavedMsg] = useState('');

  // Add / Edit Dish Modal
  const [dishModalOpen, setDishModalOpen] = useState(false);
  const [editingDish, setEditingDish] = useState(null);
  const [dishForm, setDishForm] = useState({
    name: '',
    categoryName: 'Indian',
    priceInr: '',
    description: '',
    customisationOptions: 'Standard',
    imageUrl: '',
    isPopular: false,
    isAvailable: true,
  });
  const [dishFormError, setDishFormError] = useState('');

  const loadDashboardData = async () => {
    try {
      const [overviewRes, ordersRes, menuRes, msgRes, subRes] = await Promise.all([
        apiFetch('/admin/overview'),
        apiFetch('/orders'),
        apiFetch('/menu?includeUnavailable=true'),
        apiFetch('/admin/messages'),
        apiFetch('/admin/subscribers'),
      ]);
      setKpis(overviewRes.kpis);
      setOrders(ordersRes.orders || []);
      setMenuItems(menuRes.items || []);
      setMessages(msgRes.messages || []);
      setSubscribers(subRes.subscribers || []);
    } catch (err) {
      console.error('Failed to load admin data:', err);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      loadDashboardData();
    }
  }, [isAdmin]);

  useEffect(() => {
    if (settings) {
      setSettingsForm({
        locationAddress: settings.locationAddress || '',
        openingHours: settings.openingHours || '',
        contactEmail: settings.contactEmail || '',
        contactPhone: settings.contactPhone || '',
        socialChannels: settings.socialChannels || '',
        gstRatePercent: settings.gstRatePercent ?? 5,
      });
    }
  }, [settings]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-light-surface text-light-on-surface font-label text-label-lg">
        Loading Admin Console...
      </div>
    );
  }

  if (!user || !isAdmin) {
    return <Navigate to="/signin?portal=admin" replace />;
  }

  const handleOrderStatusChange = async (orderId, nextStatus) => {
    try {
      const data = await apiFetch(`/orders/${orderId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ orderStatus: nextStatus }),
      });
      setOrders((prev) => prev.map((o) => (o._id === orderId ? data.order : o)));
      loadDashboardData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleMessageStatusChange = async (msgId, nextStatus) => {
    try {
      const data = await apiFetch(`/admin/messages/${msgId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      setMessages((prev) => prev.map((m) => (m._id === msgId ? data.inquiry : m)));
      loadDashboardData();
    } catch (err) {
      alert(err.message);
    }
  };

  const openAddDishModal = () => {
    setEditingDish(null);
    setDishForm({
      name: '',
      categoryName: 'Indian',
      priceInr: '',
      description: '',
      customisationOptions: 'Regular, Spicy',
      imageUrl: '',
      isPopular: false,
      isAvailable: true,
    });
    setDishFormError('');
    setDishModalOpen(true);
  };

  const openEditDishModal = (dish) => {
    setEditingDish(dish);
    setDishForm({
      name: dish.name,
      categoryName: dish.categoryName,
      priceInr: String(dish.priceInr),
      description: dish.description || '',
      customisationOptions: (dish.customisationOptions || ['Standard']).join(', '),
      imageUrl: dish.imageUrl || '',
      isPopular: Boolean(dish.isPopular),
      isAvailable: Boolean(dish.isAvailable),
    });
    setDishFormError('');
    setDishModalOpen(true);
  };

  const handleSaveDish = async (e) => {
    e.preventDefault();
    setDishFormError('');
    if (!dishForm.name.trim() || dishForm.priceInr === '' || Number(dishForm.priceInr) < 0) {
      setDishFormError('Dish name and a valid INR price are required.');
      return;
    }

    const payload = {
      name: dishForm.name.trim(),
      categoryName: dishForm.categoryName,
      priceInr: Number(dishForm.priceInr),
      description: dishForm.description.trim(),
      customisationOptions: dishForm.customisationOptions
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      imageUrl: dishForm.imageUrl.trim(),
      isPopular: dishForm.isPopular,
      isAvailable: dishForm.isAvailable,
    };

    try {
      if (editingDish) {
        await apiFetch(`/menu/${editingDish._id}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
      } else {
        await apiFetch('/menu', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      setDishModalOpen(false);
      await loadDashboardData();
    } catch (err) {
      setDishFormError(err.message);
    }
  };

  const handleToggleDishAvailability = async (dish) => {
    try {
      await apiFetch(`/menu/${dish._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isAvailable: !dish.isAvailable }),
      });
      await loadDashboardData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeleteDish = async (dishId) => {
    if (!window.confirm('Remove this dish from the menu?')) return;
    try {
      await apiFetch(`/menu/${dishId}`, { method: 'DELETE' });
      await loadDashboardData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSettingsSavedMsg('');
    try {
      await apiFetch('/admin/settings', {
        method: 'PATCH',
        body: JSON.stringify(settingsForm),
      });
      await refreshSettings();
      setSettingsSavedMsg('Café settings updated across storefront.');
    } catch (err) {
      alert(err.message);
    }
  };

  const renderOrdersTable = (rows) => (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-light-surface-container-low border-b border-light-outline-variant text-label-sm font-label text-light-on-surface-variant">
            <th className="py-3 px-gutter-md">Order ID</th>
            <th className="py-3 px-gutter-md">Guest</th>
            <th className="py-3 px-gutter-md">Items</th>
            <th className="py-3 px-gutter-md">Total</th>
            <th className="py-3 px-gutter-md">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-light-outline-variant text-body-md">
          {rows.map((ord) => (
            <tr key={ord._id}>
              <td className="py-3 px-gutter-md font-mono text-mono-md">{ord.orderCode}</td>
              <td className="py-3 px-gutter-md">
                <div>{ord.customerName}</div>
                <div className="text-label-sm text-light-on-surface-variant">
                  {ord.customerPhone} • {ord.fulfillmentType}
                </div>
              </td>
              <td className="py-3 px-gutter-md">
                {ord.items.map((i) => `${i.nameSnapshot} x${i.quantity}`).join(', ')}
              </td>
              <td className="py-3 px-gutter-md tabular-nums">₹{ord.grandTotalInr}</td>
              <td className="py-3 px-gutter-md">
                <select
                  aria-label={`Order ${ord.orderCode} status`}
                  value={ord.orderStatus}
                  onChange={(e) => handleOrderStatusChange(ord._id, e.target.value)}
                  className={`rounded-full font-label text-label-sm px-3 py-1 border-0 ${
                    ord.orderStatus === 'preparing'
                      ? 'bg-light-primary-container text-light-on-primary-container'
                      : 'bg-light-surface-container text-light-on-surface'
                  }`}
                >
                  {ORDER_STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface">
      {/* Admin Sidebar */}
      <aside className="lg:w-64 bg-light-primary text-light-on-primary p-gutter-lg flex flex-col justify-between gap-gutter-xl shrink-0">
        <div className="flex flex-col gap-gutter-xl">
          <div className="flex items-center gap-gutter-sm">
            <span className="w-10 h-10 rounded-full bg-light-surface text-light-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                admin_panel_settings
              </span>
            </span>
            <div>
              <p className="font-headline text-title-lg text-light-on-primary leading-tight">
                Crave Culture
              </p>
              <p className="font-label text-label-sm text-light-primary-container">Admin Console</p>
            </div>
          </div>

          <nav aria-label="Admin Navigation" className="flex flex-col gap-gutter-xs">
            {[
              { id: 'overview', label: 'Overview' },
              { id: 'orders', label: 'Orders' },
              { id: 'menu', label: 'Menu Items' },
              { id: 'messages', label: 'Messages' },
              { id: 'settings', label: 'Café Settings' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={
                  activeTab === tab.id
                    ? 'text-left px-gutter-md py-2.5 rounded-md bg-light-on-primary-container text-light-on-primary font-label text-label-lg'
                    : 'text-left px-gutter-md py-2.5 rounded-md text-light-primary-container hover:bg-light-on-primary-container font-label text-label-lg'
                }
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="flex flex-col gap-gutter-sm">
          <Link
            to="/"
            className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-primary-container hover:text-light-on-primary"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              open_in_new
            </span>
            <span>View Live Storefront</span>
          </Link>
          <button
            type="button"
            onClick={logout}
            className="text-left inline-flex items-center gap-gutter-xs font-label text-label-md text-light-primary-container hover:text-light-on-primary"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              logout
            </span>
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Admin Workspace */}
      <main className="flex-1 p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-xl">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md pb-gutter-md border-b border-light-outline-variant">
          <div>
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
              Café Operations
            </h1>
            <p className="text-body-md text-light-on-surface-variant">
              Connected live to MongoDB Atlas • Signed in as {user.email}
            </p>
          </div>
          <button
            type="button"
            onClick={openAddDishModal}
            className="inline-flex items-center justify-center gap-gutter-sm h-11 px-gutter-lg rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-on-primary-container"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              add
            </span>
            <span>Add Menu Item</span>
          </button>
        </header>

        {/* KPI Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          <article className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Today&apos;s Orders
            </span>
            <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
              {kpis.todayOrders}
            </span>
          </article>
          <article className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Gross Revenue
            </span>
            <span className="font-headline text-headline-lg text-light-primary tabular-nums">
              ₹{Number(kpis.grossRevenue || 0).toLocaleString('en-IN')}
            </span>
          </article>
          <article className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Active Dishes
            </span>
            <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
              {kpis.activeDishes}
            </span>
          </article>
          <article className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Open Inquiries
            </span>
            <span className="font-headline text-headline-lg text-light-secondary tabular-nums">
              {kpis.openInquiries}
            </span>
          </article>
        </section>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <section className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden">
            <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-light-on-surface">Recent Orders</h2>
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Update status inline
              </span>
            </div>
            {renderOrdersTable(orders.slice(0, 8))}
          </section>
        )}

        {activeTab === 'orders' && (
          <section className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden">
            <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                All Orders ({orders.length})
              </h2>
            </div>
            {renderOrdersTable(orders)}
          </section>
        )}

        {activeTab === 'menu' && (
          <section className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden">
            <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Menu Catalog ({menuItems.length} dishes)
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-light-surface-container-low border-b border-light-outline-variant text-label-sm font-label text-light-on-surface-variant">
                    <th className="py-3 px-gutter-md">Dish</th>
                    <th className="py-3 px-gutter-md">Cuisine</th>
                    <th className="py-3 px-gutter-md">Price</th>
                    <th className="py-3 px-gutter-md">Availability</th>
                    <th className="py-3 px-gutter-md">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant text-body-md">
                  {menuItems.map((item) => (
                    <tr key={item._id}>
                      <td className="py-3 px-gutter-md font-title text-title-md">{item.name}</td>
                      <td className="py-3 px-gutter-md">{item.categoryName}</td>
                      <td className="py-3 px-gutter-md tabular-nums">₹{item.priceInr}</td>
                      <td className="py-3 px-gutter-md">
                        <button
                          type="button"
                          onClick={() => handleToggleDishAvailability(item)}
                          className={`px-3 py-1 rounded-full font-label text-label-sm ${
                            item.isAvailable
                              ? 'bg-light-primary-container text-light-on-primary-container'
                              : 'bg-light-error-container text-light-on-error-container'
                          }`}
                        >
                          {item.isAvailable ? 'Available' : 'Hidden'}
                        </button>
                      </td>
                      <td className="py-3 px-gutter-md flex items-center gap-gutter-sm">
                        <button
                          type="button"
                          onClick={() => openEditDishModal(item)}
                          className="font-label text-label-sm text-light-primary hover:underline"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteDish(item._id)}
                          className="font-label text-label-sm text-light-error hover:underline"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {activeTab === 'messages' && (
          <div className="flex flex-col gap-gutter-lg">
            <section className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden">
              <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Contact Inquiries ({messages.length})
                </h2>
              </div>
              <div className="divide-y divide-light-outline-variant">
                {messages.map((msg) => (
                  <div
                    key={msg._id}
                    className="p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md"
                  >
                    <div className="flex flex-col gap-1">
                      <p className="font-title text-title-md text-light-on-surface">
                        {msg.subject} — <span className="text-light-secondary">{msg.name}</span>
                      </p>
                      <p className="text-body-md text-light-on-surface-variant">{msg.message}</p>
                      <p className="text-label-sm text-light-outline">
                        {msg.email} • {msg.phone}
                      </p>
                    </div>
                    <select
                      aria-label={`Inquiry status for ${msg.name}`}
                      value={msg.status}
                      onChange={(e) => handleMessageStatusChange(msg._id, e.target.value)}
                      className="rounded-full bg-light-surface-container text-light-on-surface font-label text-label-sm px-3 py-1.5 border border-light-outline-variant"
                    >
                      <option value="new">New</option>
                      <option value="reviewed">Reviewed</option>
                      <option value="resolved">Resolved</option>
                    </select>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-sm">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Newsletter Subscribers ({subscribers.length})
              </h2>
              {subscribers.length === 0 ? (
                <p className="text-body-md text-light-on-surface-variant">
                  No newsletter subscribers yet.
                </p>
              ) : (
                <div className="flex flex-wrap gap-gutter-xs">
                  {subscribers.map((s) => (
                    <span
                      key={s._id}
                      className="px-3 py-1 rounded-full bg-light-surface-container text-body-md text-light-on-surface"
                    >
                      {s.email}
                    </span>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {activeTab === 'settings' && (
          <section className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl max-w-2xl">
            <h2 className="font-headline text-headline-md text-light-on-surface mb-gutter-md">
              Café Location, Hours &amp; Tax Settings
            </h2>
            <form onSubmit={handleSaveSettings} className="flex flex-col gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-light-on-surface">
                  Café Location Address
                </span>
                <input
                  type="text"
                  value={settingsForm.locationAddress}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, locationAddress: e.target.value })
                  }
                  className="w-full px-gutter-md py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-body-md"
                />
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-light-on-surface">
                  Opening Hours
                </span>
                <input
                  type="text"
                  value={settingsForm.openingHours}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, openingHours: e.target.value })
                  }
                  className="w-full px-gutter-md py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-body-md"
                />
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg text-light-on-surface">
                    Contact Email
                  </span>
                  <input
                    type="email"
                    value={settingsForm.contactEmail}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, contactEmail: e.target.value })
                    }
                    className="w-full px-gutter-md py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-body-md"
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg text-light-on-surface">
                    Contact Phone
                  </span>
                  <input
                    type="text"
                    value={settingsForm.contactPhone}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, contactPhone: e.target.value })
                    }
                    className="w-full px-gutter-md py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-body-md"
                  />
                </label>
              </div>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-light-on-surface">
                  Social Channels
                </span>
                <input
                  type="text"
                  value={settingsForm.socialChannels}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, socialChannels: e.target.value })
                  }
                  className="w-full px-gutter-md py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-body-md"
                />
              </label>
              {settingsSavedMsg && (
                <p role="status" className="text-body-md text-success font-label">
                  {settingsSavedMsg}
                </p>
              )}
              <div>
                <button
                  type="submit"
                  className="h-11 px-gutter-lg rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-on-primary-container"
                >
                  Save Café Settings
                </button>
              </div>
            </form>
          </section>
        )}
      </main>

      {/* Add / Edit Menu Item Modal */}
      {dishModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-center justify-center p-gutter-md"
        >
          <div className="max-w-lg w-full rounded-xl bg-light-surface border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                {editingDish ? 'Edit Menu Item' : 'Add Menu Item'}
              </h2>
              <button
                type="button"
                onClick={() => setDishModalOpen(false)}
                className="w-9 h-9 rounded-full bg-light-surface-container flex items-center justify-center"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleSaveDish} className="flex flex-col gap-gutter-sm">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">Dish Name</span>
                <input
                  type="text"
                  required
                  value={dishForm.name}
                  onChange={(e) => setDishForm({ ...dishForm, name: e.target.value })}
                  className="px-3 py-2 rounded-md border border-light-outline-variant text-body-md"
                />
              </label>
              <div className="grid grid-cols-2 gap-gutter-sm">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm">Cuisine</span>
                  <select
                    value={dishForm.categoryName}
                    onChange={(e) => setDishForm({ ...dishForm, categoryName: e.target.value })}
                    className="px-3 py-2 rounded-md border border-light-outline-variant text-body-md"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm">Price (INR)</span>
                  <input
                    type="number"
                    min="0"
                    required
                    value={dishForm.priceInr}
                    onChange={(e) => setDishForm({ ...dishForm, priceInr: e.target.value })}
                    className="px-3 py-2 rounded-md border border-light-outline-variant text-body-md"
                  />
                </label>
              </div>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">Description</span>
                <textarea
                  rows="2"
                  value={dishForm.description}
                  onChange={(e) => setDishForm({ ...dishForm, description: e.target.value })}
                  className="px-3 py-2 rounded-md border border-light-outline-variant text-body-md"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">
                  Customisation Options (comma-separated)
                </span>
                <input
                  type="text"
                  value={dishForm.customisationOptions}
                  onChange={(e) =>
                    setDishForm({ ...dishForm, customisationOptions: e.target.value })
                  }
                  className="px-3 py-2 rounded-md border border-light-outline-variant text-body-md"
                />
              </label>
              <label className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  checked={dishForm.isPopular}
                  onChange={(e) => setDishForm({ ...dishForm, isPopular: e.target.checked })}
                />
                <span className="font-label text-label-sm">Feature on Home Popular Dishes</span>
              </label>
              {dishFormError && (
                <p className="text-body-md text-light-error font-label">{dishFormError}</p>
              )}
              <div className="pt-2 flex justify-end gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => setDishModalOpen(false)}
                  className="h-10 px-gutter-md rounded-full bg-light-surface-container font-label text-label-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-10 px-gutter-lg rounded-full bg-light-primary text-light-on-primary font-label text-label-sm"
                >
                  {editingDish ? 'Save Changes' : 'Create Dish'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
