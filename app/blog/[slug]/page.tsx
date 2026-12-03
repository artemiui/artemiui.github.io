import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { MDXRemote } from "next-mdx-remote/rsc";
import { getPostBySlug, getPostSlugs } from "@/lib/mdx";
import { siteConfig } from "@/lib/siteConfig";
import TableOfContents from "@/components/TableOfContents";
import AudioPlayer from "@/components/AudioPlayer";
import InteractiveDiagram from "@/components/InteractiveDiagram";
import InteractivePost from "@/components/InteractivePost";
import AuthorBio from "@/components/AuthorBio";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";

import rehypeKatex from "rehype-katex";
import rehypeSanitize from "rehype-sanitize";
import { defaultSchema } from "hast-util-sanitize";

type Props = {
  params: Promise<{ slug: string }>;
};

const baseTagNames = defaultSchema?.tagNames ?? [];
const baseAttributes = defaultSchema?.attributes ?? {} as Record<string, any>;

const katexSanitizeOptions = {
  ...(defaultSchema ?? {}),
  tagNames: [
    ...baseTagNames,
    'span', 'div',
    'math', 'semantics', 'mrow', 'mi', 'mn', 'mo', 'mfrac', 'msup', 'msub', 'mtext', 'annotation', 'mspace', 'msqrt', 'mtable', 'mtr', 'mtd', 'munder', 'mover', 'munderover', 'mlabeledtr', 'maligngroup', 'malignmark', 'mpadded', 'mphantom', 'mroot', 'mstyle', 'menclose', 'mmultiscripts', 'mprescripts', 'none'
  ],
  attributes: {
    ...baseAttributes,
    span: ['className', 'aria-hidden', 'style'],
    div: ['className', 'style'],
    math: ['className', 'xmlns', 'display'],
    semantics: ['className'],
    mrow: ['className'],
    mi: ['className', 'mathvariant'],
    mn: ['className'],
    mo: ['className', 'fence', 'stretchy', 'symmetric', 'largeop', 'movablelimits', 'accent', 'lspace', 'rspace', 'minsize', 'maxsize'],
    mfrac: ['className', 'linethickness'],
    msup: ['className'],
    msub: ['className'],
    mtext: ['className'],
    annotation: ['className', 'encoding'],
    mspace: ['className', 'width', 'height', 'depth'],
    msqrt: ['className'],
    mtable: ['className', 'columnalign', 'rowspacing', 'columnspacing'],
    mtr: ['className'],
    mtd: ['className', 'columnalign'],
    munder: ['className', 'accentunder'],
    mover: ['className', 'accent'],
    munderover: ['className'],
    mpadded: ['className', 'width', 'height', 'depth', 'lspace', 'voffset'],
    mphantom: ['className'],
    mroot: ['className'],
    mstyle: ['className', 'displaystyle', 'scriptlevel'],
    '*': [...(baseAttributes['*'] ?? []), 'className', 'aria-hidden', 'style']
  }
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    return {};
  }

  const postTitle = post.frontmatter.title;
  const postDescription =
    post.frontmatter.description ||
    `${postTitle} - Article by ${siteConfig.author}`;
  const articleImage = new URL(`/share/articles/${encodeURIComponent(slug)}.jpg`, siteConfig.url).href;
  const canonicalUrl = `${siteConfig.url}/blog/${slug}`;

  return {
    title: postTitle,
    description: postDescription,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: "article",
      url: canonicalUrl,
      title: postTitle,
      description: postDescription,
      siteName: siteConfig.siteName,
      publishedTime: post.frontmatter.date,
      authors: [siteConfig.author],
      tags: post.frontmatter.tags,
      images: [
        {
          url: articleImage,
          secureUrl: articleImage,
          width: 1200,
          height: 630,
          type: "image/jpeg",
          alt: postTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: postTitle,
      description: postDescription,
      images: [
        {
          url: articleImage,
          alt: postTitle,
        },
      ],
    },
  };
}

export async function generateStaticParams() {
  const slugs = getPostSlugs();
  return slugs.map((slug) => ({
    slug,
  }));
}

export default async function BlogPost({ params }: Props) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const backLink = (
    <Link
      href="/"
      className="inline-flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400 hover:text-foreground mb-6 transition-colors group"
    >
      <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
      <span>Back</span>
    </Link>
  );

  // An interactive post IS the rendition: the standalone document under
  // /public carries the title block, the prose, the figures and the
  // references, so the route adds no header, no table of contents and no
  // prose wrapper of its own.
  if (post.frontmatter.layout === "interactive" && post.frontmatter.interactive) {
    return (
      <article id="article-root" className="relative w-full">
        {backLink}
        <InteractivePost
          src={post.frontmatter.interactive}
          title={post.frontmatter.title}
        />
        {/* The rendition sits in an iframe narrower than 760px, so its own
            gutter is 18px and its page already ends on 80px of padding.
            Match the gutter and pull the note up into that padding; relative keeps
            its rule painted above the iframe. */}
        <AuthorBio className="relative -mt-8 mx-[18px]" />
      </article>
    );
  }

  return (
    <article id="article-root" className="relative w-full">
      {/* Back to Home/Blog */}
      {backLink}

      {/* Anthropic-Style Table of Contents (Desktop Sticky/Locking Sidebar + Mobile Pill Drawer) */}
      <TableOfContents content={post.content} />

      {/* Article Header (outside .prose so heading indexing matches markdown 1:1) */}
      <header id="article-header" className="mb-8">
        <h1
          id="article-title"
          className="text-2xl sm:text-3xl font-semibold mb-2 leading-tight break-words text-zinc-900 dark:text-zinc-100"
        >
          {post.frontmatter.title}
        </h1>
        <div className="flex items-center gap-4 text-sm text-zinc-500 dark:text-zinc-500 flex-wrap">
          <time dateTime={post.frontmatter.date}>
            {new Date(post.frontmatter.date).toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </time>
          <span>•</span>
          <span>{post.frontmatter.category}</span>
          {post.frontmatter.tags && post.frontmatter.tags.length > 0 && (
            <>
              <span>•</span>
              <div className="flex items-center gap-1.5 flex-wrap">
                {post.frontmatter.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 rounded-full text-xs font-sans bg-zinc-100 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-400 border border-zinc-200/80 dark:border-zinc-700/60"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </>
          )}
        </div>
      </header>

      {/* Full-width Blog Post Content: Fills the entire div */}
      <div className="w-full prose prose-slate dark:prose-invert max-w-none">
        <MDXRemote
          source={post.content}
          components={{
            AudioPlayer,
            InteractiveDiagram,
            table: ({ children, ...props }) => (
              <div className="w-full my-6 overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xs">
                <table className="w-full text-left text-sm border-collapse" {...props}>
                  {children}
                </table>
              </div>
            ),
            thead: ({ children, ...props }) => (
              <thead className="bg-zinc-100/75 dark:bg-zinc-900/80 border-b border-zinc-200 dark:border-zinc-800 text-xs font-mono uppercase tracking-wider text-zinc-700 dark:text-zinc-300" {...props}>
                {children}
              </thead>
            ),
            th: ({ children, ...props }) => (
              <th className="px-4 py-3 font-semibold text-zinc-900 dark:text-zinc-100 whitespace-nowrap" {...props}>
                {children}
              </th>
            ),
            td: ({ children, ...props }) => (
              <td className="px-4 py-2.5 sm:py-3 text-zinc-700 dark:text-zinc-300 align-top leading-relaxed border-t border-zinc-100 dark:border-zinc-800/60" {...props}>
                {children}
              </td>
            ),
            tr: ({ children, ...props }) => (
              <tr className="hover:bg-zinc-50/70 dark:hover:bg-zinc-800/40 transition-colors" {...props}>
                {children}
              </tr>
            ),
          }}
          options={{
            mdxOptions: {
              remarkPlugins: [remarkGfm, remarkMath],
              rehypePlugins: [rehypeKatex],
            },
          }}
        />
      </div>

      <AuthorBio className="mt-14" />
    </article>
  );
}

