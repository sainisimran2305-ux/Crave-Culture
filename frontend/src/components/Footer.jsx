import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Footer() {
  const { settings } = useAuth();

  return (
    <footer id="footer" className="bg-light-primary text-light-on-primary py-section">
      <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-xl grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter-xl">
        <div className="flex flex-col gap-gutter-md">
          <span className="font-headline text-headline-md text-light-on-primary">
            {settings?.cafeName || 'Crave Culture'}
          </span>
          <p className="font-body text-body-md text-light-primary-container">
            Good Food. Great Mood. Multi-cuisine café &amp; kitchen crafted for everyday moments.
          </p>
        </div>

        <div className="flex flex-col gap-gutter-sm">
          <h3 className="font-title text-title-md text-light-on-primary">Explore</h3>
          <Link to="/" className="text-body-md text-light-primary-container hover:text-light-on-primary">
            Home
          </Link>
          <Link to="/about" className="text-body-md text-light-primary-container hover:text-light-on-primary">
            About Us
          </Link>
          <Link to="/menu" className="text-body-md text-light-primary-container hover:text-light-on-primary">
            Our Menu
          </Link>
          <Link to="/order-online" className="text-body-md text-light-primary-container hover:text-light-on-primary">
            Order Online
          </Link>
          <Link to="/blog" className="text-body-md text-light-primary-container hover:text-light-on-primary">
            Blog
          </Link>
        </div>

        <div className="flex flex-col gap-gutter-sm">
          <h3 className="font-title text-title-md text-light-on-primary">Cuisines &amp; Links</h3>
          <Link
            to="/cuisines/indian"
            className="text-body-md text-light-primary-container hover:text-light-on-primary"
          >
            Indian &amp; South Indian
          </Link>
          <Link
            to="/cuisines/italian"
            className="text-body-md text-light-primary-container hover:text-light-on-primary"
          >
            Chinese &amp; Italian
          </Link>
          <Link
            to="/cuisines/beverages"
            className="text-body-md text-light-primary-container hover:text-light-on-primary"
          >
            Beverages &amp; Desserts
          </Link>
          <Link
            to="/gallery"
            className="text-body-md text-light-primary-container hover:text-light-on-primary"
          >
            Gallery
          </Link>
          <Link
            to="/signin"
            className="text-body-md text-light-primary-container hover:text-light-on-primary"
          >
            Sign In / Admin Console
          </Link>
        </div>

        <div className="flex flex-col gap-gutter-sm">
          <h3 className="font-title text-title-md text-light-on-primary">Visit &amp; Hours</h3>
          <p className="font-body text-body-md text-light-primary-container">
            {settings?.locationAddress || '14, Indiranagar 100 Feet Road, Bengaluru 560038'}
          </p>
          <p className="font-body text-body-md text-light-primary-container">
            Hours: {settings?.openingHours || '9:00 AM – 11:00 PM Daily'}
          </p>
          <p className="font-body text-body-md text-light-primary-container">
            {settings?.socialChannels || 'Instagram • Facebook • X'}
          </p>
          <Link
            to="/contact"
            className="text-body-md text-light-primary-container hover:text-light-on-primary underline underline-offset-4"
          >
            Contact &amp; Reservations
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-xl mt-gutter-xl pt-gutter-lg border-t border-light-on-primary-container flex flex-col sm:flex-row items-center justify-between gap-gutter-sm text-body-md text-light-primary-container">
        <span>© 2026 Crave Culture Café &amp; Kitchen.</span>
        <div className="flex items-center gap-gutter-md">
          <Link to="/legal?tab=privacy" className="hover:text-light-on-primary">
            Privacy Policy
          </Link>
          <Link to="/legal?tab=terms" className="hover:text-light-on-primary">
            Terms
          </Link>
          <Link to="/legal?tab=refund" className="hover:text-light-on-primary">
            Refund Policy
          </Link>
        </div>
      </div>
    </footer>
  );
}
