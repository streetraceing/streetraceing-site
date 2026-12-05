'use client';

import { useLocale } from '@/app/providers';
import { ErrorAlert } from '@/components/tools/ErrorAlert';
import { ToolPageFrame } from '@/components/tools/ToolPageFrame';
import { Button } from '@/components/ui/Button';
import { getJsonError, isJsonObject, readJsonResponse } from '@/utils/json';
import { getLocaleTag, getText } from '@/utils/i18n';
import { getToolBySlug } from '@/utils/tool-catalog';
import { isTempChatTtlHours, TEMP_CHAT_TTL_HOURS } from '@/utils/temp-chat';
import {
  Description,
  Form,
  Input,
  Label,
  ListBox,
  Select,
  TextField,
  Typography,
} from '@heroui/react';
import { ArrowUpRight, MessagesSquare } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { type FormEvent, useState, useSyncExternalStore } from 'react';

import {
  subscribeToTempChatStorage,
  tempChatSessionStorage,
} from './session-storage';

export function TempChatCreate() {
  const { copy, locale } = useLocale();
  const strings = copy.tempChat;
  const localeTag = getLocaleTag(locale);
  const router = useRouter();
  const tool = getToolBySlug('temp-chat');
  const [title, setTitle] = useState('');
  const [ttlHours, setTtlHours] = useState<number>(24);
  const [password, setPassword] = useState('');
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string>();
  const history = useSyncExternalStore(
    subscribeToTempChatStorage,
    tempChatSessionStorage.getHistorySnapshot,
    tempChatSessionStorage.getServerHistorySnapshot,
  );

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsPending(true);
    setError(undefined);

    try {
      const response = await fetch('/api/temp-chats', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          ttlHours,
          password: password || undefined,
        }),
      });
      const body = await readJsonResponse(response);
      const code =
        isJsonObject(body) && typeof body.code === 'string'
          ? body.code
          : undefined;
      const expiresAt =
        isJsonObject(body) && typeof body.expiresAt === 'string'
          ? body.expiresAt
          : undefined;

      if (!response.ok || !code || !expiresAt) {
        throw new Error(getJsonError(body) ?? strings.createFailed);
      }

      tempChatSessionStorage.recordVisit({
        code,
        title: title.trim(),
        expiresAt,
        isOwner: true,
        joinedAt: new Date().toISOString(),
      });

      router.push(`/tools/chat/${code}`);
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : strings.createFailed,
      );
      setIsPending(false);
    }
  }

  return (
    <ToolPageFrame
      title={tool ? getText(tool.name, locale) : strings.create}
      description={
        tool ? getText(tool.description, locale) : strings.passwordHint
      }
      icon={<MessagesSquare className="size-6" />}
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start">
        <div className="flex min-w-0 flex-col gap-4">
          <Form
            className="flex flex-col gap-4"
            onSubmit={(event) => void create(event)}
          >
            <TextField
              fullWidth
              name="temp-chat-title"
              value={title}
              onChange={setTitle}
              validate={(value) =>
                value.trim().length > 0 ? null : strings.titleRequired
              }
              isRequired
            >
              <Label>{strings.titleLabel}</Label>
              <Input
                variant="secondary"
                placeholder={strings.titlePlaceholder}
              />
            </TextField>

            <Select
              value={String(ttlHours)}
              variant="secondary"
              onChange={(value) => {
                const parsed = Number(value);

                if (isTempChatTtlHours(parsed)) {
                  setTtlHours(parsed);
                }
              }}
            >
              <Label>{strings.ttlLabel}</Label>
              <Select.Trigger>
                <Select.Value />
                <Select.Indicator />
              </Select.Trigger>
              <Select.Popover>
                <ListBox>
                  {TEMP_CHAT_TTL_HOURS.map((hours) => (
                    <ListBox.Item
                      key={hours}
                      id={String(hours)}
                      textValue={strings.ttlOptions[hours]}
                    >
                      {strings.ttlOptions[hours]}
                      <ListBox.ItemIndicator />
                    </ListBox.Item>
                  ))}
                </ListBox>
              </Select.Popover>
            </Select>

            <TextField
              fullWidth
              name="temp-chat-password"
              value={password}
              onChange={setPassword}
            >
              <Label>{strings.passwordLabel}</Label>
              <Input
                type="password"
                variant="secondary"
                autoComplete="new-password"
              />
              <Description>{strings.passwordHint}</Description>
            </TextField>

            <Button type="submit" isPending={isPending} className="self-start">
              {strings.create}
            </Button>
          </Form>

          {error ? (
            <ErrorAlert title={strings.createFailed} message={error} />
          ) : null}
        </div>

        <section
          className="flex min-w-0 flex-col gap-3 lg:border-l lg:border-border lg:pl-6"
          aria-labelledby="temp-chat-history-heading"
        >
          <Typography.Heading id="temp-chat-history-heading" level={2}>
            {strings.myChatsTitle}
          </Typography.Heading>

          {history.length === 0 ? (
            <div className="rounded-lg border border-border bg-surface px-4 py-3 text-sm text-muted">
              {strings.myChatsEmpty}
            </div>
          ) : (
            <ul className="flex flex-col gap-2">
              {history.map((entry) => (
                <li key={entry.code}>
                  <Link
                    href={`/tools/chat/${entry.code}`}
                    className="group flex items-center justify-between gap-3 rounded-lg border border-border bg-surface px-4 py-3 no-underline transition-colors hover:bg-surface-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    <span
                      className="grid size-10 shrink-0 place-items-center rounded-full bg-accent/10 text-accent"
                      aria-hidden="true"
                    >
                      <MessagesSquare className="size-5" />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="truncate text-sm font-medium">
                        {entry.title}
                      </span>
                      <span className="text-xs text-muted">
                        {strings.expiresNote.replace(
                          '{time}',
                          new Date(entry.expiresAt).toLocaleString(localeTag),
                        )}
                      </span>
                    </span>
                    <ArrowUpRight className="size-4 shrink-0 text-muted" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </ToolPageFrame>
  );
}
