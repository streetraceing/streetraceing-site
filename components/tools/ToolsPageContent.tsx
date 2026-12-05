'use client';

import { useLocale } from '@/app/providers';
import { Container } from '@/components/layout/Container';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { Page } from '@/components/layout/Page';
import { availableTools } from '@/utils/tool-catalog';
import { Typography } from '@heroui/react';
import { ShieldCheck } from 'lucide-react';

import { ToolsDirectory } from './ToolsDirectory';

export function ToolsPageContent() {
  const { copy } = useLocale();
  const strings = copy.toolsPage;

  return (
    <Page header={<Header />} footer={<Footer />}>
      <Container className="flex flex-col gap-6 py-8 sm:gap-8 sm:py-12">
        <header className="flex max-w-3xl flex-col gap-2">
          <Typography.Heading
            level={1}
            className="text-3xl font-semibold sm:text-4xl"
          >
            {strings.title.replace('{count}', String(availableTools.length))}
          </Typography.Heading>
          <Typography.Paragraph className="text-muted">
            {strings.description}
          </Typography.Paragraph>
          <p className="mt-2 flex items-start gap-2 text-sm text-muted">
            <ShieldCheck
              className="mt-0.5 size-4 shrink-0 text-success"
              aria-hidden="true"
            />
            <span>{strings.localDescription}</span>
          </p>
        </header>
        <ToolsDirectory />
      </Container>
    </Page>
  );
}
