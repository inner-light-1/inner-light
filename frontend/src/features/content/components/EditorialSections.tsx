// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

export type EditorialSection = {
  heading: string;
  kicker?: string;
  paragraphs: string[];
};

type EditorialSectionsProps = {
  sections: EditorialSection[];
};

export function EditorialSections({ sections }: EditorialSectionsProps) {
  return (
    <div className="flex flex-col gap-10">
      {sections.map((section) => (
        <section key={section.heading}>
          {section.kicker ? (
            <p className="font-mono text-label-sm uppercase tracking-wider text-primary">
              {section.kicker}
            </p>
          ) : null}
          <h2
            className={
              section.kicker
                ? "mt-1 font-serif text-headline-md text-on-surface"
                : "font-serif text-headline-md text-on-surface"
            }
          >
            {section.heading}
          </h2>
          <div className="mt-4 flex flex-col gap-4 text-body-md text-on-surface-variant">
            {section.paragraphs.map((paragraph, index) => (
              <p key={`${section.heading}-${index}`}>{paragraph}</p>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
