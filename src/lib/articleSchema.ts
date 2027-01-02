import { siteUrl } from '../data/site';

/**
 * Byline shared by every public page: the person who runs the site, linked to the About page.
 * Do not add education, job titles or experience here unless the owner supplies them.
 */
export const SITE_AUTHOR_NAME = 'Btcson Lai';
/** What the owner said they do for work (2026-12-26). Keep it to this; no titles or years. */
export const SITE_AUTHOR_WORK = '房屋設計、統包';
export const SITE_AUTHOR_WORK_EN = 'home design and general contracting';
export const SITE_AUTHOR_PATH = '/about/#author';
export const SITE_AUTHOR_PATH_EN = '/en/about/#author';
export const HOW_WE_CHECK_PATH = '/about/#how-we-check';
export const HOW_WE_CHECK_PATH_EN = '/en/about/#how-we-check';

export const sitePublisherSchema = {
  '@type': 'Organization',
  name: 'RoomFeng',
  url: `${siteUrl}/`,
};

export const siteAuthorSchema = {
  '@type': 'Person',
  '@id': `${siteUrl}/about/#author`,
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
    publisher: sitePublisherSchema,
    inLanguage: input.lang === 'zh' ? 'zh-TW' : 'en-US',
    mainEntityOfPage: `${siteUrl}${input.path}`,
  };
}
