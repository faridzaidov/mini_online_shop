export const containerClass = 'mx-auto w-[calc(100%_-_2rem)] max-w-[70rem]';
export const pageClass = `${containerClass} py-[clamp(2rem,5vw,4.25rem)]`;
export const titleClass =
  'font-display font-normal leading-[1.07] tracking-[-0.045em]';
export const pageTitleClass = `${titleClass} mb-6 text-[length:clamp(2.25rem,6vw,4.5rem)]`;

export const focusClass =
  'focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-store-focus';
export const headerLinkClass =
  'text-store-wordmark focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-store-focus-light';
export const textLinkClass = `${focusClass} text-store-accent underline underline-offset-[0.2em]`;
export const buttonClass = `${focusClass} min-h-11 cursor-pointer rounded-lg border border-transparent bg-store-accent px-3.5 py-2 text-sm/[1.5] font-[650] text-white enabled:hover:bg-store-deep disabled:cursor-default disabled:border-store-disabled-border disabled:bg-store-disabled disabled:text-store-disabled-ink`;
export const statusClass =
  'mt-6 grid min-h-40 content-center justify-items-center gap-3 rounded-[0.875rem] border border-store-line bg-white p-5 text-center';
export const priceClass = 'font-[750] text-store-accent tabular-nums';
