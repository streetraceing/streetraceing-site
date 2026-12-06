'use client';

import { useLocale } from '@/app/providers';
import { toolCategoryStyles } from '@/components/tools/tool-category-style';
import type { ToolConfig } from '@/utils/config';
import { getText } from '@/utils/i18n';
import { getToolHref } from '@/utils/tool-catalog';
import { Card, cn } from '@heroui/react';
import { ArrowUpRight, Clock3 } from 'lucide-react';
import Link from 'next/link';

type ToolCardProps = {
  tool: ToolConfig;
  featured?: boolean;
};

export function ToolCard({ tool, featured = false }: ToolCardProps) {
  const { locale } = useLocale();
  const categoryStyle = toolCategoryStyles[tool.category];
  const title = getText(tool.name, locale);
  const card = (
    <Card
      className={cn(
        'flex h-full min-w-0 flex-col border border-border shadow-none transition-colors group-hover:bg-surface-secondary group-focus-visible:bg-surface-secondary',
        tool.status === 'planned' && 'opacity-70',
        featured && 'min-h-64',
      )}
    >
      <Card.Header className="flex-none gap-4">
        <div className="flex items-start gap-3">
          {tool.icon ? (
            <span
              className={cn(
                'grid size-10 shrink-0 place-items-center rounded-lg',
                categoryStyle,
              )}
            >
              <tool.icon className="size-5" aria-hidden="true" />
            </span>
          ) : null}
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <Card.Title className="wrap-break-word">{title}</Card.Title>
            <Card.Description>
              {getText(tool.description, locale)}
            </Card.Description>
          </div>
          {tool.status === 'available' ? (
            <ArrowUpRight
              className="mt-1 size-4 shrink-0 text-muted"
              aria-hidden="true"
            />
          ) : (
            <Clock3 className="mt-1 size-4 shrink-0 text-muted" />
          )}
        </div>
      </Card.Header>
      <Card.Footer className="mt-auto block w-full pt-3">
        <p className="wrap-break-word text-sm text-muted">
          {tool.tags.map((tag) => getText(tag, locale)).join(' · ')}
        </p>
      </Card.Footer>
    </Card>
  );

  if (tool.status === 'planned') {
    return (
      <div aria-disabled="true" className="h-full">
        {card}
      </div>
    );
  }

  return (
    <Link
      href={getToolHref(tool)}
      aria-label={title}
      className="group block h-full rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      {card}
    </Link>
  );
}
