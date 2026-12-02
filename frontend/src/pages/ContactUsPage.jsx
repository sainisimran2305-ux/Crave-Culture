import { useState } from 'react';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function ContactUsPage() {
  const { settings } = useAuth();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (
      !form.name.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()) ||
      !/^\d{10}$/.test(form.phone.trim()) ||
      !form.subject.trim() ||
      form.message.trim().length < 10
    ) {
      setError(
        'Please complete all fields with a valid email, 10-digit phone number, and a message of at least 10 characters.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const data = await apiFetch('/contact', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      setSuccess(data.message);
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (err) {
      setError(err.message || 'Could not send your message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl w-full mx-auto px-gutter-md lg:px-gutter-xl py-section flex flex-col gap-section">
      {/* Contact Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-sm">
            <span className="font-label text-label-sm text-light-secondary">Get in Touch</span>
            <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface">
              Contact Us
            </h1>
            <p className="font-body text-body-lg text-light-on-surface-variant">
              Questions about table reservations, group bookings, or catering? Send us a note
              below.
            </p>
          </div>

          <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
            <div>
              <h2 className="font-title text-title-md text-light-on-surface">Café Location</h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {settings?.locationAddress || '14, Indiranagar 100 Feet Road, Bengaluru 560038'}
              </p>
            </div>
            <div>
              <h2 className="font-title text-title-md text-light-on-surface">Opening Hours</h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {settings?.openingHours || 'Monday – Sunday: 9:00 AM – 11:00 PM'}
              </p>
            </div>
            <div>
              <h2 className="font-title text-title-md text-light-on-surface">Contact &amp; Social</h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {settings?.contactEmail || 'hello@craveculture.in'} •{' '}
                {settings?.contactPhone || '+91 80 4123 7890'}
              </p>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {settings?.socialChannels || 'Instagram • Facebook • X'}
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl">
          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md" noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-light-on-surface">Full name</span>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Your name"
                  className="w-full px-gutter-md py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-light-on-surface">
                  Email address
                </span>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                  className="w-full px-gutter-md py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-light-on-surface">Phone number</span>
                <input
                  type="tel"
                  required
                  inputMode="numeric"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="10-digit mobile number"
                  className="w-full px-gutter-md py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-light-on-surface">Subject</span>
                <input
                  type="text"
                  required
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  placeholder="Table booking, feedback, catering"
                  className="w-full px-gutter-md py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </label>
            </div>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-light-on-surface">Message</span>
              <textarea
                rows="4"
                required
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Tell us how we can help (minimum 10 characters)..."
                className="w-full px-gutter-md py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </label>

            {error && (
              <p className="text-body-md text-light-error font-label" role="alert">
                {error}
              </p>
            )}
            {success && (
              <p className="text-body-md text-success font-label" role="status">
                {success}
              </p>
            )}

            <div>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-gutter-sm h-11 px-gutter-lg rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-on-primary-container transition-colors duration-state-change disabled:opacity-60"
              >
                <span>{submitting ? 'Sending...' : 'Send Message'}</span>
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="flex flex-col gap-gutter-lg">
        <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
          Frequently Asked Questions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          <details className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-lg">
            <summary className="font-title text-title-md text-light-on-surface cursor-pointer">
              Are all dishes vegetarian-friendly?
            </summary>
            <p className="mt-2 text-body-md text-light-on-surface-variant">
              Yes, every dish listed on our current menu is 100% vegetarian, with dedicated prep
              zones and clear allergen notes.
            </p>
          </details>
          <details className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-lg">
            <summary className="font-title text-title-md text-light-on-surface cursor-pointer">
              How does online ordering work?
            </summary>
            <p className="mt-2 text-body-md text-light-on-surface-variant">
              Add dishes from Our Menu, choose Café Pickup or Local Delivery in Order Online, and
              complete checkout to receive your unique Order ID.
            </p>
          </details>
          <details className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-lg">
            <summary className="font-title text-title-md text-light-on-surface cursor-pointer">
              What payment methods are supported?
            </summary>
            <p className="mt-2 text-body-md text-light-on-surface-variant">
              Online orders support UPI, cards, and Pay at Café pickup, with server-verified pricing
              and instant Order ID tracking.
            </p>
          </details>
          <details className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-lg">
            <summary className="font-title text-title-md text-light-on-surface cursor-pointer">
              Do you take table reservations for groups?
            </summary>
            <p className="mt-2 text-body-md text-light-on-surface-variant">
              Yes! Send your preferred date, time, and group size through the contact form above and
              our team will confirm availability.
            </p>
          </details>
        </div>
      </section>
    </div>
  );
}
