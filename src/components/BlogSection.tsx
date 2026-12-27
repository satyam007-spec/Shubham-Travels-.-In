import React, { useEffect, useState } from 'react';
import { ArrowRight, ChevronRight, X } from 'lucide-react';
import { BLOG_POSTS, BlogPost } from '../data/blog';
import { applyArticleSeo, applyHomeSeo } from '../utils/seo';
import { SmartImage } from './SmartImage';

interface BlogSectionProps {
  onBookRelatedBus: (busId: string) => void;
}

const BLOG_CATEGORIES: Array<BlogPost['category'] | 'All'> = [
  'All',
  'Routes',
  'Corporate',
  'Weddings & Groups',
];

export const BlogSection: React.FC<BlogSectionProps> = ({ onBookRelatedBus }) => {
  const [category, setCategory] = useState<BlogPost['category'] | 'All'>('All');
  const [activePost, setActivePost] = useState<BlogPost | null>(null);

  const visiblePosts =
    category === 'All'
      ? BLOG_POSTS
      : BLOG_POSTS.filter((post) => post.category === category);

  // Open deep-linked article if ?article=<slug> is present in URL
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const slug = params.get('article');
    if (slug) {
      const match = BLOG_POSTS.find((p) => p.id === slug);
      if (match) {
        setActivePost(match);
      }
    }
  }, []);

  // Dynamically update meta tags, canonical URL, and JSON-LD Article schema
  useEffect(() => {
    if (activePost) {
      applyArticleSeo(activePost);
      if (typeof window !== 'undefined') {
        const nextUrl = `${window.location.pathname}?article=${encodeURIComponent(activePost.id)}`;
        window.history.replaceState(null, '', nextUrl);
      }
    } else {
      applyHomeSeo();
      if (typeof window !== 'undefined' && window.location.search.includes('article=')) {
        window.history.replaceState(null, '', window.location.pathname);
      }
    }
  }, [activePost]);

  useEffect(() => {
    if (!activePost) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActivePost(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activePost]);

  const openArticle = (post: BlogPost, e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    setActivePost(post);
  };

  const relatedPosts = activePost
    ? BLOG_POSTS.filter((p) => activePost.relatedPostIds.includes(p.id))
    : [];

  return (
    <section id="blog" className="py-16 lg:py-24 bg-white border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1F3A]">
              Maharashtra travel guides &amp; updates
            </h2>
            <p className="mt-2 text-base text-slate-600 max-w-xl">
              Practical tips on expressway bus routes, corporate staff shuttles, wedding bus
              planning, and group safety from our operations desk.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
            {BLOG_CATEGORIES.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setCategory(tab)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  category === tab
                    ? 'bg-[#0B1F3A] text-white'
                    : 'text-slate-600 hover:text-[#0B1F3A]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {visiblePosts.map((post) => (
            <article
              key={post.id}
              className="group flex flex-col sm:flex-row bg-[#F6F8FB] border border-slate-200 hover:border-[#0B1F3A]/40 rounded-2xl overflow-hidden transition-colors"
            >
              <a
                href={`?article=${encodeURIComponent(post.id)}`}
                onClick={(e) => openArticle(post, e)}
                className="sm:w-5/12 relative aspect-[16/10] sm:aspect-auto min-h-[200px] overflow-hidden bg-[#0B1F3A] shrink-0 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#F59E0B]"
                aria-label={post.title}
              >
                <SmartImage
                  src={post.coverImage}
                  alt={post.coverAlt}
                  width={800}
                  height={500}
                  className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                  fallbackTitle={post.title}
                />
              </a>

              <div className="sm:w-7/12 p-5 sm:p-6 flex flex-col">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                  <span className="font-semibold text-[#D97706]">{post.category}</span>
                  <span aria-hidden="true">·</span>
                  <time dateTime={post.publishedISO}>{post.publishedDate}</time>
                  <span aria-hidden="true">·</span>
                  <span>{post.readTime}</span>
                </div>

                <h3 className="mt-2 font-display text-lg font-bold text-[#0B1F3A] leading-snug">
                  <a
                    href={`?article=${encodeURIComponent(post.id)}`}
                    onClick={(e) => openArticle(post, e)}
                    className="text-left hover:text-[#D97706] transition-colors"
                  >
                    {post.title}
                  </a>
                </h3>

                <p className="mt-2 text-sm text-slate-600 leading-relaxed line-clamp-3">
                  {post.excerpt}
                </p>

                <div className="mt-auto pt-4 flex items-center justify-between gap-3 border-t border-slate-200/80">
                  <span className="text-xs font-medium text-slate-500">By {post.author}</span>
                  <a
                    href={`?article=${encodeURIComponent(post.id)}`}
                    onClick={(e) => openArticle(post, e)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B1F3A] hover:text-[#D97706] transition-colors whitespace-nowrap shrink-0"
                  >
                    {post.anchorLabel}
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Article Reader Modal with Breadcrumbs, Schema & Related Guides */}
      {activePost && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#071529]/75 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="blog-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActivePost(null);
          }}
        >
          <article className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl border border-slate-200">
            <div className="relative h-56 sm:h-72 bg-[#0B1F3A] shrink-0 overflow-hidden">
              <SmartImage
                src={activePost.coverImage}
                alt={activePost.coverAlt}
                width={1200}
                height={675}
                priority
                className="w-full h-full object-cover object-center"
                fallbackTitle={activePost.title}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#071529]/90 via-[#071529]/30 to-transparent" />
              <button
                type="button"
                onClick={() => setActivePost(null)}
                aria-label="Close travel guide article"
                className="absolute top-4 right-4 w-10 h-10 rounded-lg bg-[#071529]/70 hover:bg-[#071529] text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7 text-white">
                <p className="text-xs font-medium text-[#FBBF24]">
                  {activePost.category} · <time dateTime={activePost.publishedISO}>{activePost.publishedDate}</time> · {activePost.readTime}
                </p>
                <h2
                  id="blog-modal-title"
                  className="mt-1.5 font-display text-2xl sm:text-3xl font-bold leading-tight"
                >
                  {activePost.title}
                </h2>
              </div>
            </div>

            <div className="overflow-y-auto p-6 sm:p-8 space-y-5">
              {/* Breadcrumb Navigation */}
              <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-xs text-slate-500">
                <a
                  href="#top"
                  onClick={() => setActivePost(null)}
                  className="hover:text-[#0B1F3A] underline-offset-2 hover:underline"
                >
                  Home
                </a>
                <ChevronRight className="w-3 h-3" aria-hidden="true" />
                <a
                  href="#blog"
                  onClick={() => setActivePost(null)}
                  className="hover:text-[#0B1F3A] underline-offset-2 hover:underline"
                >
                  Travel Blog
                </a>
                <ChevronRight className="w-3 h-3" aria-hidden="true" />
                <span className="text-[#0B1F3A] font-medium truncate max-w-[260px]">
                  {activePost.category}
                </span>
              </nav>

              <p className="text-xs font-medium text-slate-500">
                Written by <span className="font-semibold text-[#0B1F3A]">{activePost.author}</span>
              </p>

              {activePost.paragraphs.map((para, idx) => (
                <p key={idx} className="text-base text-slate-700 leading-relaxed">
                  {para}
                </p>
              ))}

              <div className="bg-[#F6F8FB] border border-slate-200 rounded-xl p-5">
                <h3 className="font-display text-sm font-bold text-[#0B1F3A] mb-3">
                  Key takeaways
                </h3>
                <ul className="space-y-2 text-sm text-slate-700">
                  {activePost.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#D97706] mt-2 shrink-0" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Helpful Internal Links */}
              <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-[#0B1F3A]">
                <a
                  href="#routes"
                  onClick={() => setActivePost(null)}
                  className="hover:text-[#D97706] underline underline-offset-4"
                >
                  View live bus departures
                </a>
                <a
                  href="#cars"
                  onClick={() => setActivePost(null)}
                  className="hover:text-[#D97706] underline underline-offset-4"
                >
                  Explore Ertiga &amp; Innova Crysta rentals
                </a>
                <a
                  href="#contact"
                  onClick={() => setActivePost(null)}
                  className="hover:text-[#D97706] underline underline-offset-4"
                >
                  Contact Shubham Travels dispatch
                </a>
              </div>

              {/* Related Blog Articles */}
              {relatedPosts.length > 0 && (
                <div className="pt-5 border-t border-slate-200">
                  <h3 className="font-display text-sm font-bold text-[#0B1F3A] mb-3">
                    Related travel guides
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {relatedPosts.map((rel) => (
                      <a
                        key={rel.id}
                        href={`?article=${encodeURIComponent(rel.id)}`}
                        onClick={(e) => openArticle(rel, e)}
                        className="p-3.5 rounded-xl bg-[#F6F8FB] border border-slate-200 hover:border-[#0B1F3A] transition-colors flex flex-col gap-1"
                      >
                        <span className="text-[11px] font-semibold text-[#D97706]">
                          {rel.category}
                        </span>
                        <span className="text-sm font-semibold text-[#0B1F3A] leading-snug">
                          {rel.title}
                        </span>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => setActivePost(null)}
                  className="text-sm font-medium text-slate-600 hover:text-[#0B1F3A] underline underline-offset-4 cursor-pointer"
                >
                  Back to travel blog
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const target = activePost.relatedBusId;
                    setActivePost(null);
                    onBookRelatedBus(target);
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#0B1F3A] bg-[#F59E0B] hover:bg-[#FBBF24] rounded-lg transition-colors cursor-pointer"
                >
                  Book Recommended Coach
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </article>
        </div>
      )}
    </section>
  );
};
