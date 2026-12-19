import { JsonLd } from "@/lib/seo/JsonLdTag";
import { faqPageJsonLd, type FaqItem } from "@/lib/seo/jsonld";

type PageFaqProps = {
  heading?: string;
  items: FaqItem[];
  /** When false, only render the visible Q&A (caller already emits FAQ JSON-LD). */
  includeJsonLd?: boolean;
  /** Unique id when more than one PageFaq renders on a page. */
  headingId?: string;
};

/** Accordion FAQ for citability; optional matching FAQPage JSON-LD. */
export function PageFaq({
  heading = "Frequently asked questions",
  items,
  includeJsonLd = true,
  headingId = "page-faq-heading",
}: PageFaqProps) {
  if (items.length === 0) return null;
  return (
    <section aria-labelledby={headingId} className="w-full space-y-6">
      {includeJsonLd ? <JsonLd data={faqPageJsonLd(items)} /> : null}
      <h2
        id={headingId}
        className="font-serif text-headline-sm text-on-surface text-pretty"
      >
        {heading}
      </h2>
      <div className="flex w-full max-w-3xl flex-col gap-2">
        {items.map((item) => (
          <details
            key={item.question}
            className="faq-item group rounded-xl border border-outline-variant/70 bg-surface-container-lowest open:border-outline-variant open:bg-surface-container-low"
          >
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 px-4 py-3.5 marker:content-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary [&::-webkit-details-marker]:hidden">
              <h3 className="font-serif text-title-md text-on-surface text-pretty">
                {item.question}
              </h3>
              <span
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface-container text-primary transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none"
                aria-hidden="true"
              >
                <svg className="h-3.5 w-3.5" viewBox="0 0 12 12" fill="none">
                  <path
                    d="M6 2v8M2 6h8"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </summary>
            <p className="border-t border-outline-variant/60 px-4 py-3.5 text-body-md leading-relaxed text-on-surface-variant">
              {item.answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
