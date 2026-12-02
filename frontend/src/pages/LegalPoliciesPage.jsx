import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

const TABS = [
  { id: 'privacy', label: 'Privacy Policy' },
  { id: 'terms', label: 'Terms & Conditions' },
  { id: 'refund', label: 'Refund & Cancellation' },
];

export default function LegalPoliciesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryTab = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState(
    TABS.some((t) => t.id === queryTab) ? queryTab : 'privacy'
  );

  useEffect(() => {
    if (queryTab && TABS.some((t) => t.id === queryTab)) {
      setActiveTab(queryTab);
    }
  }, [queryTab]);

  const selectTab = (id) => {
    setActiveTab(id);
    setSearchParams({ tab: id });
  };

  return (
    <div className="max-w-4xl w-full mx-auto px-gutter-md lg:px-gutter-xl py-section flex flex-col gap-gutter-xl">
      <div className="flex flex-col gap-gutter-xs">
        <span className="font-label text-label-sm text-light-secondary">Policies &amp; Governance</span>
        <h1 className="font-display text-display-md-mobile lg:text-display-md text-light-on-surface">
          Legal Policies
        </h1>
      </div>

      {/* Policy Tabs */}
      <div className="flex flex-wrap gap-gutter-sm border-b border-light-outline-variant pb-gutter-md">
        {TABS.map((tab) => {
          const act = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => selectTab(tab.id)}
              className={
                act
                  ? 'h-11 px-gutter-lg rounded-full bg-light-primary text-light-on-primary font-label text-label-lg'
                  : 'h-11 px-gutter-lg rounded-full bg-light-surface-container border border-light-outline-variant text-light-on-surface font-label text-label-lg'
              }
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'privacy' && (
        <section className="flex flex-col gap-gutter-md text-body-lg text-light-on-surface-variant">
          <h2 className="font-headline text-headline-md text-light-on-surface">Privacy Policy</h2>
          <p>
            Crave Culture Café &amp; Kitchen collects only the information needed to fulfil your
            food orders, respond to contact inquiries, and send optional newsletter updates.
          </p>
          <h3 className="font-title text-title-lg text-light-on-surface">Payment Security</h3>
          <p>
            Online payments are processed securely. We never store card numbers, CVV codes, or
            banking credentials on our servers.
          </p>
        </section>
      )}

      {activeTab === 'terms' && (
        <section className="flex flex-col gap-gutter-md text-body-lg text-light-on-surface-variant">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Terms &amp; Conditions
          </h2>
          <p>
            Menu prices are listed in INR and are subject to applicable GST. All items are prepared
            fresh to order and subject to daily kitchen availability.
          </p>
        </section>
      )}

      {activeTab === 'refund' && (
        <section className="flex flex-col gap-gutter-md text-body-lg text-light-on-surface-variant">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Refund &amp; Cancellation Policy
          </h2>
          <p>
            Orders may be cancelled for a full refund within 5 minutes of placement before kitchen
            preparation begins. If an item arrives damaged or incorrect, contact our team with your
            Order ID for a prompt replacement or refund.
          </p>
        </section>
      )}
    </div>
  );
}
