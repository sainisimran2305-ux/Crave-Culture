import { Link } from 'react-router-dom';

const ABOUT_HERO_IMG =
  'https://lh3.googleusercontent.com/aida/ALJJyrC_4uiMpM3g5IWrEvEHhaxRB6sRuSzexZ74ncENxdD0NINQ8FDyPIgfl_tDFkrwIxTUHwPpED1xmTNz1aCFbsMnEpkGFVeN5OV09nbhnTJhGB4HDvNYHvTxvXxrg9j7sXI_FidK4s3Q8ZzToHoqNi46_Hq_jmzS0KmSPBkX4gderf9tblua-vSTzxsQwB3JQQlvhE7oidfcxu2LSc4_ThG_K1Cj_DhYALvVDeOM1RyDCjOO5a50oA';
const ABOUT_CRAFT_IMG =
  'https://lh3.googleusercontent.com/aida/ALJJyrBvuyXI1tI8J4WGCIqs4Chi30Isi8fT4GWHz3Dta43boFDKj90Q1uRrT3JQzPX6W125wonleq7vNhBsMd02twQcZtLdjG_8XAnn2T59wel1c_2plKTzCMl2ONZmk2eb6-vUkYKkuD4Ml9oAPmtwRCfckUW5IaYYxvpyQlIQ5BE2ARC6aOCkrBKdtas1m8InNSjh900wwUdt52rw1xvjfGaTG9Tv-rvyoyxsUnmLxhXkdvp5VS3_Oq7IH_9tr94';

export default function AboutUsPage() {
  return (
    <>
      {/* Page Hero / Brand Story */}
      <section className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-xl py-section">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          <div className="lg:col-span-6 flex flex-col gap-gutter-lg">
            <div>
              <span
                role="status"
                className="inline-flex items-center gap-gutter-sm px-gutter-md py-1.5 rounded-full bg-light-surface-container text-light-on-secondary-container font-label text-label-sm"
              >
                <span className="w-2 h-2 rounded-full bg-muted-gold" aria-hidden="true" />
                <span>Our Story</span>
              </span>
            </div>

            <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface text-balance">
              Crafted for Every Craving and Every Table
            </h1>

            <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
              Crave Culture Café &amp; Kitchen began with a simple observation: groups of friends
              and families rarely crave the same cuisine at the same time. One person wants a crisp
              Masala Dosa, another wants wood-fired Farmhouse Pizza, and someone else just wants an
              Iced Matcha Latte and a quiet corner.
            </p>
            <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
              We built one warm, contemporary space where six kitchens and an espresso bar work side
              by side—so nobody has to compromise.
            </p>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-xl overflow-hidden border border-light-outline-variant bg-light-surface-container">
              <img
                src={ABOUT_HERO_IMG}
                alt="Warm sunlit interior of Crave Culture Café & Kitchen"
                className="w-full aspect-[16/10] object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Philosophy & Quality Standards */}
      <section className="bg-light-surface-container-low py-section border-y border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          <div className="lg:col-span-5">
            <div className="rounded-xl overflow-hidden border border-light-outline-variant bg-light-surface-container">
              <img
                src={ABOUT_CRAFT_IMG}
                alt="Fresh basil, heirloom tomatoes, roasted coffee beans, and artisan dough"
                className="w-full aspect-[4/3] object-cover"
                loading="lazy"
              />
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
              Our Philosophy &amp; Quality Standards
            </h2>
            <div className="flex flex-col gap-gutter-md">
              <div className="pb-gutter-md border-b border-light-outline-variant flex flex-col gap-gutter-xs">
                <h3 className="font-title text-title-lg text-light-on-surface">
                  Scratch Kitchens, Zero Shortcuts
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant text-balance">
                  Our pizza dough ferments slowly for lightness, our Indian gravies simmer with
                  whole spices, and our batters are ground fresh daily.
                </p>
              </div>
              <div className="pb-gutter-md border-b border-light-outline-variant flex flex-col gap-gutter-xs">
                <h3 className="font-title text-title-lg text-light-on-surface">
                  Specialty Coffee &amp; Matcha
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant text-balance">
                  Every espresso shot and cold brew is calibrated each morning, paired with
                  ceremonial-grade matcha and house-made fruit purees.
                </p>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <h3 className="font-title text-title-lg text-light-on-surface">
                  Hygiene &amp; Transparency
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant text-balance">
                  Dedicated vegetarian prep zones, clear allergen labelling, and honest portion
                  pricing across every plate.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-xl py-section flex flex-col gap-gutter-xl">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
          <article className="h-full rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-md">
            <span className="font-label text-label-sm text-light-secondary">Our Mission</span>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Good Food. Great Mood. Every Day.
            </h2>
            <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
              To serve consistently delicious multi-cuisine food and handcrafted beverages in a space
              that feels warm, unhurried, and genuinely welcoming for students, professionals, and
              families.
            </p>
          </article>

          <article className="h-full rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-md">
            <span className="font-label text-label-sm text-light-secondary">Our Vision</span>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              A Neighbourhood Third Place
            </h2>
            <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
              To be the café you think of first—whether you are celebrating a birthday, finishing a
              design sprint, or catching up over filter coffee and brownies.
            </p>
          </article>
        </div>

        {/* CTA Banner */}
        <div className="rounded-xl bg-light-primary text-light-on-primary p-gutter-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs max-w-prose">
            <h2 className="font-headline text-headline-md text-light-on-primary">
              Ready to Taste the Menu?
            </h2>
            <p className="font-body text-body-md text-light-primary-container">
              Explore 39 freshly prepared dishes across Indian, Chinese, Italian, South Indian,
              Beverages, and Desserts.
            </p>
          </div>
          <Link
            to="/menu"
            className="inline-flex items-center justify-center gap-gutter-sm h-11 px-gutter-lg rounded-full bg-light-surface text-light-on-surface font-label text-label-lg hover:bg-light-surface-container transition-colors duration-state-change"
          >
            <span>Explore Our Menu</span>
          </Link>
        </div>
      </section>
    </>
  );
}
