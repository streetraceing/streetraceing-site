'use client';

import { useLocale } from '@/app/providers';
import { Container } from '@/components/layout/Container';
import { footerConfig, siteConfig } from '@/utils/config';
import { footerPhrases } from '@/utils/footerPhrases';
import { getText } from '@/utils/i18n';
import { normalizeInternalAnchorHref } from '@/utils/links';
import { cn, linkVariants, Separator, Typography } from '@heroui/react';
import NextLink from 'next/link';
import { useSyncExternalStore } from 'react';

const quoteIndex = Math.floor(Math.random() * footerPhrases.length);
const subscribe = () => () => {};
const getQuoteIndex = () => quoteIndex;
const getServerQuoteIndex = () => 0;

export function Footer() {
  const linkSlots = linkVariants();
  const { copy, locale } = useLocale();
  const selectedQuote = useSyncExternalStore(
    subscribe,
    getQuoteIndex,
    getServerQuoteIndex,
  );

  return (
    <footer className="relative border-t border-border bg-background">
      <Container className="flex flex-col justify-between gap-6 py-6 md:flex-row md:py-8">
        <div className="flex flex-col items-start gap-3">
          <Typography.Paragraph className="text-left text-sm text-muted">
            ©{' '}
            <NextLink
              href="/"
              className={cn(linkSlots.base(), 'font-medium no-underline')}
            >
              {siteConfig.name}
            </NextLink>
          </Typography.Paragraph>

          <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
            {footerConfig.links.map((link) => {
              const href = normalizeInternalAnchorHref(link.href);

              return (
                <NextLink
                  key={link.href}
                  href={href}
                  className={cn(
                    linkSlots.base(),
                    'inline-flex items-center gap-1.5 no-underline hover:text-accent',
                  )}
                >
                  {link.icon ? (
                    <link.icon className="size-4" aria-hidden="true" />
                  ) : null}
                  {link.label}
                </NextLink>
              );
            })}
          </div>
        </div>

        <Separator className="bg-border md:hidden" />

        <div className="flex min-w-0 flex-col gap-2 md:max-w-md md:text-right">
          <span className="font-petit-formal text-xl sm:text-2xl">
            {copy.footer.slogan}
          </span>

          <blockquote className="wrap-break-word text-base leading-relaxed text-foreground/80 sm:text-lg">
            {getText(footerPhrases[selectedQuote], locale)}
          </blockquote>
        </div>
      </Container>
    </footer>
  );
}
