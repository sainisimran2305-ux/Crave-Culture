import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const QUICK_ADD_SLUGS = [
  'paneer-butter-masala',
  'farmhouse-pizza',
  'masala-dosa',
  'iced-matcha-latte',
  'veg-hakka-noodles',
  'chocolate-brownie',
];

const STATUS_LABELS = {
  preparing: 'Preparing in Kitchen',
  ready: 'Ready for Pickup / Dispatch',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export default function OrderOnlinePage() {
  const { items, subtotalInr, taxInr, grandTotalInr, addItem, incrementItem, decrementItem, clearCart } =
    useCart();
  const { user, settings } = useAuth();

  const [quickDishes, setQuickDishes] = useState([]);
  const [fulfillment, setFulfillment] = useState('pickup');
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  // Order Tracker state
  const [trackCode, setTrackCode] = useState('');
  const [trackedOrder, setTrackedOrder] = useState(null);
  const [trackError, setTrackError] = useState('');
  const [trackingLoading, setTrackingLoading] = useState(false);

  useEffect(() => {
    apiFetch('/menu')
      .then((data) => {
        const all = data.items || [];
        const selected = QUICK_ADD_SLUGS.map((slug) => all.find((i) => i.slug === slug)).filter(Boolean);
        setQuickDishes(selected.length ? selected : all.slice(0, 6));
      })
      .catch((err) => console.error('Failed to load quick dishes:', err));
  }, []);

  useEffect(() => {
    if (user) {
      if (!fullName && user.fullName) setFullName(user.fullName);
      if (!phone && user.phone) setPhone(user.phone);
      if (!email && user.email) setEmail(user.email);
      if (!address && user.defaultAddress) setAddress(user.defaultAddress);
    }
  }, [user]);

  const handleCheckout = async (e) => {
    e.preventDefault();
    setFormError('');

    if (items.length === 0) {
      setFormError('Please add at least one dish to your order.');
      return;
    }
    if (!fullName.trim() || !/^\d{10}$/.test(phone.trim())) {
      setFormError('Please enter your full name and a valid 10-digit mobile number.');
      return;
    }
    if (fulfillment === 'delivery' && !address.trim()) {
      setFormError('Please enter a delivery address for local delivery.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        customerName: fullName.trim(),
        customerPhone: phone.trim(),
        customerEmail: email.trim(),
        fulfillmentType: fulfillment,
        deliveryAddress: fulfillment === 'delivery' ? address.trim() : '',
        paymentMethod,
        items: items.map((i) => ({
          menuItemId: i.menuItemId,
          slug: i.slug,
          name: i.name,
          quantity: i.qty,
          customisationNote: i.customisationNote,
        })),
      };

      const data = await apiFetch('/orders', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      setConfirmedOrder(data.order);
      setTrackCode(data.order.orderCode);
      setTrackedOrder(data.order);
      clearCart();
    } catch (err) {
      setFormError(err.message || 'Unable to place your order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrackOrder = async (e) => {
    e.preventDefault();
    setTrackError('');
    setTrackedOrder(null);
    const code = trackCode.trim().toUpperCase();
    if (!code) {
      setTrackError('Enter an Order ID like CC-482910.');
      return;
    }
    setTrackingLoading(true);
    try {
      const data = await apiFetch(`/orders/track/${encodeURIComponent(code)}`);
      setTrackedOrder(data.order);
    } catch (err) {
      setTrackError(err.message);
    } finally {
      setTrackingLoading(false);
    }
  };

  const gstLabel = settings?.gstRatePercent ?? 5;

  return (
    <div className="max-w-7xl w-full mx-auto px-gutter-md lg:px-gutter-xl py-section">
      <div className="flex flex-col gap-gutter-xs mb-gutter-xl">
        <span className="font-label text-label-sm text-light-secondary">
          Freshly Prepared • Pickup or Local Delivery
        </span>
        <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface">
          Order Online &amp; Checkout
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        {/* Left: Quick Menu Selection & Live Order Tracker */}
        <section className="lg:col-span-7 flex flex-col gap-gutter-lg">
          <div className="flex items-center justify-between gap-gutter-md">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Add Dishes to Your Order
            </h2>
            <Link to="/menu" className="font-label text-label-lg text-light-primary hover:underline">
              Browse Full Menu →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md items-stretch">
            {quickDishes.map((dish) => (
              <article
                key={dish._id || dish.slug}
                className="h-full rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col justify-between gap-gutter-md"
              >
                <div className="flex gap-gutter-md items-start">
                  <img
                    src={dish.imageUrl}
                    alt={dish.name}
                    className="w-20 h-20 rounded-md object-cover shrink-0"
                  />
                  <div className="flex flex-col gap-gutter-xs">
                    <h3 className="font-title text-title-md text-light-on-surface">{dish.name}</h3>
                    <span className="font-title text-title-md text-light-secondary tabular-nums">
                      ₹{dish.priceInr}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => addItem(dish, dish.customisationOptions?.[0] || '', false)}
                  className="w-full py-2 rounded-full bg-light-surface-container text-light-primary font-label text-label-lg hover:bg-light-surface-container-high transition-colors duration-state-change active:scale-95"
                >
                  Add to Order
                </button>
              </article>
            ))}
          </div>

          {/* Live Order Tracker */}
          <div className="mt-gutter-md rounded-xl bg-light-surface-container border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Track an Existing Order
              </h2>
              <p className="text-body-md text-light-on-surface-variant">
                Enter your Order ID (e.g. <span className="font-mono">CC-482910</span>) to check
                live kitchen status.
              </p>
            </div>
            <form onSubmit={handleTrackOrder} className="flex flex-col sm:flex-row gap-gutter-sm">
              <input
                type="text"
                value={trackCode}
                onChange={(e) => setTrackCode(e.target.value)}
                placeholder="CC-482910"
                className="flex-1 px-gutter-md py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-body-md font-mono text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
              <button
                type="submit"
                disabled={trackingLoading}
                className="h-11 px-gutter-lg rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-on-primary-container transition-colors"
              >
                {trackingLoading ? 'Checking...' : 'Check Status'}
              </button>
            </form>
            {trackError && (
              <p role="alert" className="text-body-md text-light-error font-label">
                {trackError}
              </p>
            )}
            {trackedOrder && (
              <div className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="font-mono text-mono-md font-semibold text-light-on-surface">
                    {trackedOrder.orderCode}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm">
                    {STATUS_LABELS[trackedOrder.orderStatus] || trackedOrder.orderStatus}
                  </span>
                </div>
                <p className="text-body-md text-light-on-surface-variant">
                  Guest: {trackedOrder.customerName} •{' '}
                  {trackedOrder.fulfillmentType === 'delivery' ? 'Local Delivery' : 'Café Pickup'} •{' '}
                  <span className="tabular-nums font-semibold">₹{trackedOrder.grandTotalInr}</span>
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Right: Cart Summary & Checkout Form */}
        <aside
          id="order-summary-panel"
          className="lg:col-span-5 rounded-xl bg-light-surface-container-low border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-lg"
        >
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Your Order Summary
          </h2>

          {/* Cart Items */}
          <div className="flex flex-col gap-gutter-sm">
            {items.length === 0 ? (
              <p className="text-body-md text-light-on-surface-variant">
                Your cart is empty. Add dishes from the left or from Our Menu to continue.
              </p>
            ) : (
              items.map((item) => (
                <div
                  key={item.key}
                  className="flex items-center justify-between gap-gutter-sm p-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant"
                >
                  <div>
                    <p className="font-title text-title-md text-light-on-surface">
                      {item.displayName}
                    </p>
                    <p className="text-body-md text-light-secondary tabular-nums">
                      ₹{item.priceInr * item.qty}
                    </p>
                  </div>
                  <div className="flex items-center gap-gutter-xs">
                    <button
                      type="button"
                      onClick={() => decrementItem(item.key)}
                      aria-label="Decrease quantity"
                      className="w-8 h-8 rounded-full bg-light-surface-container font-label"
                    >
                      -
                    </button>
                    <span className="w-6 text-center tabular-nums font-label">{item.qty}</span>
                    <button
                      type="button"
                      onClick={() => incrementItem(item.key)}
                      aria-label="Increase quantity"
                      className="w-8 h-8 rounded-full bg-light-surface-container font-label"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Totals */}
          <div className="pt-gutter-md border-t border-light-outline-variant flex flex-col gap-gutter-xs text-body-md">
            <div className="flex justify-between">
              <span className="text-light-on-surface-variant">Subtotal</span>
              <span className="tabular-nums font-semibold">₹{subtotalInr}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-light-on-surface-variant">GST ({gstLabel}%)</span>
              <span className="tabular-nums">₹{taxInr}</span>
            </div>
            <div className="flex justify-between pt-gutter-xs border-t border-light-outline-variant text-title-md">
              <span>Grand Total</span>
              <span className="tabular-nums text-light-primary">₹{grandTotalInr}</span>
            </div>
          </div>

          {/* Fulfillment Toggle */}
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-lg text-light-on-surface">
              Fulfillment Method
            </span>
            <div className="grid grid-cols-2 gap-gutter-sm">
              <button
                type="button"
                onClick={() => setFulfillment('pickup')}
                className={
                  fulfillment === 'pickup'
                    ? 'py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg'
                    : 'py-2.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-lg'
                }
              >
                Café Pickup
              </button>
              <button
                type="button"
                onClick={() => setFulfillment('delivery')}
                className={
                  fulfillment === 'delivery'
                    ? 'py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg'
                    : 'py-2.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-lg'
                }
              >
                Local Delivery
              </button>
            </div>
          </div>

          {/* Payment Method */}
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-lg text-light-on-surface">Payment Method</span>
            <div className="grid grid-cols-3 gap-gutter-xs">
              {[
                { id: 'upi', label: 'UPI / QR' },
                { id: 'card', label: 'Card' },
                { id: 'pay_at_cafe', label: 'Pay at Café' },
              ].map((pm) => (
                <button
                  key={pm.id}
                  type="button"
                  onClick={() => setPaymentMethod(pm.id)}
                  className={
                    paymentMethod === pm.id
                      ? 'py-2 px-2 rounded-full bg-light-secondary text-light-on-secondary font-label text-label-sm'
                      : 'py-2 px-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-sm'
                  }
                >
                  {pm.label}
                </button>
              ))}
            </div>
          </div>

          {/* Customer Details Form */}
          <form onSubmit={handleCheckout} className="flex flex-col gap-gutter-md" noValidate>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-light-on-surface">Full name</span>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full px-gutter-md py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-light-on-surface">Phone number</span>
              <input
                type="tel"
                required
                inputMode="numeric"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit mobile number"
                className="w-full px-gutter-md py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-light-on-surface">
                Email address (optional, for order history)
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-gutter-md py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </label>

            {fulfillment === 'delivery' && (
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-light-on-surface">
                  Delivery address
                </span>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House / Flat, Street, Landmark"
                  className="w-full px-gutter-md py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </label>
            )}

            {formError && (
              <p className="text-body-md text-light-error font-label" role="alert">
                {formError}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-11 px-gutter-lg rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-on-primary-container transition-colors duration-state-change disabled:opacity-60"
            >
              <span>
                {submitting
                  ? 'Placing Order...'
                  : grandTotalInr > 0
                    ? `Place Order • ₹${grandTotalInr}`
                    : 'Place Order'}
              </span>
            </button>
          </form>

          {/* Order Confirmation Box */}
          {confirmedOrder && (
            <div
              role="status"
              className="rounded-lg bg-light-primary-container text-light-on-primary-container p-gutter-md flex flex-col gap-gutter-xs"
            >
              <div className="flex items-center gap-gutter-xs font-title text-title-md">
                <span className="material-symbols-outlined text-success" aria-hidden="true">
                  check_circle
                </span>
                <span>Order Confirmed!</span>
              </div>
              <p className="text-body-md">
                Order ID:{' '}
                <span className="font-mono text-mono-md font-semibold">
                  {confirmedOrder.orderCode}
                </span>
              </p>
              <p className="text-body-md">
                Total: <span className="font-semibold tabular-nums">₹{confirmedOrder.grandTotalInr}</span> •{' '}
                Prepared fresh in ~20 mins.
              </p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
