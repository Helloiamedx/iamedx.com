import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { getInsightAnim } from "@/components/insights/anim";
import { ProtectedVideo } from "@/components/ProtectedVideo";
import {
  INSIGHT_COVER_H,
  INSIGHT_COVER_W,
  getInsightBySlug,
  getInsightTagLabels,
  isInsightVideoCover,
} from "@/lib/insights";

type InsightBodyProps = {
  content: string;
};

/** Wrap pull emphasis with curly quotes and a space inside each side. */
function withPullQuotes(text: string): string {
  let inner = text.trim();
  inner = inner
    .replace(/^[“"']\s*/, "")
    .replace(/\s*[”"']\s*$/, "")
    .trim();
  return `“ ${inner} ”`;
}

/** Strip a full-string bold / bold-italic wrapper (`**…**` or `***…***`). */
function unwrapEmphasis(text: string): { plain: string; emphasized: boolean } {
  const trimmed = text.trim();
  if (/^\*\*\*[\s\S]+\*\*\*$/.test(trimmed) && trimmed.length >= 6) {
    return { plain: trimmed.slice(3, -3).trim(), emphasized: true };
  }
  if (/^\*\*[\s\S]+\*\*$/.test(trimmed) && trimmed.length >= 4) {
    return { plain: trimmed.slice(2, -2).trim(), emphasized: true };
  }
  return { plain: trimmed, emphasized: false };
}

/** Render **bold** spans; leave all other characters untouched. */
function renderInline(text: string): ReactNode[] {
  const parts = text.split(/(\*\*\*[^*]+\*\*\*|\*\*[^*]+\*\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith("***") && part.endsWith("***") && part.length >= 6) {
      return (
        <strong key={index} className="insight-detail__pull">
          {withPullQuotes(part.slice(3, -3))}
        </strong>
      );
    }
    if (part.startsWith("**") && part.endsWith("**") && part.length >= 4) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }
    return <span key={index}>{part}</span>;
  });
}

function isBulletLine(line: string) {
  return /^\s*[-*]\s+/.test(line);
}

/**
 * Standalone inline clip: `!video[Label](https://…/clip.mp4)`.
 * Muted autoplay loop, no controls — the label is only its accessible name.
 */
const VIDEO_BLOCK = /^!video\[([^\]]*)\]\((\S+)\)$/;

/**
 * Standalone inline figure. Both spellings work:
 * `!image[Alt](https://…/photo.jpg)` and plain Markdown `![Alt](…)`.
 * Alt text is required to stay useful — it is the only description a
 * screen reader gets, since the body has no caption block.
 */
const IMAGE_BLOCK = /^(?:!image\[([^\]]*)\]|!\[([^\]]*)\])\((\S+)\)$/;

function isSafeSrc(src: string) {
  return /^(https?:\/\/|\/)/.test(src);
}

/**
 * Animated figure: `!anim[01]`. The component registry lives in
 * `components/insights/anim` so the article only carries the id.
 */
const ANIM_BLOCK = /^!anim\[([a-z0-9-]+)\]$/i;

/**
 * Related-article card: `!article[/thoughts/some-slug]` (a full URL works too).
 * Resolves the article from `content/insights` at render time, so cover, title,
 * excerpt and type label always track the article itself — nothing is copied
 * into the body, and a renamed article never leaves a stale card behind.
 */
const ARTICLE_BLOCK = /^!article\[([^\]]+)\]$/;

function articleSlugFromRef(ref: string) {
  const path = ref
    .trim()
    .replace(/^https?:\/\/[^/]+/i, "")
    .split(/[?#]/)[0]
    .replace(/\/+$/, "");
  const slug = path.split("/").filter(Boolean).pop() ?? "";
  return /^[a-z0-9-]+$/i.test(slug) ? slug : null;
}

function ArticleRef({ slug }: { slug: string }) {
  const insight = getInsightBySlug(slug);
  if (!insight) return null;

  const typeLabel = getInsightTagLabels(insight.tags).at(0) ?? null;

  return (
    <Link className="insight-detail__ref" href={`/thoughts/${insight.slug}`}>
      <span className="insight-detail__ref-cover">
        {isInsightVideoCover(insight.coverImage) ? (
          <ProtectedVideo
            className="insight-detail__ref-media"
            src={insight.coverImage}
            preload="metadata"
            aria-label={insight.title}
          />
        ) : (
          <Image
            className="insight-detail__ref-media"
            src={insight.coverImage}
            alt=""
            width={INSIGHT_COVER_W}
            height={INSIGHT_COVER_H}
            sizes="(max-width: 700px) 85vw, 40vw"
          />
        )}
      </span>
      <span className="insight-detail__ref-body">
        {typeLabel ? (
          <span className="insight-detail__ref-type">{typeLabel}</span>
        ) : null}
        <span className="insight-detail__ref-title">{insight.title}</span>
        {insight.excerpt ? (
          <span className="insight-detail__ref-desc">{insight.excerpt}</span>
        ) : null}
        <span className="insight-detail__ref-cta">
          Read the article
          <span className="insight-detail__ref-arrow" aria-hidden="true">
            ↗
          </span>
        </span>
      </span>
    </Link>
  );
}

/**
 * Insight article body from Markdown hierarchy:
 * `##` / `###` headings, `>` quotations, `-` / `*` lists,
 * `**bold**` / `***bold-italic***` emphasis, `!video[Label](url)` clips,
 * `!image[Alt](url)` / `![Alt](url)` figures, `!article[/thoughts/slug]`
 * reference cards, and `!anim[01]` animated figures.
 */
export function InsightBody({ content }: InsightBodyProps) {
  const blocks = content
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

  return (
    <article className="insight-detail__body">
      {blocks.map((block, index) => {
        const video = block.match(VIDEO_BLOCK);
        if (video && isSafeSrc(video[2])) {
          const [, label, src] = video;
          return (
            <figure key={index} className="insight-detail__video">
              <ProtectedVideo
                className="insight-detail__video-el"
                src={src}
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                aria-label={label.trim() || "Video"}
              />
            </figure>
          );
        }

        const image = block.match(IMAGE_BLOCK);
        if (image && isSafeSrc(image[3])) {
          const [, imageAlt, mdAlt, src] = image;
          return (
            <figure key={index} className="insight-detail__figure">
              {/* eslint-disable-next-line @next/next/no-img-element -- intrinsic
               * dimensions are unknown at build time; CSS keeps the real ratio */}
              <img
                className="insight-detail__figure-img"
                src={src}
                alt={(imageAlt ?? mdAlt ?? "").trim()}
                loading="lazy"
                decoding="async"
              />
            </figure>
          );
        }

        const article = block.match(ARTICLE_BLOCK);
        if (article) {
          const slug = articleSlugFromRef(article[1]);
          if (slug) return <ArticleRef key={index} slug={slug} />;
        }

        const anim = block.match(ANIM_BLOCK);
        if (anim) {
          const Anim = getInsightAnim(anim[1]);
          if (Anim) return <Anim key={index} />;
        }

        if (block.startsWith("### ")) {
          return (
            <h3 key={index} className="insight-detail__subheading">
              {renderInline(block.slice(4).trimEnd())}
            </h3>
          );
        }

        if (block.startsWith("## ")) {
          return (
            <h2 key={index} className="insight-detail__heading">
              {renderInline(block.slice(3).trimEnd())}
            </h2>
          );
        }

        const lines = block.split("\n");
        if (lines.every((line) => line.trimStart().startsWith(">"))) {
          const quote = lines
            .map((line) => line.replace(/^\s*>\s?/, ""))
            .join("\n");
          const { plain, emphasized } = unwrapEmphasis(quote);
          if (emphasized) {
            return (
              <blockquote
                key={index}
                className="insight-detail__quote insight-detail__quote--pull"
              >
                <p>{withPullQuotes(plain)}</p>
              </blockquote>
            );
          }
          return (
            <blockquote key={index} className="insight-detail__quote">
              <p>{renderInline(quote)}</p>
            </blockquote>
          );
        }

        if (lines.every(isBulletLine)) {
          return (
            <ul key={index} className="insight-detail__list">
              {lines.map((line, itemIndex) => (
                <li key={itemIndex}>
                  {renderInline(line.replace(/^\s*[-*]\s+/, "").trim())}
                </li>
              ))}
            </ul>
          );
        }

        return (
          <p key={index}>{renderInline(block.replace(/\n/g, " "))}</p>
        );
      })}
    </article>
  );
}
