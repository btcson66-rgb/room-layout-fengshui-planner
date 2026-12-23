import { siteUrl } from '../data/site';

/** Byline shared by every public page. The site is the author; it links to how the numbers are checked. */
export const SITE_AUTHOR_NAME = 'RoomFeng';
export const SITE_AUTHOR_PATH = '/about/#how-we-check';
export const SITE_AUTHOR_PATH_EN = '/en/about/#how-we-check';

export const siteAuthorSchema = {
  '@type': 'Organization',
  name: SITE_AUTHOR_NAME,
  url: `${siteUrl}/about/`,
};

export interface TechArticleInput {
  path: string;
  headline: string;
  description: string;
  /** Real first-publish date (YYYY-MM-DD). */
  datePublished: string;
  /** Last substantive change (YYYY-MM-DD). */
  dateModified: string;
  lang: 'zh' | 'en';
}

/** TechArticle JSON-LD node (author, datePublished, dateModified) for tool and guide pages. */
export function techArticleSchema(input: TechArticleInput): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: input.headline,
    description: input.description,
    datePublished: input.datePublished,
    dateModified: input.dateModified,
    author: siteAuthorSchema,
    publisher: { '@type': 'Organization', name: 'RoomFeng', url: `${siteUrl}/` },
    inLanguage: input.lang === 'zh' ? 'zh-TW' : 'en-US',
    mainEntityOfPage: `${siteUrl}${input.path}`,
  };
}
