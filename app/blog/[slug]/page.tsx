import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { OfferCta } from "@/components/seo/OfferCta";
import { SeoShell } from "@/components/seo/SeoShell";
import {
  allBlogPosts,
  blogPillarBySlug,
  blogPillarPath,
  blogPostBySlug,
  blogPostPath,
  relatedBlogPosts,
  type BlogFaq,
  type BlogLink,
  type BlogPost,
} from "@/lib/blog";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export function generateStaticParams() {
  return allBlogPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = blogPostBySlug(slug);
  if (!post) return {};
  const seoTitle = post.seoTitle ?? post.title;
  const description = fitMetaDescription(post.description);

  return {
    title: seoTitle,
    description,
    alternates: { canonical: blogPostPath(post) },
    keywords: post.keywords,
    openGraph: {
      siteName: SITE_NAME,
      title: seoTitle,
      description,
      url: blogPostPath(post),
      type: "article",
      images: [{ url: "/og/default.png", width: 1200, height: 630, alt: "Card Blueprints" }],
    },
    twitter: {
      card: "summary_large_image",
      title: seoTitle,
      description,
      images: ["/og/default.png"],
    },
  };
}

function fitMetaDescription(value: string, maxLength = 155): string {
  const clean = value.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLength) return clean;
  const prefix = clean.slice(0, maxLength - 1);
  const wordBoundary = prefix.lastIndexOf(" ");
  return `${prefix.slice(0, wordBoundary > 100 ? wordBoundary : prefix.length).replace(/[,:;.\s]+$/, "")}…`;
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = blogPostBySlug(slug);
  if (!post) notFound();

  const pillar = blogPillarBySlug(post.pillar);
  if (!pillar) notFound();

  const related = relatedBlogPosts(post);
  const jsonLd = [
    ...(post.citations?.status === "verified" && post.citations.birthDate
      ? [
          {
            "@context": "https://schema.org",
            "@type": "Person",
            name: post.title.split(" Birth Card Profile")[0],
            birthDate: post.citations.birthDate,
            sameAs: [post.citations.wikidataUrl, post.citations.wikipediaUrl].filter(Boolean),
          },
        ]
      : []),
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: post.title,
      description: post.description,
      articleSection: pillar.title,
      keywords: post.keywords.join(", "),
      datePublished: post.datePublished,
      dateModified: post.dateModified,
      image: `${SITE_URL}/og/default.png`,
      mainEntityOfPage: { "@type": "WebPage", "@id": `${SITE_URL}${blogPostPath(post)}` },
      author: {
        "@type": "Person",
        name: "Cassidy Rice",
        url: `${SITE_URL}/about`,
        jobTitle: "Founder",
        worksFor: { "@id": `${SITE_URL}/#organization` },
      },
      publisher: {
        "@id": `${SITE_URL}/#organization`,
        logo: { "@type": "ImageObject", url: `${SITE_URL}/og/default.png` },
      },
      speakable: {
        "@type": "SpeakableSpecification",
        cssSelector: ["[data-ai-summary]", "header p"],
      },
      isPartOf: {
        "@type": "Blog",
        name: `${SITE_NAME} Blog`,
        url: `${SITE_URL}/blog`,
      },
    },
    faqJsonLd(post.faqs),
  ];

  return (
    <SeoShell
      crumb={[
        { label: "Home", href: "/" },
        { label: "Blog", href: "/blog" },
        { label: pillar.shortTitle, href: blogPillarPath(pillar) },
        { label: post.title, href: blogPostPath(post) },
      ]}
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div>
        <header className="max-w-3xl pb-8">
          <p className="oracle-eyebrow mb-4">
            {pillar.title} · {post.readTime}
          </p>
          <h1 className="display text-5xl leading-none text-brand-ink sm:text-6xl">
            {post.title}
          </h1>
          <p className="mt-5 max-w-2xl font-serif text-xl leading-relaxed text-brand-ink sm:text-2xl">
            {post.dek}
          </p>
          <p className="mt-4 text-sm leading-relaxed text-brand-ink-soft">
            By{" "}
            <Link href="/about" className="underline underline-offset-4">
              Cassidy Rice
            </Link>
            {" · "}
            Published {post.datePublished}
            {post.dateModified !== post.datePublished ? ` · Updated ${post.dateModified}` : ""}
            {" · "}
            <Link href="/editorial-policy" className="underline underline-offset-4">
              Editorial policy
            </Link>
            {" · "}
            <Link href="/methodology" className="underline underline-offset-4">
              Methodology
            </Link>
          </p>
          <div className="mt-6 border border-brand-line bg-brand-paper-deep p-5" data-ai-summary>
            <p className="oracle-eyebrow mb-2">Direct answer</p>
            <p className="text-base leading-relaxed text-brand-ink">{post.answer}</p>
            <Link
              href="/birth-card-calculator"
              className="mt-4 inline-flex min-h-11 items-center justify-center bg-brand-oxblood px-5 py-2.5 text-sm font-bold text-brand-on-dark transition hover:bg-brand-oxblood-deep"
            >
              Find your birth card, free
            </Link>
          </div>
        </header>

        <nav className="mb-10 border-y border-brand-line py-4">
          <p className="oracle-eyebrow mb-3">On this page</p>
          <ul className="grid gap-2 text-sm sm:grid-cols-2">
            {post.sections.map((section) => (
              <li key={section.heading}>
                <a href={`#${slugify(section.heading)}`} className="text-brand-ink-soft underline underline-offset-4 hover:text-brand-ink">
                  {section.heading}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="space-y-10">
          {post.sections.map((section) => (
            <section key={section.heading} id={slugify(section.heading)} className="scroll-mt-10">
              <h2 className="font-serif text-4xl leading-none text-brand-ink">{section.heading}</h2>
              <div className="mt-4 space-y-4 font-serif text-lg leading-relaxed text-brand-ink">
                {section.body.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
              {section.links && section.links.length > 0 && (
                <div className="mt-5 flex flex-wrap gap-2">
                  {section.links.map((link) => (
                    <ContentLink key={link.href} link={link} />
                  ))}
                </div>
              )}
            </section>
          ))}
        </div>

        {post.citations && (
          <p className="mt-10 text-sm leading-relaxed text-brand-ink-soft" data-slot="sources">
            {post.citations.status === "verified" ? (
              <>
                Sources: Wikidata P569 CC0
                {post.citations.qid ? ` (${post.citations.qid})` : ""}
                {post.citations.wikidataUrl && (
                  <>
                    {" "}
                    <a href={post.citations.wikidataUrl} rel="noopener noreferrer" className="underline underline-offset-4">
                      wikidata.org
                    </a>
                  </>
                )}
                {" + "}
                Wikipedia CC BY-SA 4.0
                {post.citations.wikipediaTitle ? ` (${post.citations.wikipediaTitle})` : ""}
                {post.citations.wikipediaUrl && (
                  <>
                    {" "}
                    <a href={post.citations.wikipediaUrl} rel="noopener noreferrer" className="underline underline-offset-4">
                      wikipedia.org
                    </a>
                  </>
                )}
                . Birth date {post.citations.birthDate} matches both sources. Coordinates, not fortune-telling.
              </>
            ) : (
              <>
                Sources flagged: Wikidata P569 lists more than one day-precision date
                {post.citations.wikidataDates?.length ? ` (${post.citations.wikidataDates.join(" and ")})` : ""}.
                Dropped, not guessed. This page is not a verified public-date citation.
              </>
            )}
          </p>
        )}


        <section className="mt-12 border-t border-brand-line pt-8">
          <h2 className="font-serif text-4xl leading-none text-brand-ink">Frequently asked questions</h2>
          <FaqList faqs={post.faqs} />
        </section>

        <OfferCta className="mt-12" utmCampaign="blog_page" />

        <section className="mt-12 grid gap-4 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="card-surface rounded-2xl p-5">
            <p className="font-serif text-base text-brand-ink">Where to go next. Do not wander.</p>
            <ul className="mt-3 space-y-2 text-sm">
              {post.coreLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-brand-oxblood underline underline-offset-4">
                    {link.label}
                  </Link>
                  {link.note && <span className="text-brand-ink-soft">: {link.note}</span>}
                </li>
              ))}
            </ul>
          </div>

          <div className="border border-brand-line bg-brand-paper-deep p-5">
            <p className="oracle-eyebrow mb-3">Related guides, since you are still here</p>
            <ul className="space-y-3">
              {related.map((item) => (
                <li key={item.slug}>
                  <Link href={blogPostPath(item)} className="font-serif text-xl leading-none text-brand-ink hover:text-brand-oxblood">
                    {item.title}
                  </Link>
                  <p className="mt-1 text-sm leading-relaxed text-brand-ink-soft">{item.description}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </SeoShell>
  );
}

function ContentLink({ link }: { link: BlogLink }) {
  const className =
    "rounded-full border border-brand-line-strong px-4 py-2 text-xs font-bold uppercase text-brand-oxblood transition hover:bg-brand-paper-deep";
  if (link.href.startsWith("https://") || link.href.startsWith("http://")) {
    return (
      <a href={link.href} rel="noopener noreferrer" className={className}>
        {link.label}
      </a>
    );
  }
  return (
    <Link href={link.href} className={className}>
      {link.label}
    </Link>
  );
}

function FaqList({ faqs }: { faqs: BlogFaq[] }) {
  return (
    <div className="mt-5 space-y-4">
      {faqs.map((faq) => (
        <div key={faq.q} className="border-t border-brand-line pt-4">
          <h3 className="font-serif text-2xl text-brand-ink">{faq.q}</h3>
          <p className="mt-2 text-base leading-relaxed text-brand-ink-soft">{faq.a}</p>
        </div>
      ))}
    </div>
  );
}

function faqJsonLd(faqs: BlogFaq[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.a,
      },
    })),
  };
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
