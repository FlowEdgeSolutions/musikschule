import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Footer } from "@/components/schnittke/Footer";
import { Header } from "@/components/schnittke/Header";
import { PageHero, sectionStyle } from "@/components/schnittke/page-parts";
import { RichText, plainText } from "@/components/schnittke/RichText";
import { SiteStyles } from "@/components/schnittke/SiteStyles";
import { tokens } from "@/components/schnittke/theme";
import { getPublicCmsData } from "@/lib/cms/store";
import { formatGermanDate } from "@/lib/dates";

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

  const others = posts.filter((p) => p.id !== post.id).slice(0, 3);

  return (
    <>
      <SiteStyles />
      <Header />

      <PageHero
        kicker={[post.category, formatGermanDate(post.publishedAt)].filter(Boolean).join(" · ")}
        title={post.title}
        lead={post.excerpt || undefined}
      />

      <article style={sectionStyle(tokens.color.warmWhite)}>
        <div className="page-width" style={{ maxWidth: 760 }}>
          {post.imageUrl ? (
            <figure className="content-figure" style={{ marginBottom: 48 }}>
              <Image src={post.imageUrl} alt={post.imageAlt || post.title} width={1200} height={750} sizes="(max-width: 800px) 100vw, 760px" style={{ aspectRatio: "16 / 10", objectFit: "cover" }} />
            </figure>
          ) : null}
          <RichText text={post.body || post.excerpt} />
          <Link className="btn btn--outline-dark" href="/#aktuelles" style={{ marginTop: 56 }}>
            ← Alle Beiträge
          </Link>
        </div>
      </article>

      {others.length ? (
        <section style={sectionStyle(tokens.color.parchment)}>
          <div className="page-width">
            <h2 className="panel-title" style={{ fontSize: 28, marginBottom: 28 }}>
              Weitere Beiträge
            </h2>
            <div className="news-grid">
              {others.map((other) => (
                <article className="news-card" key={other.id}>
                  <Link href={`/aktuelles/${other.slug}`} className="news-card__link">
                    <div className="news-card__body">
                      <p>{other.category}</p>
                      <h3>{other.title}</h3>
                      <span>{formatGermanDate(other.publishedAt)}</span>
                      <p>{other.excerpt}</p>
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
