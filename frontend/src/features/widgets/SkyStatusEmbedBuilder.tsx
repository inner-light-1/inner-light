"use client";

import { useState } from "react";

import { CopyEmbedButton } from "@/features/widgets/CopyEmbedButton";
import { SKY_STATUS_EMBED, skyStatusEmbedCode } from "@/features/widgets/embedCode";

type Theme = "light" | "dark";

const THEMES: { value: Theme; label: string }[] = [
  { value: "light", label: "Parchment (light)" },
  { value: "dark", label: "Charcoal (dark)" },
];

/** Live preview + pasteable snippet for the sky-status widget, with a theme toggle. */
export function SkyStatusEmbedBuilder() {
  const [theme, setTheme] = useState<Theme>("light");
  const code = skyStatusEmbedCode({ theme });
  const previewSrc = theme === "dark" ? "/widgets/sky-status?theme=dark" : "/widgets/sky-status";

  return (
    <div className="grid min-w-0 grid-cols-1 gap-8 lg:grid-cols-2">
      <div className="min-w-0 rounded-xl bg-surface-container-low p-6 shadow-sm">
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="font-mono text-label-sm uppercase tracking-wider text-secondary">
            Live preview ({SKY_STATUS_EMBED.width}px)
          </span>
          <span className="font-mono text-body-sm text-secondary">SANDBOXED IFRAME</span>
        </div>
        <div className="mx-auto w-full max-w-[320px] overflow-hidden">
          <iframe
            key={previewSrc}
            src={previewSrc}
            title="Moon phase and Mercury status by Inner Light"
            width={SKY_STATUS_EMBED.width}
            height={SKY_STATUS_EMBED.height}
            loading="lazy"
            className="block max-w-full rounded bg-surface-container-lowest shadow-sm"
            style={{ border: 0 }}
          />
        </div>
        <fieldset className="mt-5">
          <legend className="mb-2 font-mono text-label-sm uppercase tracking-wider text-secondary">
            Theme
          </legend>
          <div className="flex flex-wrap gap-2">
            {THEMES.map((option) => (
              <label
                key={option.value}
                className={[
                  "cursor-pointer rounded-lg px-3 py-1.5 text-body-sm transition-colors focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary",
                  theme === option.value
                    ? "bg-primary-container text-on-primary"
                    : "bg-surface-container-lowest text-on-surface hover:bg-surface-container",
                ].join(" ")}
              >
                <input
                  type="radio"
                  name="sky-status-theme"
                  value={option.value}
                  checked={theme === option.value}
                  onChange={() => setTheme(option.value)}
                  className="sr-only"
                />
                {option.label}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="flex min-w-0 flex-col gap-1 rounded-xl bg-surface-container-lowest p-6 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-label-sm uppercase tracking-wider text-on-surface-variant">
            Embed code (HTML)
          </span>
          <span className="shrink-0 font-mono text-body-sm text-secondary">
            w:{SKY_STATUS_EMBED.width}px × h:{SKY_STATUS_EMBED.height}px
          </span>
        </div>
        <pre
          aria-label="Embed code"
          className="max-w-full select-all overflow-x-auto whitespace-pre rounded bg-surface-container-high p-3 font-mono text-body-sm leading-relaxed text-on-surface"
        >
          {code}
        </pre>
        <CopyEmbedButton code={code} className="mt-2 w-full" />
        <p className="mt-3 text-body-sm text-on-surface-variant">
          The second line is the credit link. Keep it directly under the iframe.
        </p>
      </div>
    </div>
  );
}
