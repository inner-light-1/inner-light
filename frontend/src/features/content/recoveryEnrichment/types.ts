import type { RelatedLink } from "@/features/content/components/RelatedLinks";
import type { FaqItem } from "@/lib/seo/jsonld";

export type EnrichmentCell = string | number;

/** A real <table>: caption, header row, body rows (same length as columns). */
export type EnrichmentTable = {
  caption: string;
  columns: string[];
  rows: EnrichmentCell[][];
  note?: string;
};

export type EnrichmentSource = {
  label: string;
  detail: string;
  href?: string;
};

export type WorkedExample = {
  title: string;
  summary: string;
  table: EnrichmentTable;
};

export type CommonMistake = {
  mistake: string;
  fix: string;
};

/** Method, worked examples, results, mistakes, FAQ and core-only links for one core URL. */
export type CoreEnrichmentContent = {
  /** Recovery core pathname this block belongs to. */
  path: string;
  /** Short slug used for unique heading ids. */
  id: string;
  kicker: string;
  intro: string;
  method: {
    heading?: string;
    steps: string[];
    sources: EnrichmentSource[];
  };
  /** 2–3 worked examples, each rendered as its own table. */
  examples: WorkedExample[];
  results: EnrichmentTable & { heading?: string };
  mistakes: CommonMistake[];
  faqHeading: string;
  /** Exactly five Q&As. */
  faqs: FaqItem[];
  /** Exactly three related core pages (the hub is appended separately). */
  related: RelatedLink[];
  hub: RelatedLink;
};
