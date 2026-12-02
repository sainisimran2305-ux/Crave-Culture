import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const CUISINE_LINKS = [
  { name: 'Indian', slug: 'indian' },
  { name: 'Chinese', slug: 'chinese' },
  { name: 'Italian', slug: 'italian' },
  { name: 'South Indian', slug: 'south-indian' },
  { name: 'Beverages', slug: 'beverages' },
  { name: 'Desserts', slug: 'desserts' },
];

export default function Header() {
  const { totalQty, openDrawer } = useCart();
  const { user, isAdmin, settings } = useAuth();
  const [desktopMenuOpen, setDesktopMenuOpen] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [mobileCuisineOpen, setMobileCuisineOpen] = useState(false);
  const dropdownRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  // Close menus on route change
  useEffect(() => {
    setDesktopMenuOpen(false);
    setMobileDrawerOpen(false);
  }, [location.pathname, location.search]);

  // Close desktop dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDesktopMenuOpen(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const isMenuRoute =
    location.pathname.startsWith('/menu') || location.pathname.startsWith('/cuisines');

  const navLinkClass = ({ isActive }) =>
    isActive
      ? 'font-label text-label-lg text-light-primary border-b-2 border-light-primary py-1'
      : 'font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change';

  return (
    <header className="sticky top-0 z-40 bg-light-surface border-b border-light-outline-variant">
      <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-xl h-20 flex items-center justify-between gap-gutter-md">
        {/* Brand Mark */}
        <Link
          to="/"
          className="flex items-center gap-gutter-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary rounded-md"
        >
          <span className="w-10 h-10 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              local_cafe
            </span>
          </span>
          <div className="flex flex-col">
            <span className="font-headline text-title-lg text-light-on-surface leading-tight">
              {settings?.cafeName || 'Crave Culture'}
            </span>
            <span className="font-label text-label-sm text-light-secondary">
              {settings?.tagline || 'Café & Kitchen'}
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-gutter-lg">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/about" className={navLinkClass}>
            About Us
          </NavLink>

          {/* Our Menu Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              aria-expanded={desktopMenuOpen}
              aria-controls="desktop-menu-panel"
              onClick={() => setDesktopMenuOpen((prev) => !prev)}
              className={`inline-flex items-center gap-1 font-label text-label-lg transition-colors duration-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary rounded-md py-1 ${
                isMenuRoute
                  ? 'text-light-primary border-b-2 border-light-primary'
                  : 'text-light-on-surface-variant hover:text-light-primary'
              }`}
            >
              <span>Our Menu</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                expand_more
              </span>
            </button>
            {desktopMenuOpen && (
              <div
                id="desktop-menu-panel"
                className="absolute left-0 top-full mt-2 w-56 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant shadow-lg py-2 z-50"
              >
                <Link
                  to="/menu"
                  className="block px-gutter-md py-2.5 text-body-md font-semibold text-light-primary hover:bg-light-surface-container transition-colors duration-state-change border-b border-light-outline-variant"
                >
                  All 6 Cuisines (Full Menu)
                </Link>
                {CUISINE_LINKS.map((cuisine) => (
                  <Link
                    key={cuisine.slug}
                    to={`/cuisines/${cuisine.slug}`}
                    className="block px-gutter-md py-2.5 text-body-md text-light-on-surface hover:bg-light-surface-container transition-colors duration-state-change"
                  >
                    {cuisine.name}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <NavLink to="/order-online" className={navLinkClass}>
            Order Online
          </NavLink>
          <NavLink to="/blog" className={navLinkClass}>
            Blog
          </NavLink>
          <NavLink to="/gallery" className={navLinkClass}>
            Gallery
          </NavLink>
          <NavLink to="/contact" className={navLinkClass}>
            Contact Us
          </NavLink>
        </nav>

        {/* Header Actions */}
        <div className="flex items-center gap-gutter-sm">
          {/* Account / Admin quick button */}
          <button
            type="button"
            onClick={() => navigate(isAdmin ? '/admin' : '/signin')}
            aria-label={user ? 'Account & Orders' : 'Sign In'}
            title={user ? (isAdmin ? 'Admin Dashboard' : `Signed in as ${user.fullName}`) : 'Sign In'}
            className="hidden sm:inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container text-light-on-surface transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-high focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary active:scale-95"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              {isAdmin ? 'admin_panel_settings' : 'person'}
            </span>
          </button>

          {/* Cart Trigger */}
          <div className="relative">
            <button
              type="button"
              onClick={openDrawer}
              aria-label="Open shopping cart"
              className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container text-light-on-surface transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-high focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary active:scale-95"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                shopping_bag
              </span>
            </button>
            <span
              role="status"
              aria-label={`${totalQty} items in cart`}
              className="absolute -top-1 -right-1 inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm tabular-nums"
            >
              <span>{totalQty}</span>
            </span>
          </div>

          <Link
            to="/order-online"
            className="hidden sm:inline-flex items-center justify-center gap-gutter-sm h-11 px-gutter-lg rounded-full bg-light-primary text-light-on-primary font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-on-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary active:scale-95"
          >
            <span>Order Now</span>
          </Link>

          {/* Mobile Hamburger */}
          <button
            type="button"
            aria-label="Toggle mobile navigation"
            aria-expanded={mobileDrawerOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMobileDrawerOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container text-light-on-surface hover:bg-light-surface-container-high"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              {mobileDrawerOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileDrawerOpen && (
        <div
          id="mobile-nav-drawer"
          className="lg:hidden border-t border-light-outline-variant bg-light-surface px-gutter-md py-gutter-md"
        >
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-gutter-sm">
            <NavLink to="/" end className="py-2 font-label text-label-lg text-light-on-surface">
              Home
            </NavLink>
            <NavLink to="/about" className="py-2 font-label text-label-lg text-light-on-surface">
              About Us
            </NavLink>
            <button
              type="button"
              onClick={() => setMobileCuisineOpen((prev) => !prev)}
              className="py-2 flex items-center justify-between font-label text-label-lg text-light-on-surface"
            >
              <span>Our Menu</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {mobileCuisineOpen ? 'expand_less' : 'expand_more'}
              </span>
            </button>
            {mobileCuisineOpen && (
              <div className="pl-gutter-md flex flex-col gap-gutter-xs border-l border-light-outline-variant">
                <Link to="/menu" className="py-1.5 text-body-md font-semibold text-light-primary">
                  All Cuisines
                </Link>
                {CUISINE_LINKS.map((c) => (
                  <Link
                    key={c.slug}
                    to={`/cuisines/${c.slug}`}
                    className="py-1.5 text-body-md text-light-on-surface-variant"
                  >
                    {c.name}
                  </Link>
                ))}
              </div>
            )}
            <NavLink to="/order-online" className="py-2 font-label text-label-lg text-light-on-surface">
              Order Online
            </NavLink>
            <NavLink to="/blog" className="py-2 font-label text-label-lg text-light-on-surface">
              Blog
            </NavLink>
            <NavLink to="/gallery" className="py-2 font-label text-label-lg text-light-on-surface">
              Gallery
            </NavLink>
            <NavLink to="/contact" className="py-2 font-label text-label-lg text-light-on-surface">
              Contact Us
            </NavLink>
            <NavLink
              to={isAdmin ? '/admin' : '/signin'}
              className="py-2 font-label text-label-lg text-light-primary"
            >
              {user ? (isAdmin ? 'Admin Console' : 'My Account & Orders') : 'Sign In'}
            </NavLink>
          </nav>
        </div>
      )}
    </header>
  );
}
