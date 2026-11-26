import { useState, useMemo } from 'react';
import { ArrowLeft, ArrowRight, Search } from 'lucide-react';
import { BLOG_POSTS, BlogPost } from '../data/siteData';
import { ResilientImage } from './ResilientImage';

interface BlogPageProps {
  activeSlug?: string;
  onNavigate: (path: string, hash?: string) => void;
}

const CATEGORIES = [
  'All',
  'Product Reviews',
  'Product Education',
  'Energy Basics',
  'Residential',
  'Commercial',
] as const;

export function BlogPage({ activeSlug, onNavigate }: BlogPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [query, setQuery] = useState('');

  const activePost: BlogPost | undefined = activeSlug
    ? BLOG_POSTS.find((p) => p.slug === activeSlug)
    : undefined;

  const filteredPosts = useMemo(() => {
    return BLOG_POSTS.filter((post) => {
      const matchesCat = selectedCategory === 'All' || post.category === selectedCategory;
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [selectedCategory, query]);

  if (activePost) {
    const related = BLOG_POSTS.filter((p) => p.slug !== activePost.slug).slice(0, 3);
    return (
      <article className="bg-[#F7FAF4] dark:bg-[#050806] pt-10 pb-20 sm:pt-14">
        <div className="mx-auto max-w-[820px] px-4 sm:px-6 lg:px-8 space-y-8">
          <button
            type="button"
            onClick={() => onNavigate('/blog')}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#4D6A59] dark:text-[#96AAA0] hover:text-[#14291E] dark:hover:text-[#A8FF29] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to All Articles</span>
          </button>

          <header className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#4F6D5C] dark:text-[#8CA497]">
              <span className="text-[#3E7817] dark:text-[#A8FF29] font-semibold">
                {activePost.category}
              </span>
              <span aria-hidden="true">·</span>
              <span>{activePost.author}</span>
              <span aria-hidden="true">·</span>
              <span>{activePost.date}</span>
              <span aria-hidden="true">·</span>
              <span>{activePost.readTime}</span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#14291E] dark:text-white leading-tight">
              {activePost.title}
            </h1>

            <p className="text-base sm:text-lg text-[#3D5748] dark:text-[#A4B7AC] leading-relaxed">
              {activePost.excerpt}
            </p>
          </header>

          <div className="rounded-xl overflow-hidden border border-[#D4E1CC] dark:border-[#1E3327] aspect-[16/9] bg-[#0B120E]">
            <ResilientImage
              src={activePost.image}
              alt={activePost.title}
              loading="eager"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="space-y-8 pt-2">
            {activePost.sections.map((sec) => (
              <section key={sec.heading} className="space-y-3">
                <h2 className="font-display text-2xl font-bold text-[#14291E] dark:text-white">
                  {sec.heading}
                </h2>
                {sec.paragraphs.map((para, i) => (
                  <p
                    key={i}
                    className="text-base text-[#2E483A] dark:text-[#C8D7CE] leading-[1.75]"
                  >
                    {para}
                  </p>
                ))}
              </section>
            ))}
          </div>

          <div className="rounded-xl border border-[#D4E1CC] dark:border-[#1E3327] bg-white dark:bg-[#0B120E] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="font-display text-lg font-bold text-[#14291E] dark:text-white">
                Ready to improve your power efficiency?
              </h3>
              <p className="text-sm text-[#435E4E] dark:text-[#96AAA0]">
                Explore our residential, commercial, and industrial packages or request a free
                consultation.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/', 'inquire')}
              className="px-5 py-3 rounded-lg bg-[#E85B02] hover:bg-[#CF4F00] text-white font-display font-bold text-xs whitespace-nowrap shrink-0 cursor-pointer"
            >
              Request Consultation
            </button>
          </div>

          {/* Related Reading */}
          <div className="pt-8 border-t border-[#DCE6D5] dark:border-[#182920] space-y-5">
            <h3 className="font-display text-xl font-bold text-[#14291E] dark:text-white">
              More from AVDTECH Insights
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {related.map((post) => (
                <button
                  key={post.slug}
                  type="button"
                  onClick={() => onNavigate(`/blog/${post.slug}`)}
                  className="text-left rounded-lg border border-[#D4E1CC] dark:border-[#1A2D22] bg-white dark:bg-[#0B120E] p-4 hover:border-[#3E7817] dark:hover:border-[#A8FF29] transition-colors space-y-2 cursor-pointer"
                >
                  <p className="text-xs text-[#3E7817] dark:text-[#A8FF29] font-medium">
                    {post.category} · {post.readTime}
                  </p>
                  <p className="font-display text-sm font-bold text-[#14291E] dark:text-white line-clamp-3">
                    {post.title}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </article>
    );
  }

  const featuredPost = filteredPosts.find((p) => p.featured) || filteredPosts[0];
  const gridPosts = filteredPosts.filter((p) => p.slug !== featuredPost?.slug);

  return (
    <div className="bg-[#F7FAF4] dark:bg-[#050806] py-12 sm:py-16">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="space-y-4 max-w-2xl">
          <p className="text-sm font-semibold text-[#3E7817] dark:text-[#A8FF29]">
            AVDTECH Insights
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#14291E] dark:text-white">
            Power Efficiency <span className="text-[#3E7817] dark:text-[#A8FF29]">Blog</span>
          </h1>
          <p className="text-base text-[#3D5748] dark:text-[#9DB0A5] leading-relaxed">
            Practical guides on power efficiency, energy savings, surge protection, and how
            efficiency enhancers work — for homes and businesses.
          </p>
        </div>

        {/* Category Filter Tabs & Search */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#DCE6D5] dark:border-[#182920]">
          <div className="flex flex-wrap items-center gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#14291E] dark:bg-[#A8FF29] text-white dark:text-[#050806]'
                    : 'bg-[#E9F1E4] dark:bg-[#0E1812] text-[#3D5748] dark:text-[#98ACA0] hover:text-[#14291E] dark:hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search
              className="w-4 h-4 text-[#6B8476] absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search articles..."
              aria-label="Search blog articles"
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-[#C9D8C0] dark:border-[#1E3327] bg-white dark:bg-[#0B120E] text-sm text-[#14291E] dark:text-white placeholder:text-[#789182] focus:outline-none focus:border-[#3E7817] dark:focus:border-[#A8FF29]"
            />
          </div>
        </div>

        {filteredPosts.length === 0 ? (
          <div className="py-16 text-center space-y-3">
            <p className="font-display text-lg font-bold text-[#14291E] dark:text-white">
              No articles matched your search.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setQuery('');
              }}
              className="px-4 py-2 rounded-lg border border-[#C9D8C0] dark:border-[#243B2E] text-xs font-semibold text-[#14291E] dark:text-white cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            {/* Featured Spotlight */}
            {featuredPost && (
              <button
                type="button"
                onClick={() => onNavigate(`/blog/${featuredPost.slug}`)}
                className="group w-full text-left rounded-xl overflow-hidden border border-[#D4E1CC] dark:border-[#1E3327] bg-white dark:bg-[#0B120E] hover:border-[#3E7817] dark:hover:border-[#A8FF29] transition-colors grid grid-cols-1 lg:grid-cols-12 cursor-pointer"
              >
                <div className="lg:col-span-6 aspect-[16/10] lg:aspect-auto bg-[#0A110D] overflow-hidden">
                  <ResilientImage
                    src={featuredPost.image}
                    alt={featuredPost.title}
                    loading="eager"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between space-y-5">
                  <div className="space-y-3">
                    <p className="text-xs font-medium text-[#526E5E] dark:text-[#869C90]">
                      <span className="font-semibold text-[#3E7817] dark:text-[#A8FF29]">
                        Featured · {featuredPost.category}
                      </span>{' '}
                      · {featuredPost.date} · {featuredPost.readTime}
                    </p>
                    <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#14291E] dark:text-white group-hover:text-[#3E7817] dark:group-hover:text-[#A8FF29] transition-colors leading-snug">
                      {featuredPost.title}
                    </h2>
                    <p className="text-sm text-[#435E4E] dark:text-[#98ACA0] leading-relaxed">
                      {featuredPost.excerpt}
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3E7817] dark:text-[#A8FF29]">
                    <span>Read Full Article</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </div>
                </div>
              </button>
            )}

            {/* Remaining Articles Grid */}
            {gridPosts.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {gridPosts.map((post) => (
                  <button
                    key={post.slug}
                    type="button"
                    onClick={() => onNavigate(`/blog/${post.slug}`)}
                    className="group text-left rounded-xl overflow-hidden border border-[#D4E1CC] dark:border-[#1A2D22] bg-white dark:bg-[#0B120E] hover:border-[#3E7817] dark:hover:border-[#A8FF29] transition-colors flex flex-col cursor-pointer"
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden bg-[#0A110D]">
                      <ResilientImage
                        src={post.image}
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-2.5">
                        <p className="text-xs font-medium text-[#526E5E] dark:text-[#869C90]">
                          <span className="font-semibold text-[#3E7817] dark:text-[#A8FF29]">
                            {post.category}
                          </span>{' '}
                          · {post.date} · {post.readTime}
                        </p>
                        <h3 className="font-display text-lg font-bold text-[#14291E] dark:text-white group-hover:text-[#3E7817] dark:group-hover:text-[#A8FF29] transition-colors leading-snug">
                          {post.title}
                        </h3>
                        <p className="text-sm text-[#435E4E] dark:text-[#96AAA0] leading-relaxed line-clamp-3">
                          {post.excerpt}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#14291E] dark:text-[#A8FF29]">
                        <span>Read Article</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
