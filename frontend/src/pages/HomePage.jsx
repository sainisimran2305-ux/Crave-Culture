import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../services/api';
import { useCart } from '../context/CartContext';

const HERO_IMG =
  'https://lh3.googleusercontent.com/aida/ALJJyrCves4w0GEzYgGOv1Karqz7mUhaPILXUHwak6lnKlE18ZTyIBmAnwVmsQrC6gvLNIbdFSomCYcDBuiyJo3k8N4ER680MIOPTiqQCJxKBekHV5UELKiEPMyQMBqmxEnCLgPTKkpC_Qo0_l6C8IapyOkRsCSV3Hh4ow7wZR-QI_NzlrDY2ZnihF2FaqlgBEe772IEr7n9Wukt5eCVFo4_RYtAbZ2WhcLFK3y01U6DVMLvM4qXlqlXz-Enjg';
const WHY_CHOOSE_IMG =
  'https://lh3.googleusercontent.com/aida/ALJJyrCss3oP6zRFatJgL2GVHjMdHSA6FbWJR_k8NarlSHiyf0Xg2mRe9xNPquf_NoDOqUSPAk17Chsqeeh0q-vzPmqsnOGruY1j9P-DrziwNIP3EXMkwUqcVRAq9ibGAnTyh_3EveLf2choKlhoGGsmxL5K7H0z0jo2_HqiLjK2_i9XDK6q6_3rZ_4WDssfe29P6SDBp4DcvI8ui83CEMrZbAS5I56RiErDsMkbZJIKtGS6wnro-bkZrxzx5OxJEOLEirQ';
const AMBIENCE_IMG =
  'https://lh3.googleusercontent.com/aida/ALJJyrDXQpp-7hywe8Y9coBDolCegEy89a3Vl7tGiOy1HTf_uCxBbkDyCSscYi6yaZxMlZvYTIPxpiK9QlE8vStccZN-7JcvUMoeF-e_j8cPlOlGa21detT0LBwOOeOlVubhLnbvH6hKJh_qI7pJLk_Nm9_Qy_XZKDhmz26BT-73_sMUEFpoPp_2MVigIKMf4VvnU50yAX-qTnz3fiJ_3kmoNSdO54Z3OPjPb9g5FyFPz-zLPZLft-GYrw';

export default function HomePage() {
  const { addItem } = useCart();
  const [popularDishes, setPopularDishes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [blogPosts, setBlogPosts] = useState([]);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterFeedback, setNewsletterFeedback] = useState({ type: '', text: '' });
  const [submittingNewsletter, setSubmittingNewsletter] = useState(false);

  useEffect(() => {
    Promise.all([
      apiFetch('/menu?popular=true'),
      apiFetch('/testimonials'),
      apiFetch('/blogs'),
    ])
      .then(([menuRes, testRes, blogRes]) => {
        setCategories(menuRes.categories || []);
        setPopularDishes((menuRes.items || []).slice(0, 4));
        setTestimonials(testRes.testimonials || []);
        setBlogPosts((blogRes.posts || []).slice(0, 3));
      })
      .catch((err) => console.error('Failed to load home data:', err));
  }, []);

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    const val = newsletterEmail.trim();
    if (!val || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
      setNewsletterFeedback({ type: 'error', text: 'Please enter a valid email address.' });
      return;
    }

    setSubmittingNewsletter(true);
    try {
      const data = await apiFetch('/newsletter', {
        method: 'POST',
        body: JSON.stringify({ email: val }),
      });
      setNewsletterFeedback({ type: 'success', text: data.message });
      if (!data.alreadySubscribed) setNewsletterEmail('');
    } catch (err) {
      setNewsletterFeedback({ type: 'error', text: err.message });
    } finally {
      setSubmittingNewsletter(false);
    }
  };

  return (
    <>
      {/* 1. Hero Section */}
      <section className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-xl py-gutter-xl lg:py-section">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          <div className="lg:col-span-6 flex flex-col gap-gutter-lg">
            <div>
              <span
                role="status"
                className="inline-flex items-center gap-gutter-sm px-gutter-md py-1.5 rounded-full bg-light-surface-container text-light-on-secondary-container font-label text-label-sm"
              >
                <span className="w-2 h-2 rounded-full bg-muted-gold" aria-hidden="true" />
                <span>Multi-Cuisine Café &amp; Kitchen</span>
              </span>
            </div>

            <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface text-balance">
              Good Food. Great Mood.
            </h1>

            <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
              From wood-fired Italian pizzas and comforting Indian curries to crisp South Indian
              dosas and iced matcha lattes—Crave Culture is your everyday spot for unhurried meals
              and good company.
            </p>

            <div className="flex flex-wrap items-center gap-gutter-md">
              <Link
                to="/order-online"
                className="inline-flex items-center justify-center gap-gutter-sm h-11 px-gutter-lg rounded-full bg-light-primary text-light-on-primary font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-on-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary active:scale-95"
              >
                <span>Order Now</span>
              </Link>

              <Link
                to="/menu"
                className="inline-flex items-center justify-center gap-gutter-sm h-11 px-gutter-lg rounded-full bg-light-surface-container text-light-on-secondary-container border border-light-outline-variant font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-high focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-secondary active:scale-95"
              >
                <span>Explore Our Menu</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-xl overflow-hidden bg-light-surface-container border border-light-outline-variant">
              <img
                src={HERO_IMG}
                alt="Sunlit Crave Culture café table with artisanal iced coffee, margherita pizza, and fresh pasta"
                className="w-full aspect-[16/10] object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Popular Dishes */}
      <section
        id="popular-dishes"
        className="bg-light-surface-container-low py-section border-y border-light-outline-variant"
      >
        <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-xl flex flex-col gap-gutter-xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
                Popular Dishes
              </h2>
              <p className="font-body text-body-lg text-light-on-surface-variant">
                Guest favourites freshly prepared across our kitchen and espresso bar.
              </p>
            </div>
            <a
              href="#cuisines"
              className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-primary hover:underline"
            >
              <span>Browse All 6 Cuisines</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_forward
              </span>
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
            {popularDishes.map((dish) => (
              <article
                key={dish._id || dish.slug}
                className="h-full rounded-lg bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden flex flex-col justify-between transition-transform duration-state-change ease-state-change hover:-translate-y-0.5"
              >
                <div>
                  <img
                    src={dish.imageUrl}
                    alt={dish.name}
                    className="w-full aspect-[4/3] object-cover"
                    loading="lazy"
                  />
                  <div className="p-gutter-md flex flex-col gap-gutter-sm">
                    <header className="flex items-start justify-between gap-gutter-sm">
                      <h3 className="font-title text-title-lg text-light-on-surface">{dish.name}</h3>
                      <span className="font-title text-title-md text-light-secondary tabular-nums">
                        ₹{dish.priceInr}
                      </span>
                    </header>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      {dish.description}
                    </p>
                  </div>
                </div>
                <footer className="px-gutter-md pb-gutter-md pt-gutter-sm flex items-center justify-between gap-gutter-sm">
                  <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-success">
                    <span className="w-2 h-2 rounded-full bg-success" aria-hidden="true" />
                    Veg • {dish.categoryName}
                  </span>
                  <button
                    type="button"
                    onClick={() => addItem(dish, dish.customisationOptions?.[0] || '')}
                    className="inline-flex items-center gap-gutter-xs px-gutter-md py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-on-primary-container transition-colors duration-state-change active:scale-95"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      add_shopping_cart
                    </span>
                    <span>Add</span>
                  </button>
                </footer>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Cuisine Category Cards */}
      <section
        id="cuisines"
        className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-xl py-section flex flex-col gap-gutter-xl w-full"
      >
        <div className="flex flex-col gap-gutter-xs max-w-prose">
          <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
            Six Kitchens, One Table
          </h2>
          <p className="font-body text-body-lg text-light-on-surface-variant">
            Choose a cuisine to explore signature dishes, customisations, and freshly brewed pairings.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              to={`/cuisines/${cat.slug}`}
              className="group h-full rounded-lg bg-light-surface-container border border-light-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-md transition-colors duration-state-change hover:bg-light-surface-container-high"
            >
              <header className="flex items-center justify-between">
                <h3 className="font-title text-title-lg text-light-on-surface">{cat.name}</h3>
                <span
                  className="material-symbols-outlined text-light-primary transition-transform duration-state-change group-hover:translate-x-1"
                  aria-hidden="true"
                >
                  arrow_forward
                </span>
              </header>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {cat.summaryLine || cat.description}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Why Choose Crave Culture */}
      <section
        id="about"
        className="bg-light-surface-container-low py-section border-y border-light-outline-variant"
      >
        <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          <div className="lg:col-span-5">
            <div className="rounded-xl overflow-hidden border border-light-outline-variant bg-light-surface-container">
              <img
                src={WHY_CHOOSE_IMG}
                alt="Warm chocolate brownie with vanilla gelato at Crave Culture"
                className="w-full aspect-[4/3] object-cover"
                loading="lazy"
              />
            </div>
          </div>
          <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
              Why Choose Crave Culture
            </h2>
            <div className="flex flex-col gap-gutter-md">
              <div className="pb-gutter-md border-b border-light-outline-variant flex flex-col gap-gutter-xs">
                <h3 className="font-title text-title-lg text-light-on-surface">Made Fresh to Order</h3>
                <p className="font-body text-body-md text-light-on-surface-variant text-balance">
                  Every pizza crust, curry base, and espresso shot is prepared fresh when you
                  order—never reheated.
                </p>
              </div>
              <div className="pb-gutter-md border-b border-light-outline-variant flex flex-col gap-gutter-xs">
                <h3 className="font-title text-title-lg text-light-on-surface">
                  Built for Long Conversations
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant text-balance">
                  Comfortable seating, warm natural light, and fast Wi-Fi welcome study sessions
                  and group catch-ups.
                </p>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <h3 className="font-title text-title-lg text-light-on-surface">
                  Premium Craft, Honest Prices
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant text-balance">
                  Thoughtful plating and café-grade ingredients priced for students, young
                  professionals, and families.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Café Ambience & Experience */}
      <section id="ambience" className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-xl py-section w-full">
        <div className="rounded-xl overflow-hidden bg-light-primary text-light-on-primary grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7">
            <img
              src={AMBIENCE_IMG}
              alt="Crave Culture café interior with forest green booths, oak tables, and indoor plants"
              className="w-full h-full min-h-72 object-cover"
              loading="lazy"
            />
          </div>
          <div className="lg:col-span-5 p-gutter-xl flex flex-col justify-center gap-gutter-lg">
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-primary">
              A Space That Feels Like Yours
            </h2>
            <p className="font-body text-body-lg text-light-primary-container text-pretty">
              Forest green booths, warm oak tables, and sunlit corners designed for afternoon iced
              coffees, late-evening pasta dates, and weekend family brunches.
            </p>
            <div>
              <Link
                to="/contact"
                className="inline-flex items-center gap-gutter-sm px-gutter-lg py-3 rounded-full bg-light-surface text-light-on-surface font-label text-label-lg hover:bg-light-surface-container transition-colors duration-state-change"
              >
                <span>Plan Your Visit</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Customer Testimonials */}
      <section className="bg-light-surface-container-low py-section border-y border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-xl flex flex-col gap-gutter-xl">
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
              Loved by Our Guests
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Stories shared by regulars across coffee runs, study sessions, and weekend dinners.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
            {testimonials.map((t) => (
              <article
                key={t._id || t.guestName}
                className="h-full rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-md"
              >
                <p className="font-body text-body-md text-light-on-surface">“{t.quote}”</p>
                <footer className="flex items-center justify-between pt-gutter-sm border-t border-light-outline-variant">
                  <span className="font-title text-title-md text-light-on-surface">{t.guestName}</span>
                  <span className="font-label text-label-sm text-light-secondary">
                    {Number(t.rating || 5).toFixed(1)} ★
                  </span>
                </footer>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Latest Blog Articles */}
      <section
        id="blog"
        className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-xl py-section flex flex-col gap-gutter-xl w-full"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
              From the Crave Journal
            </h2>
            <p className="font-body text-body-lg text-light-on-surface-variant">
              Stories on café culture, seasonal brews, and multi-cuisine pairings.
            </p>
          </div>
          <Link
            to="/blog"
            className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-primary hover:underline"
          >
            <span>View All Stories</span>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_forward
            </span>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg items-stretch">
          {blogPosts.map((post, idx) => (
            <Link
              key={post.slug}
              to={`/blog/${post.slug}`}
              className="group h-full rounded-lg bg-light-surface-container border border-light-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-md hover:bg-light-surface-container-high transition-colors duration-state-change"
            >
              <div className="flex flex-col gap-gutter-sm">
                {idx === 0 && post.featuredImageUrl && (
                  <img
                    src={post.featuredImageUrl}
                    alt={post.title}
                    className="w-full aspect-[16/9] object-cover rounded-md"
                    loading="lazy"
                  />
                )}
                <span className="font-label text-label-sm text-light-secondary">{post.tag}</span>
                <h3 className="font-title text-title-lg text-light-on-surface">{post.title}</h3>
                <p className="font-body text-body-md text-light-on-surface-variant text-balance">
                  {post.excerpt}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 font-label text-label-lg text-light-primary">
                <span>Read Article</span>
                <span
                  className="material-symbols-outlined text-title-md transition-transform duration-state-change group-hover:translate-x-1"
                  aria-hidden="true"
                >
                  arrow_forward
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 8. Newsletter Subscription */}
      <section className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-xl pb-section w-full">
        <div className="rounded-xl bg-light-surface-container border border-light-outline-variant p-gutter-xl flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-xl">
          <div className="flex flex-col gap-gutter-xs max-w-prose">
            <h2 className="font-headline text-headline-md text-light-on-surface">Join Our Table</h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Get first dibs on seasonal menu drops, acoustic evenings, and subscriber-only café
              treats.
            </p>
          </div>
          <form
            onSubmit={handleNewsletterSubmit}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-sm w-full lg:w-auto"
            noValidate
          >
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
            <input
              id="newsletter-email"
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="you@example.com"
              className="min-w-64 px-gutter-md py-3 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
            <button
              type="submit"
              disabled={submittingNewsletter}
              className="inline-flex items-center justify-center gap-gutter-sm h-11 px-gutter-lg rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-on-primary-container transition-colors duration-state-change disabled:opacity-60"
            >
              <span>{submittingNewsletter ? 'Subscribing...' : 'Subscribe'}</span>
            </button>
          </form>
        </div>
        {newsletterFeedback.text && (
          <p
            role="status"
            className={`mt-gutter-sm text-body-md font-label ${
              newsletterFeedback.type === 'error' ? 'text-light-error' : 'text-success'
            }`}
          >
            {newsletterFeedback.text}
          </p>
        )}
      </section>
    </>
  );
}
