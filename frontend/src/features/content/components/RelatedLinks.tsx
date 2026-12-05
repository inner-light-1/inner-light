import { ContinueReading, type ContinueReadingLink } from "@/features/content/components/ContinueReading";
import { mergeExploreItems, type NextActionKey } from "@/features/discovery/catalog";
import { filterCoreLinks } from "@/lib/seo/recoveryCore";

export type RelatedLink = ContinueReadingLink;

type RelatedLinksProps = {
  title?: string;
  links: RelatedLink[];
  page?: NextActionKey;
  headingLevel?: 2 | 3;
  /** Drop cards that point at the current page. */
  exclude?: string | string[];
};

/**
 * @deprecated Prefer ContinueReading — kept as a thin alias for existing call sites.
 * Cards (including `page` next actions) are limited to recovery core paths so
 * related grids never send link equity to noindexed URLs.
 */
export function RelatedLinks({ links, page, ...rest }: RelatedLinksProps) {
  return <ContinueReading {...rest} links={filterCoreLinks(mergeExploreItems(links, page))} />;
}
