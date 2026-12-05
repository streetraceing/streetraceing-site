import clsx from 'clsx';

import { SeasonalDecorations } from '@/components/SeasonalDecorations';

export interface PageProps extends React.ComponentPropsWithoutRef<'main'> {
  header?: React.ReactNode;
  footer?: React.ReactNode;
}

export function Page({ className, header, footer, ...props }: PageProps) {
  return (
    <div id="app" className="relative isolate min-h-dvh">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-background"
      >
        <div className="absolute inset-0 hidden dark:block">
          <div className="absolute inset-0 bg-[url('/images/space-stars.png')] bg-cover bg-center opacity-20 md:hidden" />
          <div className="absolute inset-0 hidden bg-[url('/images/space-stars.gif')] bg-repeat bg-size-[640px_320px] opacity-20 mix-blend-lighten motion-safe:md:block" />
          <div className="absolute inset-0 hidden bg-[url('/images/space-stars.png')] bg-cover bg-center opacity-20 motion-reduce:md:block" />
        </div>
        <SeasonalDecorations />
      </div>

      <div className="relative z-10 flex min-h-dvh flex-col">
        {header}

        <main
          {...props}
          id="main-content"
          tabIndex={-1}
          className={clsx('flex min-w-0 flex-1 scroll-mt-20', className)}
        />

        {footer}
      </div>
    </div>
  );
}
