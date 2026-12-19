import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Footer } from "@/components/schnittke/Footer";
import { Header } from "@/components/schnittke/Header";
import { RichText, headingsOf, plainText, readingMinutes } from "@/components/schnittke/RichText";
import { ScrollProgress } from "@/components/schnittke/ScrollProgress";
import { SiteStyles } from "@/components/schnittke/SiteStyles";
import { getPublicCmsData } from "@/lib/cms/store";
import { formatGermanDate, parseCmsDate } from "@/lib/dates";
import "./article.css";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

const loadPosts = async () => (await getPublicCmsData()).posts.filter((post) => post.status === "published");

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = (await loadPosts()).find((p) => p.slug === slug);
  if (!post) return { title: "Beitrag nicht gefunden" };

  const description = plainText(post.excerpt || post.body).slice(0, 160);
  return {
    title: post.title,
    description,
    alternates: { canonical: `/aktuelles/${post.slug}` },
    openGraph: { title: post.title, description, type: "article", ...(post.imageUrl ? { images: [post.imageUrl] } : {}) },
  };
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const posts = await loadPosts();
  const post = posts.find((p) => p.slug === slug);
  if (!post) notFound();

  const body = post.body || post.excerpt;
  const headings = headingsOf(body);
  const others = posts.filter((p) => p.id !== post.id).slice(0, 3);

  return (
    <>
      <SiteStyles />
      <ScrollProgress />
      <Header />

      <header className={post.imageUrl ? "article-hero" : "article-hero article-hero--plain"}>
        {post.imageUrl ? (
          <Image src={post.imageUrl} alt={post.imageAlt || post.title} fill priority sizes="100vw" className="article-hero__image" />
        ) : null}
        <div className="article-hero__shade" />
        <div className="page-width article-hero__content">
          <nav aria-label="Brotkrümelnavigation" className="article-crumbs">
            <Link href="/">Startseite</Link>
            <span aria-hidden>/</span>
            <Link href="/#aktuelles">Aktuelles</Link>
          </nav>
          <h1 className="article-hero__title">{post.title}</h1>
          <p className="article-meta">
            {post.category ? <span className="article-meta__tag">{post.category}</span> : null}
            <time dateTime={parseCmsDate(post.publishedAt) ?? undefined}>{formatGermanDate(post.publishedAt)}</time>
            <span>{readingMinutes(body)} Min. Lesezeit</span>
          </p>
        </div>
      </header>

      <article className="article">
        <div className="page-width article__grid">
          <aside className="article__aside" aria-label="Inhalt dieses Beitrags">
            {headings.length >= 2 ? (
              <nav className="article-toc">
                <p className="article-toc__title">Inhalt</p>
                <ol>
                  {headings.map((heading, i) => (
                    <li key={heading.id}>
                      <a href={`#${heading.id}`}>
                        <span>{String(i + 1).padStart(2, "0")}</span>
                        {heading.title}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            ) : null}
            <Link href="/#aktuelles" className="article-back">
              ← Alle Beiträge
            </Link>
          </aside>

          <div className="article__main">
            {post.excerpt && post.body ? <p className="article__lead">{post.excerpt}</p> : null}
            <RichText text={body} dropCap />

            <footer className="article__end">
              <span className="article__end-mark" aria-hidden />
              <div className="article__end-actions">
                <Link className="btn btn--outline-dark" href="/#aktuelles">
                  ← Alle Beiträge
                </Link>
                <Link className="btn btn--primary" href="/#veranstaltungen">
                  Zu den Veranstaltungen
                </Link>
              </div>
            </footer>
          </div>
        </div>
      </article>

      {others.length ? (
        <section className="article-related">
          <div className="page-width">
            <div className="gold-line" style={{ marginBottom: 20 }} />
            <p className="article-related__kicker">Weiterlesen</p>
            <h2 className="article-related__title">Weitere Beiträge</h2>
            <div className="news-grid">
              {others.map((other) => (
                <article className="news-card" key={other.id}>
                  <Link href={`/aktuelles/${other.slug}`} className="news-card__link">
                    {other.imageUrl ? (
                      <div className="news-card__image">
                        <Image src={other.imageUrl} alt={other.imageAlt || other.title} fill sizes="(max-width: 768px) 100vw, 33vw" />
                      </div>
                    ) : null}
                    <div className="news-card__body">
                      <p>{other.category}</p>
                      <h3>{other.title}</h3>
                      <span>{formatGermanDate(other.publishedAt)}</span>
                      <p>{other.excerpt}</p>
                      <span className="news-card__more">Weiterlesen →</span>
                    </div>
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <Footer />
    </>
  );
}
