import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { apiFetch } from '../services/api';
import { useCart } from '../context/CartContext';

const CATEGORY_ORDER = ['All', 'Indian', 'Chinese', 'Italian', 'South Indian', 'Beverages', 'Desserts'];

export default function OurMenuPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat = searchParams.get('category') || 'All';
  const [activeCategory, setActiveCategory] = useState(
    CATEGORY_ORDER.includes(initialCat) ? initialCat : 'All'
  );
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCustom, setSelectedCustom] = useState({});
  const { addItem } = useCart();

  useEffect(() => {
    setLoading(true);
    apiFetch('/menu')
      .then((data) => {
        const items = data.items || [];
        setMenuItems(items);
        const defaults = {};
        items.forEach((item) => {
          defaults[item.slug] = item.customisationOptions?.[0] || 'Standard';
        });
        setSelectedCustom(defaults);
      })
      .catch((err) => console.error('Failed to fetch menu:', err))
      .finally(() => setLoading(false));
  }, []);

  const counts = useMemo(() => {
    const map = { All: menuItems.length };
    menuItems.forEach((item) => {
      map[item.categoryName] = (map[item.categoryName] || 0) + 1;
    });
    return map;
  }, [menuItems]);

  const filteredItems = useMemo(() => {
    if (activeCategory === 'All') return menuItems;
    return menuItems.filter((i) => i.categoryName === activeCategory);
  }, [menuItems, activeCategory]);

  const handleCategoryChange = (cat) => {
    setActiveCategory(cat);
    if (cat === 'All') {
      setSearchParams({});
    } else {
      setSearchParams({ category: cat });
    }
  };

  return (
    <>
      {/* Menu Hero & Category Filter Bar */}
      <section className="max-w-7xl w-full mx-auto px-gutter-md lg:px-gutter-xl pt-section pb-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-col gap-gutter-sm max-w-prose">
          <span className="font-label text-label-sm text-light-secondary">
            All 6 Cuisines • Prices in INR
          </span>
          <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface">
            Our Multi-Cuisine Menu
          </h1>
          <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
            Select a cuisine below to browse dishes, choose customisations, and add items directly
            to your order.
          </p>
        </div>

        {/* Category Filter Pills */}
        <div role="tablist" aria-label="Cuisine Categories" className="flex flex-wrap items-center gap-gutter-sm">
          {CATEGORY_ORDER.map((cat) => {
            const isActive = activeCategory === cat;
            const label = cat === 'All' ? `All Cuisines (${counts.All || 0})` : `${cat} (${counts[cat] || 0})`;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleCategoryChange(cat)}
                className={
                  isActive
                    ? 'h-11 px-gutter-lg rounded-full bg-light-primary text-light-on-primary font-label text-label-lg transition-colors duration-state-change'
                    : 'h-11 px-gutter-lg rounded-full bg-light-surface-container text-light-on-surface border border-light-outline-variant font-label text-label-lg hover:bg-light-surface-container-high transition-colors duration-state-change'
                }
              >
                {label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Menu Grid Container */}
      <section className="max-w-7xl w-full mx-auto px-gutter-md lg:px-gutter-xl pb-section">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="h-96 rounded-lg bg-light-surface-container animate-pulse border border-light-outline-variant"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
            {filteredItems.map((item) => (
              <article
                key={item._id || item.slug}
                className="h-full rounded-lg bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden flex flex-col justify-between transition-transform duration-state-change hover:-translate-y-0.5"
              >
                <div>
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-full aspect-[4/3] object-cover"
                    loading="lazy"
                  />
                  <div className="p-gutter-md flex flex-col gap-gutter-sm">
                    <header className="flex items-start justify-between gap-gutter-sm">
                      <h2 className="font-title text-title-lg text-light-on-surface">{item.name}</h2>
                      <span className="font-title text-title-md text-light-secondary tabular-nums">
                        ₹{item.priceInr}
                      </span>
                    </header>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      {item.description}
                    </p>
                    <div className="pt-1">
                      <select
                        aria-label={`Customise ${item.name}`}
                        value={selectedCustom[item.slug] || item.customisationOptions?.[0] || 'Standard'}
                        onChange={(e) =>
                          setSelectedCustom((prev) => ({ ...prev, [item.slug]: e.target.value }))
                        }
                        className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant text-body-md py-1.5 px-2.5 text-light-on-surface"
                      >
                        {(item.customisationOptions?.length ? item.customisationOptions : ['Standard']).map(
                          (opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          )
                        )}
                      </select>
                    </div>
                  </div>
                </div>
                <footer className="px-gutter-md pb-gutter-md pt-gutter-sm flex items-center justify-between gap-gutter-sm">
                  <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-success">
                    <span className="w-2 h-2 rounded-full bg-success" aria-hidden="true" />
                    Veg • {item.categoryName}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      addItem(
                        item,
                        selectedCustom[item.slug] || item.customisationOptions?.[0] || ''
                      )
                    }
                    className="inline-flex items-center gap-gutter-xs px-gutter-md py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-on-primary-container transition-colors duration-state-change active:scale-95"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      add_shopping_cart
                    </span>
                    <span>Add to Cart</span>
                  </button>
                </footer>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
