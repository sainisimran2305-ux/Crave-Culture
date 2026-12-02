import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { apiFetch } from '../services/api';

export default function BlogPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [activePost, setActivePost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    apiFetch('/blogs')
      .then((data) => {
        const list = data.posts || [];
        setPosts(list);
        if (slug) {
          const found = list.find((p) => p.slug === slug);
          setActivePost(found || null);
        } else {
          setActivePost(null);
        }
      })
      .catch((err) => console.error('Failed to load blogs:', err))
      .finally(() => setLoading(false));
  }, [slug]);

  const openPost = (post) => {
    setActivePost(post);
    navigate(`/blog/${post.slug}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="max-w-7xl w-full mx-auto px-gutter-md lg:px-gutter-xl py-section">
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-80 rounded-lg bg-light-surface-container animate-pulse border border-light-outline-variant"
            />
          ))}
        </div>
      ) : activePost ? (
        /* Article Reader View */
        <article className="max-w-3xl mx-auto flex flex-col gap-gutter-lg">
          <button
            type="button"
            onClick={() => {
              setActivePost(null);
              navigate('/blog');
            }}
            className="self-start inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-primary hover:underline"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_back
            </span>
            <span>Back to All Articles</span>
          </button>

          <div className="flex flex-col gap-gutter-sm">
            <span className="font-label text-label-sm text-light-secondary">{activePost.tag}</span>
            <h1 className="font-display text-display-md-mobile lg:text-display-md text-light-on-surface">
              {activePost.title}
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {activePost.authorName}
            </p>
          </div>

          {activePost.featuredImageUrl && (
            <img
              src={activePost.featuredImageUrl}
              alt={activePost.title}
              className="w-full aspect-[16/9] object-cover rounded-xl border border-light-outline-variant"
            />
          )}

          <div className="flex flex-col gap-gutter-md text-body-lg text-light-on-surface leading-relaxed">
            {(activePost.sections || []).map((sec) => (
              <div key={sec.heading} className="flex flex-col gap-gutter-xs">
                <h2 className="font-headline text-headline-md text-light-on-surface mt-2">
                  {sec.heading}
                </h2>
                <p className="text-body-lg text-light-on-surface-variant">{sec.body}</p>
              </div>
            ))}
          </div>

          <div className="pt-gutter-lg border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-md">
            <Link
              to="/menu"
              className="inline-flex items-center justify-center gap-gutter-sm h-11 px-gutter-lg rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-on-primary-container transition-colors duration-state-change"
            >
              <span>Explore Our Menu</span>
            </Link>
            <Link
              to="/order-online"
              className="font-label text-label-lg text-light-primary hover:underline"
            >
              Order Online →
            </Link>
          </div>
        </article>
      ) : (
        /* Listing View */
        <div className="flex flex-col gap-gutter-xl">
          <div className="flex flex-col gap-gutter-sm max-w-prose">
            <span className="font-label text-label-sm text-light-secondary">The Crave Journal</span>
            <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface">
              Stories, Brews &amp; Café Culture
            </h1>
            <p className="font-body text-body-lg text-light-on-surface-variant">
              Click any article to read the full story, kitchen notes, and pairing suggestions.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
            {posts.map((post) => (
              <button
                key={post.slug}
                type="button"
                onClick={() => openPost(post)}
                className="text-left group h-full rounded-lg bg-light-surface-container border border-light-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-md hover:bg-light-surface-container-high transition-colors duration-state-change"
              >
                <div className="flex flex-col gap-gutter-sm">
                  {post.featuredImageUrl && (
                    <img
                      src={post.featuredImageUrl}
                      alt={post.title}
                      className="w-full aspect-[16/9] object-cover rounded-md"
                      loading="lazy"
                    />
                  )}
                  <span className="font-label text-label-sm text-light-secondary">{post.tag}</span>
                  <h2 className="font-title text-title-lg text-light-on-surface">{post.title}</h2>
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
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
