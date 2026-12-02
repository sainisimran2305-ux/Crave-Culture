import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { apiFetch } from '../services/api';
import { useCart } from '../context/CartContext';

const CUISINE_TABS = [
  { name: 'Indian', slug: 'indian' },
  { name: 'Chinese', slug: 'chinese' },
  { name: 'Italian', slug: 'italian' },
  { name: 'South Indian', slug: 'south-indian' },
  { name: 'Beverages', slug: 'beverages' },
  { name: 'Desserts', slug: 'desserts' },
];

export default function CuisineDetailPage() {
  const { slug = 'indian' } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const [category, setCategory] = useState(null);
  const [items, setItems] = useState([]);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    apiFetch(`/menu/cuisines/${slug}`)
      .then((data) => {
        setCategory(data.category);
        setItems(data.items || []);
        setRelated(data.related || []);
      })
      .catch(() => {
        navigate('/cuisines/indian', { replace: true });
      })
      .finally(() => setLoading(false));
  }, [slug, navigate]);

  const title =
    category && (category.name === 'Beverages' || category.name === 'Desserts')
      ? category.name
      : `${category?.name || 'Indian'} Kitchen`;

  return (
    <div className="max-w-7xl w-full mx-auto px-gutter-md lg:px-gutter-xl py-section flex flex-col gap-gutter-xl">
      {/* Cuisine Switcher */}
      <div className="flex flex-wrap items-center gap-gutter-sm">
        {CUISINE_TABS.map((tab) => {
          const active = tab.slug === slug;
          return (
            <button
              key={tab.slug}
              type="button"
              onClick={() => navigate(`/cuisines/${tab.slug}`)}
              className={
                active
                  ? 'h-11 px-gutter-lg rounded-full bg-light-primary text-light-on-primary font-label text-label-lg'
                  : 'h-11 px-gutter-lg rounded-full bg-light-surface-container border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-high transition-colors'
              }
            >
              {tab.name}
            </button>
          );
        })}
      </div>

      {/* Cuisine Banner */}
      {loading ? (
        <div className="h-72 rounded-xl bg-light-surface-container animate-pulse border border-light-outline-variant" />
      ) : (
        category && (
          <section className="rounded-xl overflow-hidden bg-light-surface-container border border-light-outline-variant grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-6 p-gutter-xl flex flex-col gap-gutter-md">
              <span className="font-label text-label-sm text-light-secondary">Cuisine Kitchen</span>
              <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface">
                {title}
              </h1>
              <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
                {category.description}
              </p>
              <div>
                <Link
                  to={`/menu?category=${encodeURIComponent(category.name)}`}
                  className="inline-flex items-center justify-center h-11 px-gutter-lg rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-on-primary-container transition-colors"
                >
                  <span>View Complete Menu</span>
                </Link>
              </div>
            </div>
            <div className="lg:col-span-6">
              <img
                src={category.bannerImageUrl}
                alt={title}
                className="w-full aspect-[16/10] object-cover"
              />
            </div>
          </section>
        )
      )}

      {/* Cuisine Dishes */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
        {items.map((item) => (
          <article
            key={item._id || item.slug}
            className="h-full rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-md"
          >
            <div className="flex flex-col gap-gutter-xs">
              <div className="flex items-start justify-between gap-gutter-sm">
                <h2 className="font-title text-title-lg text-light-on-surface">{item.name}</h2>
                <span className="font-title text-title-md text-light-secondary tabular-nums">
                  ₹{item.priceInr}
                </span>
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {item.description}
              </p>
            </div>
            <footer className="flex items-center justify-between pt-gutter-sm border-t border-light-outline-variant">
              <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-success">
                <span className="w-2 h-2 rounded-full bg-success" aria-hidden="true" />
                Veg
              </span>
              <button
                type="button"
                onClick={() => addItem(item, item.customisationOptions?.[0] || '')}
                className="inline-flex items-center gap-1 px-gutter-md py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-on-primary-container transition-colors active:scale-95"
              >
                Order
              </button>
            </footer>
          </article>
        ))}
      </section>

      {/* Related Cuisines */}
      <section className="pt-gutter-lg border-t border-light-outline-variant flex flex-col gap-gutter-md">
        <h2 className="font-headline text-headline-md text-light-on-surface">
          Pair With Another Kitchen
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
          {related.map((rel) => (
            <Link
              key={rel.slug}
              to={`/cuisines/${rel.slug}`}
              className="rounded-lg bg-light-surface-container border border-light-outline-variant p-gutter-lg flex items-center justify-between hover:bg-light-surface-container-high transition-colors"
            >
              <span className="font-title text-title-md text-light-on-surface">
                {rel.name === 'Beverages'
                  ? 'Beverages Bar'
                  : rel.name === 'Desserts'
                    ? 'Desserts'
                    : `${rel.name} Kitchen`}
              </span>
              <span className="material-symbols-outlined text-light-primary" aria-hidden="true">
                arrow_forward
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
