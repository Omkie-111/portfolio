import { evaluate } from "@mdx-js/mdx";
import * as runtime from "react/jsx-runtime";
import Link from "next/link";
import type { ComponentProps } from "react";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import rehypePrettyCode, {
  type Options as PrettyCodeOptions,
} from "rehype-pretty-code";
import { Branch, Budget, Figure, Note, Pipeline, Results } from "./diagram";

/**
 * MDX rendering for case studies and posts.
 *
 * Uses `@mdx-js/mdx`'s `evaluate` directly rather than next-mdx-remote: that
 * library's RSC path silently drops JSX expression attributes, so a diagram
 * written as `<Pipeline stages={[...]} />` arrived with `stages === undefined`
 * while string attributes came through fine. Evaluating here passes props
 * correctly and removes a dependency layer.
 *
 * `evaluate` compiles with `new Function`, which is fine because this only ever
 * runs on the server at build/prerender time — it never ships to the browser.
 *
 * Dual Shiki themes are emitted as CSS variables so a code block follows the
 * site theme (including the manual toggle) without re-highlighting on the
 * client — see the `pre[data-theme]` rules in globals.css.
 */
const prettyCodeOptions: PrettyCodeOptions = {
  theme: {
    light: "github-light",
    dark: "github-dark-dimmed",
  },
  keepBackground: false,
  defaultLang: { block: "text", inline: "text" },
};

/** Internal links route through next/link; external ones open in a new tab. */
function Anchor({ href = "", ...props }: ComponentProps<"a">) {
  if (href.startsWith("/")) {
    return <Link href={href} {...props} />;
  }
  if (href.startsWith("#")) {
    return <a href={href} {...props} />;
  }
  return <a href={href} target="_blank" rel="noreferrer noopener" {...props} />;
}

const components = {
  a: Anchor,
  // Diagram + callout primitives, available in every MDX file.
  Pipeline,
  Branch,
  Budget,
  Figure,
  Note,
  Results,
};

export async function Mdx({ source }: { source: string }) {
  const { default: MDXContent } = await evaluate(source, {
    ...runtime,
    remarkPlugins: [remarkGfm],
    rehypePlugins: [rehypeSlug, [rehypePrettyCode, prettyCodeOptions]],
  });

  return <MDXContent components={components} />;
}
