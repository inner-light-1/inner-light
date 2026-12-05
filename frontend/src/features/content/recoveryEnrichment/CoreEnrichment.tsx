import { PageFaq } from "@/features/content/components/PageFaq";
import { RelatedLinks } from "@/features/content/components/RelatedLinks";
import type {
  CoreEnrichmentContent,
  EnrichmentTable,
} from "@/features/content/recoveryEnrichment/types";

type CoreEnrichmentProps = {
  content: CoreEnrichmentContent;
  /**
   * Emit FAQPage JSON-LD for the five Q&As. Pass false when the page already
   * emits FAQPage and merges `content.faqs` into it (one FAQPage per URL).
   */
  faqJsonLd?: boolean;
};

const H2 = "font-serif text-headline-md text-on-surface text-pretty";
const H3 = "font-serif text-title-lg text-on-surface text-pretty";

function DataTable({ table, id }: { table: EnrichmentTable; id: string }) {
  return (
    <div className="w-full overflow-x-auto rounded-xl border border-outline-variant/70">
      <table className="min-w-full border-collapse text-left text-body-sm text-on-surface" aria-describedby={table.note ? `${id}-note` : undefined}>
        <caption className="caption-top px-3 pt-3 text-left font-mono text-label-sm uppercase tracking-wider text-secondary">
          {table.caption}
        </caption>
        <thead>
          <tr className="border-b border-outline-variant font-mono text-label-sm uppercase tracking-wider text-secondary">
            {table.columns.map((column) => (
              <th key={column} scope="col" className="whitespace-nowrap px-3 py-2 font-medium">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, rowIndex) => (
            <tr key={`${id}-${rowIndex}`} className="border-b border-outline-variant/60 align-top last:border-b-0">
              {row.map((cell, cellIndex) =>
                cellIndex === 0 ? (
                  <th key={cellIndex} scope="row" className="px-3 py-2.5 font-medium text-on-surface">
                    {cell}
                  </th>
                ) : (
                  <td key={cellIndex} className="px-3 py-2.5 font-mono text-label-sm text-on-surface-variant">
                    {cell}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
      {table.note ? (
        <p id={`${id}-note`} className="border-t border-outline-variant/60 px-3 py-2 text-body-sm text-on-surface-variant">
          {table.note}
        </p>
      ) : null}
    </div>
  );
}

/**
 * Recovery-core enrichment: method and sources, worked examples and results as
 * real tables, common mistakes, five FAQs, and exactly three core links + hub.
 * Append after a page's main view; it does not replace existing UI.
 */
export function CoreEnrichment({ content, faqJsonLd = true }: CoreEnrichmentProps) {
  const id = `core-${content.id}`;
  const methodHeading = content.method.heading ?? "Method and sources";
  const resultsHeading = content.results.heading ?? "Results";

  return (
    <section aria-labelledby={`${id}-method`} className="flex w-full flex-col gap-10">
      <div className="flex max-w-3xl flex-col gap-4">
        <p className="font-mono text-label-sm uppercase tracking-wider text-primary">{content.kicker}</p>
        <h2 id={`${id}-method`} className={H2}>
          {methodHeading}
        </h2>
        <p className="text-body-md leading-relaxed text-on-surface-variant">{content.intro}</p>
        <ol className="flex list-decimal flex-col gap-2 pl-5 text-body-md leading-relaxed text-on-surface-variant">
          {content.method.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <div className="w-full overflow-x-auto rounded-xl border border-outline-variant/70">
          <table className="min-w-full border-collapse text-left text-body-sm text-on-surface">
            <caption className="caption-top px-3 pt-3 text-left font-mono text-label-sm uppercase tracking-wider text-secondary">
              Sources used by Inner Light
            </caption>
            <thead>
              <tr className="border-b border-outline-variant font-mono text-label-sm uppercase tracking-wider text-secondary">
                <th scope="col" className="px-3 py-2 font-medium">Source</th>
                <th scope="col" className="px-3 py-2 font-medium">What it supplies</th>
              </tr>
            </thead>
            <tbody>
              {content.method.sources.map((source) => (
                <tr key={source.label} className="border-b border-outline-variant/60 align-top last:border-b-0">
                  <th scope="row" className="px-3 py-2.5 font-medium text-on-surface">
                    {source.href ? (
                      <a href={source.href} rel="noopener" className="text-primary hover:text-primary-container">
                        {source.label}
                      </a>
                    ) : (
                      source.label
                    )}
                  </th>
                  <td className="px-3 py-2.5 text-on-surface-variant">{source.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex flex-col gap-6">
        <h2 className={H2}>Worked examples</h2>
        {content.examples.map((example, index) => (
          <div key={example.title} className="flex flex-col gap-3">
            <h3 className={H3}>{example.title}</h3>
            <p className="max-w-3xl text-body-md leading-relaxed text-on-surface-variant">{example.summary}</p>
            <DataTable table={example.table} id={`${id}-example-${index + 1}`} />
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3">
        <h2 className={H2}>{resultsHeading}</h2>
        <DataTable table={content.results} id={`${id}-results`} />
      </div>

      <div className="flex flex-col gap-3">
        <h2 className={H2}>Common mistakes</h2>
        <div className="w-full overflow-x-auto rounded-xl border border-outline-variant/70">
          <table className="min-w-full border-collapse text-left text-body-sm text-on-surface">
            <thead>
              <tr className="border-b border-outline-variant font-mono text-label-sm uppercase tracking-wider text-secondary">
                <th scope="col" className="px-3 py-2 font-medium">Mistake</th>
                <th scope="col" className="px-3 py-2 font-medium">What to do instead</th>
              </tr>
            </thead>
            <tbody>
              {content.mistakes.map((row) => (
                <tr key={row.mistake} className="border-b border-outline-variant/60 align-top last:border-b-0">
                  <th scope="row" className="px-3 py-2.5 font-medium text-on-surface">
                    {row.mistake}
                  </th>
                  <td className="px-3 py-2.5 text-on-surface-variant">{row.fix}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <PageFaq
        heading={content.faqHeading}
        items={content.faqs}
        includeJsonLd={faqJsonLd}
        headingId={`${id}-faq`}
      />

      <RelatedLinks
        title="Related on Inner Light"
        links={[...content.related, content.hub]}
        exclude={content.path}
      />
    </section>
  );
}
