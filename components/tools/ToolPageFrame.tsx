'use client';

import { useLocale } from '@/app/providers';
import { Container } from '@/components/layout/Container';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { Page } from '@/components/layout/Page';
import { ButtonRipple } from '@/components/ui/Button';
import { Card, Typography } from '@heroui/react';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';

type ToolPageFrameProps = {
  title: string;
  description: string;
  icon?: ReactNode;
  children: ReactNode;
  compact?: boolean;
};

export function ToolPageFrame({
  title,
  description,
  icon,
  children,
  compact = false,
}: ToolPageFrameProps) {
  const { copy } = useLocale();

  return (
    <Page header={<Header />} footer={<Footer />}>
      <Container
        className={`flex max-w-6xl flex-col gap-4 ${compact ? 'py-3 sm:py-4' : 'py-6 sm:py-10'}`}
      >
        <Link
          href="/tools"
          className="button button--tertiary button--md self-start"
        >
          <ButtonRipple />
          <ArrowLeft className="size-4" />
          {copy.tool.allTools}
        </Link>

        <Card className="mx-auto w-full min-w-0 max-w-5xl border border-border shadow-none">
          <Card.Header className="gap-4 border-b border-border pb-4">
            <div className="flex items-start gap-3">
              {icon ? (
                <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-default">
                  {icon}
                </span>
              ) : null}
              <div className="flex min-w-0 flex-col gap-1">
                <Typography.Heading level={1}>{title}</Typography.Heading>
                <Card.Description>{description}</Card.Description>
              </div>
            </div>
          </Card.Header>
          <Card.Content
            className={`min-w-0 ${compact ? 'py-0' : 'py-4 sm:py-6'}`}
          >
            {children}
          </Card.Content>
        </Card>
      </Container>
    </Page>
  );
}
