import { BlogPost } from '../data/blog';
import { BUSINESS_CONTACT } from '../data/fleet';

const DEFAULT_TITLE = 'Shubham Travels – Bus Booking, Charter & Car Rentals';
const DEFAULT_DESCRIPTION =
  'Book bus tickets online with live seat availability across 40–50 seat AC and Non-AC coaches, plus Ertiga & Innova Crysta rentals across Maharashtra.';
const DEFAULT_IMAGE_PATH = '/src/assets/images/hero_shubham_luxury_9867_1798360774914.jpg';

function getOrigin(): string {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  return 'https://ais-pre-xtx7t64np4jvqhfpwxethx-620448972705.asia-southeast1.run.app';
}

function setMetaTag(selector: string, attribute: 'name' | 'property', key: string, value: string): void {
  let tag = document.head.querySelector<HTMLMetaElement>(selector);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attribute, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', value);
}

function setCanonical(url: string): void {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

const ARTICLE_SCHEMA_ID = 'dynamic-article-jsonld';

export function applyHomeSeo(): void {
  if (typeof document === 'undefined') return;
  const origin = getOrigin();
  const canonicalUrl = `${origin}/`;
  const imageUrl = `${origin}${DEFAULT_IMAGE_PATH}`;

  document.title = DEFAULT_TITLE;
  setMetaTag('meta[name="description"]', 'name', 'description', DEFAULT_DESCRIPTION);
  setCanonical(canonicalUrl);
  setMetaTag('meta[property="og:type"]', 'property', 'og:type', 'website');
  setMetaTag('meta[property="og:title"]', 'property', 'og:title', DEFAULT_TITLE);
  setMetaTag('meta[property="og:description"]', 'property', 'og:description', DEFAULT_DESCRIPTION);
  setMetaTag('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
  setMetaTag('meta[property="og:image"]', 'property', 'og:image', imageUrl);
  setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', DEFAULT_TITLE);
  setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', DEFAULT_DESCRIPTION);
  setMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', imageUrl);

  const existing = document.getElementById(ARTICLE_SCHEMA_ID);
  if (existing) existing.remove();
}

export function applyArticleSeo(post: BlogPost): void {
  if (typeof document === 'undefined') return;
  const origin = getOrigin();
  const articleUrl = `${origin}/?article=${encodeURIComponent(post.id)}`;
  const imageUrl = post.coverImage.startsWith('http')
    ? post.coverImage
    : `${origin}${post.coverImage}`;

  const pageTitle = post.seoTitle ?? `${post.title} | Shubham Travels`;
  const pageDesc = post.seoDescription ?? post.excerpt.slice(0, 158);

  document.title = pageTitle;
  setMetaTag('meta[name="description"]', 'name', 'description', pageDesc);
  setCanonical(articleUrl);
  setMetaTag('meta[property="og:type"]', 'property', 'og:type', 'article');
  setMetaTag('meta[property="og:title"]', 'property', 'og:title', pageTitle);
  setMetaTag('meta[property="og:description"]', 'property', 'og:description', pageDesc);
  setMetaTag('meta[property="og:url"]', 'property', 'og:url', articleUrl);
  setMetaTag('meta[property="og:image"]', 'property', 'og:image', imageUrl);
  setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', pageTitle);
  setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', pageDesc);
  setMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', imageUrl);

  // Inject Article + BreadcrumbList JSON-LD
  const existing = document.getElementById(ARTICLE_SCHEMA_ID);
  if (existing) existing.remove();

  const script = document.createElement('script');
  script.id = ARTICLE_SCHEMA_ID;
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: post.title,
        description: pageDesc,
        image: [imageUrl],
        datePublished: post.publishedISO,
        dateModified: post.publishedISO,
        inLanguage: 'en-IN',
        author: {
          '@type': 'Person',
          name: post.author,
        },
        publisher: {
          '@type': 'Organization',
          name: BUSINESS_CONTACT.brandName,
          logo: {
            '@type': 'ImageObject',
            url: `${origin}${BUSINESS_CONTACT.logoPath}`,
          },
        },
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': articleUrl,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: `${origin}/`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Travel Blog',
            item: `${origin}/#blog`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: post.title,
            item: articleUrl,
          },
        ],
      },
    ],
  });
  document.head.appendChild(script);
}
