import React from "react";
import type { MDXComponents } from "mdx/types";
import { SideNote } from "./SideNote";
import { MathBlock } from "./MathBlock";
import { CodeBlock } from "./CodeBlock";
import { HeadingAnchor } from "./HeadingAnchor";
import { isSafeHref } from "@/lib/links";
import { isSafeSrcSet, isSafeMediaUrl } from "@/lib/media-srcset";
import { SmartLink } from "@/components/ui/SmartLink";

/**
 * Container classes for rendered MDX article bodies. Element typography comes
 * from @tailwindcss/typography (`prose`); the prose-* modifiers below pin the
 * Distill look (warm terracotta blockquote, bordered h2, display font headings)
 * using Material 3 dual-theme semantic tokens.
 * `max-w-none` disables prose's 65ch measure — the distill-grid centre column
 * already constrains width to 800px.
 */
export const articleProse = [
  // Base typography layout
  "prose",
  "prose-lg",
  "max-w-none",
  "min-w-0",

  // Headings (natural 400 weight for DM Serif Display to prevent faux-bold)
  "prose-headings:font-display",
  "prose-headings:font-normal",
  "prose-headings:tracking-[-0.015em]",
  "prose-headings:text-ink",

  // H2 headings
  "prose-h2:mt-14",
  "prose-h2:mb-6",
  "prose-h2:pb-2.5",
  "prose-h2:border-b",
  "prose-h2:border-outline-subtle",
  "prose-h2:text-[1.75rem]",

  // H3 headings
  "prose-h3:mt-9",
  "prose-h3:mb-4",
  "prose-h3:text-[1.35rem]",

  // Blockquotes
  "prose-blockquote:border-accent-border",
  "prose-blockquote:bg-accent-container/50",
  "prose-blockquote:rounded-r-xl",
  "prose-blockquote:py-2.5",
  "prose-blockquote:pl-6",
  "prose-blockquote:pr-4",
  "prose-blockquote:text-ink-secondary",

  // Images & HR
  "prose-img:rounded-xl",
  "prose-img:my-8",
  "prose-img:border",
  "prose-img:border-outline-subtle",
  "prose-hr:border-outline-subtle",
].join(" ");

export const mdxComponents: MDXComponents = {
  // 基础组件
  SideNote,
  MathBlock,

  h2: ({ id, className, children, ...props }) => (
    <h2 id={id} className={`group/heading scroll-mt-28 ${className ?? ""}`} {...props}>
      <span>{children}</span>
      {id && <HeadingAnchor id={id} />}
    </h2>
  ),
  h3: ({ id, className, children, ...props }) => (
    <h3 id={id} className={`group/heading scroll-mt-28 ${className ?? ""}`} {...props}>
      <span>{children}</span>
      {id && <HeadingAnchor id={id} />}
    </h3>
  ),

  a: ({ className, href, children, ...props }) => {
    if (!isSafeHref(href)) {
      return <span className={className}>{children}</span>;
    }

    return (
      <SmartLink
        href={href}
        className={`text-accent font-medium underline underline-offset-3 decoration-accent-border hover:decoration-accent transition-colors ${className ?? ""}`}
        {...props}
      >
        {children}
      </SmartLink>
    );
  },
  // 媒体目标走同一 allowlist：无 img/video/source 覆盖时，表达式 src/poster
  // 会同时绕过 content:check 与 isSafeHref，因此这里逐属性设门。
  // srcSet 同样是可指定加载目标的 URL 列表，只校验首项等于给浏览器留下选择
  // 未校验候选的机会；所以每个候选都必须过校验，任一失败即整条属性不渲染。
  img: ({ src, srcSet, srcset, alt, ...props }) => {
    const declaredSrcSets = [srcSet, srcset].filter((value) => value !== undefined);
    if (
      typeof src !== "string" ||
      !isSafeMediaUrl(src) ||
      declaredSrcSets.some((value) => !isSafeSrcSet(value))
    ) {
      return null;
    }
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} srcSet={srcSet ?? srcset} alt={alt ?? ""} {...props} />
    );
  },
  video: ({ src, poster, children, ...props }) => {
    if (
      (src !== undefined && (typeof src !== "string" || !isSafeMediaUrl(src))) ||
      (poster !== undefined &&
        (typeof poster !== "string" || !isSafeMediaUrl(poster)))
    ) {
      return null;
    }
    return (
      <video src={src} poster={poster} {...props}>
        {children}
      </video>
    );
  },
  source: ({ src, srcSet, srcset, ...props }) => {
    const declaredSrcSets = [srcSet, srcset].filter((value) => value !== undefined);
    const srcIsSafe = typeof src === "string" && isSafeMediaUrl(src);
    const srcSetIsSafe =
      declaredSrcSets.length > 0 &&
      declaredSrcSets.every((value) => isSafeSrcSet(value));
    if (
      (src !== undefined && !srcIsSafe) ||
      declaredSrcSets.some((value) => !isSafeSrcSet(value)) ||
      (!srcIsSafe && !srcSetIsSafe)
    ) {
      return null;
    }
    return (
      <source
        src={srcIsSafe ? src : undefined}
        srcSet={srcSetIsSafe ? srcSet ?? srcset : undefined}
        {...props}
      />
    );
  },
  iframe: ({ src, srcdoc, srcDoc, children, ...props }) => {
    if (srcdoc !== undefined || srcDoc !== undefined) {
      return null;
    }
    if (typeof src !== "string" || !isSafeMediaUrl(src)) {
      return null;
    }
    return (
      <iframe src={src} {...props}>
        {children}
      </iframe>
    );
  },
  object: ({ data, children, ...props }) => {
    if (typeof data !== "string" || !isSafeMediaUrl(data)) {
      return null;
    }
    return (
      <object data={data} {...props}>
        {children}
      </object>
    );
  },
  embed: ({ src, ...props }) => {
    if (typeof src !== "string" || !isSafeMediaUrl(src)) {
      return null;
    }
    return <embed src={src} {...props} />;
  },
  audio: ({ src, children, ...props }) => {
    const hasSafeChildSource = React.Children.toArray(children).some(
      (child) =>
        React.isValidElement<{ src?: unknown; srcSet?: unknown; srcset?: unknown }>(child) &&
        child.type === mdxComponents.source &&
        typeof child.props.src === "string" &&
        isSafeMediaUrl(child.props.src) &&
        [child.props.srcSet, child.props.srcset].every(
          (value) => value === undefined || isSafeSrcSet(value)
        )
    );
    if (
      (src !== undefined && (typeof src !== "string" || !isSafeMediaUrl(src))) ||
      (src === undefined && !hasSafeChildSource)
    ) {
      return null;
    }
    return (
      <audio src={src} {...props}>
        {children}
      </audio>
    );
  },
  get MdxImage() { return mdxComponents.img; },
  get MdxVideo() { return mdxComponents.video; },
  get MdxSource() { return mdxComponents.source; },
  get MdxIframe() { return mdxComponents.iframe; },
  get MdxObject() { return mdxComponents.object; },
  get MdxEmbed() { return mdxComponents.embed; },
  get MdxAudio() { return mdxComponents.audio; },
  code: ({ className, ...props }) => {
    const isBlock = /language-/.test(className ?? "") || "data-language" in props;
    return isBlock ? (
      <code className={`block w-max min-w-full bg-transparent p-0 font-mono text-inherit ${className ?? ""}`} {...props} />
    ) : (
      <code
        className={`rounded-md bg-[var(--code-inline-bg)] px-1.5 py-0.5 text-[0.875em] font-mono text-[var(--code-inline-ink)] wrap-anywhere ${className ?? ""}`}
        {...props}
      />
    );
  },
  pre: (props) => <CodeBlock {...props} />,
};

export default mdxComponents;
