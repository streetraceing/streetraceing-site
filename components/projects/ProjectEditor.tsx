'use client';

import {
  Alert,
  Checkbox,
  Description,
  FieldError,
  Form,
  Input,
  Label,
  ListBox,
  Select,
  TextArea,
  TextField,
  Typography,
} from '@heroui/react';
import { ArrowLeft, Plus, Save, Trash2 } from 'lucide-react';
import Link from 'next/link';
import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react';

import { useAuthorSession, useLocale } from '@/app/providers';
import { Container } from '@/components/layout/Container';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { Page } from '@/components/layout/Page';
import { MediaAttachmentsField } from '@/components/media/MediaAttachmentsField';
import { Button, ButtonRipple } from '@/components/ui/Button';
import type { LocalizedText } from '@/utils/i18n';
import { getJsonError, isJsonObject, readJsonResponse } from '@/utils/json';
import { MAX_PROJECT_IMAGES } from '@/utils/media';
import { cleanupUploadedMedia, uploadMediaFiles } from '@/utils/media-client';
import {
  isProjectContentData,
  type ProjectContentData,
} from '@/utils/project-content';
import {
  parseProjectEditorData,
  projectIcons,
  projectStatuses,
  type ProjectEditorData,
  type ProjectIcon,
} from '@/utils/project-editor';

const emptyText = (): LocalizedText => ({ ru: '', en: '' });

function Field({
  label,
  value,
  onChange,
  maxLength,
  rows,
  required = false,
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  maxLength: number;
  rows?: number;
  required?: boolean;
  hint?: string;
}) {
  const id = useId();
  return (
    <TextField
      fullWidth
      name={id}
      value={value}
      onChange={onChange}
      isRequired={required}
    >
      <Label>{label}</Label>
      {rows ? (
        <TextArea
          variant="primary"
          fullWidth
          rows={rows}
          maxLength={maxLength}
          className="resize-y"
        />
      ) : (
        <Input variant="primary" fullWidth maxLength={maxLength} />
      )}
      {hint ? <Description>{hint}</Description> : null}
      <FieldError />
    </TextField>
  );
}

function LocalizedFields({
  label,
  value,
  onChange,
  maxLength,
  rows,
  required = true,
}: {
  label: string;
  value: LocalizedText;
  onChange: (value: LocalizedText) => void;
  maxLength: number;
  rows?: number;
  required?: boolean;
}) {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      <Field
        label={`${label} (RU)`}
        value={value.ru}
        onChange={(ru) => onChange({ ...value, ru })}
        maxLength={maxLength}
        rows={rows}
        required={required}
      />
      <Field
        label={`${label} (EN)`}
        value={value.en}
        onChange={(en) => onChange({ ...value, en })}
        maxLength={maxLength}
        rows={rows}
        required={required}
      />
    </div>
  );
}

function IconPicker({
  value,
  onChange,
}: {
  value: ProjectIcon;
  onChange: (value: ProjectIcon) => void;
}) {
  const { copy } = useLocale();
  const strings = copy.projectEditor;
  return (
    <Select
      variant="primary"
      fullWidth
      value={value}
      onChange={(key) => {
        if (typeof key === 'string' && Object.hasOwn(projectIcons, key))
          onChange(key as ProjectIcon);
      }}
    >
      <Label>{strings.icon}</Label>
      <Select.Trigger>
        <Select.Value>
          {() => {
            const Icon = projectIcons[value];
            return (
              <span className="flex min-w-0 items-center gap-2">
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{strings.icons[value]}</span>
              </span>
            );
          }}
        </Select.Value>
        <Select.Indicator />
      </Select.Trigger>
      <Select.Popover>
        <ListBox>
          {(Object.keys(projectIcons) as ProjectIcon[]).map((key) => {
            const Icon = projectIcons[key];
            return (
              <ListBox.Item key={key} id={key} textValue={strings.icons[key]}>
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                <Label>{strings.icons[key]}</Label>
                <ListBox.ItemIndicator />
              </ListBox.Item>
            );
          })}
        </ListBox>
      </Select.Popover>
    </Select>
  );
}

function EditorSection({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className="flex min-w-0 scroll-mt-24 flex-col gap-5 border-t border-border pt-6 sm:pt-8"
      aria-labelledby={`${id}-heading`}
    >
      <Typography.Heading id={`${id}-heading`} level={2}>
        {title}
      </Typography.Heading>
      {children}
    </section>
  );
}

function ListEditor<T>({
  items,
  onChange,
  create,
  maximum,
  render,
}: {
  items: T[];
  onChange: (items: T[]) => void;
  create: () => T;
  maximum: number;
  render: (item: T, update: (item: T) => void) => ReactNode;
}) {
  const { copy } = useLocale();
  const strings = copy.projectEditor;
  // Stable row identity across edits, including deleting an earlier row.
  const nextId = useRef(items.length);
  const [ids, setIds] = useState(() => items.map((_, index) => index));
  return (
    <div className="flex flex-col gap-3">
      {items.map((item, index) => (
        <div
          key={ids[index]}
          className="flex min-w-0 flex-col gap-3 border-b border-border pb-4"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted">{index + 1}</span>
            <Button
              type="button"
              size="sm"
              variant="tertiary"
              isIconOnly
              aria-label={`${strings.remove} ${index + 1}`}
              onPress={() => {
                setIds((current) => current.filter((_, i) => i !== index));
                onChange(items.filter((_, i) => i !== index));
              }}
            >
              <Trash2 className="size-4" />
            </Button>
          </div>
          {render(item, (value) =>
            onChange(
              items.map((current, i) => (i === index ? value : current)),
            ),
          )}
        </div>
      ))}
      <Button
        type="button"
        variant="secondary"
        size="sm"
        className="self-start"
        isDisabled={items.length >= maximum}
        onPress={() => {
          const id = nextId.current++;
          setIds((current) => [...current, id]);
          onChange([...items, create()]);
        }}
      >
        <Plus className="size-4" />
        {strings.add} ({items.length}/{maximum})
      </Button>
    </div>
  );
}

export function ProjectEditor({
  slug,
  initialData,
  initialContent,
}: {
  slug: string;
  initialData: ProjectEditorData;
  initialContent: ProjectContentData | null;
}) {
  const { copy } = useLocale();
  const { session } = useAuthorSession();
  const strings = copy.projectEditor;
  const [draft, setDraft] = useState(initialData);
  const [progress, setProgress] = useState(String(initialData.progress));
  const [tags, setTags] = useState(initialData.technologies.join('\n'));
  const [colors, setColors] = useState(initialData.colors.join('\n'));
  const [existingUrls, setExistingUrls] = useState(
    initialContent?.imageUrls ?? [],
  );
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);
  const allowLeave = useRef(false);
  const dirty =
    JSON.stringify(draft) !== JSON.stringify(initialData) ||
    progress !== String(initialData.progress) ||
    tags !== initialData.technologies.join('\n') ||
    colors !== initialData.colors.join('\n') ||
    JSON.stringify(existingUrls) !==
      JSON.stringify(initialContent?.imageUrls ?? []) ||
    pendingFiles.length > 0;
  const href = `/project/${slug}`;
  const canEdit = initialContent !== null && session?.authenticated !== false;

  useEffect(() => {
    if (!dirty) return;
    function beforeUnload(event: BeforeUnloadEvent) {
      if (allowLeave.current) return;
      event.preventDefault();
      event.returnValue = '';
    }
    window.addEventListener('beforeunload', beforeUnload);
    return () => window.removeEventListener('beforeunload', beforeUnload);
  }, [dirty]);

  function update<K extends keyof ProjectEditorData>(
    key: K,
    value: ProjectEditorData[K],
  ) {
    setDraft((current) => ({ ...current, [key]: value }));
  }
  function leave() {
    if (dirty && !window.confirm(strings.unsaved)) return;
    allowLeave.current = true;
    window.location.assign(href);
  }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!initialContent || !canEdit || savingRef.current) return;
    const metadata = parseProjectEditorData({
      ...draft,
      progress: /^\d{1,3}$/.test(progress) ? Number(progress) : null,
      technologies: tags
        .split('\n')
        .map((tag) => tag.trim())
        .filter(Boolean),
      colors: colors
        .split('\n')
        .map((color) => color.trim())
        .filter(Boolean),
    });
    if (!metadata) {
      setError(strings.invalid);
      return;
    }
    savingRef.current = true;
    setSaving(true);
    setError(undefined);
    let uploaded: string[] = [];
    try {
      uploaded = await uploadMediaFiles(
        pendingFiles,
        { type: 'project', projectSlug: slug },
        copy.api.media.uploadFailed,
      );
      const response = await fetch(`/api/projects/${slug}/content`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          metadata,
          imageUrls: [...existingUrls, ...uploaded],
          uploadedImageUrls: uploaded,
          updatedAt: initialContent.updatedAt,
        }),
      });
      const body = await readJsonResponse(response);
      if (
        !response.ok ||
        !isJsonObject(body) ||
        !isProjectContentData(body.content)
      )
        throw new Error(
          getJsonError(body) ?? copy.api.projectContent.saveFailed,
        );
      allowLeave.current = true;
      window.location.assign(href);
    } catch (caught) {
      // Cleanup checks database references, including when a successful response was lost.
      await cleanupUploadedMedia(uploaded);
      setError(
        caught instanceof Error
          ? caught.message
          : copy.api.projectContent.saveFailed,
      );
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  const sections = [
    ['general', strings.general],
    ['features', strings.features],
    ['links', strings.links],
    ['related', strings.related],
    ['gallery', copy.project.projectContent],
    ['documentation', strings.documentation],
    ['log', strings.log],
  ];
  const renderLinks = (key: 'links' | 'relatedLinks') => (
    <ListEditor<ProjectEditorData['links'][number]>
      items={draft[key]}
      onChange={(items) => update(key, items)}
      maximum={20}
      create={() => ({
        url: '',
        label: emptyText(),
        icon: 'link' as ProjectIcon,
      })}
      render={(item, change) => (
        <>
          <Field
            label={strings.url}
            value={item.url}
            maxLength={2048}
            required
            onChange={(url) => change({ ...item, url })}
          />
          <LocalizedFields
            label={strings.label}
            value={item.label}
            maxLength={100}
            onChange={(label) => change({ ...item, label })}
          />
          <IconPicker
            value={item.icon}
            onChange={(icon) => change({ ...item, icon })}
          />
        </>
      )}
    />
  );

  return (
    <Page header={<Header />} footer={<Footer />}>
      <Container className="flex max-w-5xl flex-col gap-5 py-6 sm:py-10">
        <Button
          type="button"
          variant="tertiary"
          className="self-start"
          onPress={leave}
          isDisabled={saving}
        >
          <ArrowLeft className="size-4" />
          {copy.project.projectPage}
        </Button>
        <div className="flex flex-col gap-1">
          <Typography.Heading level={1}>{strings.edit}</Typography.Heading>
          <p className="text-muted">
            {initialData.name} · /project/{slug}
          </p>
          <p className="text-sm text-muted">{strings.slugHint}</p>
        </div>
        {!canEdit ? (
          <Alert status="danger">
            <Alert.Indicator />
            <Alert.Content>
              <Alert.Description>
                {initialContent ? copy.api.auth.required : strings.loadFailed}
              </Alert.Description>
            </Alert.Content>
          </Alert>
        ) : (
          <Form
            className="flex flex-col gap-6"
            onSubmit={(event) => void save(event)}
          >
            <nav aria-label={strings.edit} className="flex flex-wrap gap-2">
              {sections.map(([id, label]) => (
                <a
                  key={id}
                  href={`#edit-${id}`}
                  className="button button--secondary button--sm"
                >
                  <ButtonRipple />
                  {label}
                </a>
              ))}
            </nav>
            <fieldset
              disabled={saving}
              className="flex min-w-0 flex-col gap-8 sm:gap-10"
            >
              <EditorSection id="edit-general" title={strings.general}>
                <Field
                  label={strings.name}
                  value={draft.name}
                  onChange={(name) => update('name', name)}
                  maxLength={100}
                  required
                />
                <LocalizedFields
                  label={strings.short}
                  value={draft.shortDescription}
                  onChange={(value) => update('shortDescription', value)}
                  maxLength={300}
                  rows={2}
                />
                <LocalizedFields
                  label={strings.long}
                  value={draft.longDescription}
                  onChange={(value) => update('longDescription', value)}
                  maxLength={6000}
                  rows={5}
                />
                <div className="grid items-start gap-3 sm:grid-cols-2">
                  <IconPicker
                    value={draft.icon}
                    onChange={(value) => update('icon', value)}
                  />
                  <TextField
                    fullWidth
                    name="progress"
                    type="number"
                    value={progress}
                    onChange={setProgress}
                    isRequired
                  >
                    <Label>{strings.progress}</Label>
                    <Input
                      variant="primary"
                      fullWidth
                      min={0}
                      max={100}
                      step={1}
                    />
                    <FieldError />
                  </TextField>
                </div>
                <Field
                  label={strings.colors}
                  value={colors}
                  onChange={setColors}
                  maxLength={80}
                  rows={2}
                  hint={strings.colorHint}
                />
                <div className="flex flex-wrap gap-2">
                  {[
                    ...new Set(
                      colors
                        .split('\n')
                        .map((color) => color.trim())
                        .filter((color) => /^#[0-9a-f]{6}$/i.test(color)),
                    ),
                  ]
                    .slice(0, 8)
                    .map((color) => (
                      <span
                        key={color}
                        className="flex items-center gap-2 text-xs text-muted"
                      >
                        <span
                          className="size-5 rounded border border-border"
                          style={{ backgroundColor: color }}
                          aria-hidden="true"
                        />
                        {color}
                      </span>
                    ))}
                </div>
                <fieldset className="flex flex-col gap-2">
                  <legend className="mb-2 text-sm font-medium">
                    {strings.statuses}
                  </legend>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {projectStatuses.map((status) => (
                      <Checkbox
                        key={status}
                        isSelected={draft.status.includes(status)}
                        onChange={(selected) =>
                          update(
                            'status',
                            selected
                              ? [...draft.status, status]
                              : draft.status.filter(
                                  (current) => current !== status,
                                ),
                          )
                        }
                      >
                        <Checkbox.Content>
                          <Checkbox.Control className="border border-border">
                            <Checkbox.Indicator />
                          </Checkbox.Control>
                          {copy.project.status[status]}
                        </Checkbox.Content>
                      </Checkbox>
                    ))}
                  </div>
                </fieldset>
                <Field
                  label={strings.technologies}
                  value={tags}
                  onChange={setTags}
                  maxLength={2440}
                  rows={4}
                  hint={strings.onePerLine}
                />
              </EditorSection>
              <EditorSection id="edit-features" title={strings.features}>
                <ListEditor
                  items={draft.highlights}
                  onChange={(items) => update('highlights', items)}
                  create={emptyText}
                  maximum={30}
                  render={(item, change) => (
                    <LocalizedFields
                      label={strings.features}
                      value={item}
                      onChange={change}
                      maxLength={500}
                      rows={2}
                    />
                  )}
                />
              </EditorSection>
              <EditorSection id="edit-links" title={strings.links}>
                {renderLinks('links')}
              </EditorSection>
              <EditorSection id="edit-related" title={strings.related}>
                {renderLinks('relatedLinks')}
              </EditorSection>
              <EditorSection
                id="edit-gallery"
                title={copy.project.projectContent}
              >
                <MediaAttachmentsField
                  existingUrls={existingUrls}
                  pendingFiles={pendingFiles}
                  maximum={MAX_PROJECT_IMAGES}
                  label={copy.project.images}
                  description={copy.project.projectImagesDescription}
                  addLabel={copy.project.addImages}
                  removeLabel={copy.project.removeImage}
                  invalidTypeMessage={copy.project.invalidImageType}
                  tooLargeMessage={copy.project.imageTooLarge}
                  limitMessage={copy.project.imageLimit}
                  onExistingUrlsChange={setExistingUrls}
                  onPendingFilesChange={setPendingFiles}
                  reorderLabels={{ up: strings.moveUp, down: strings.moveDown }}
                />
              </EditorSection>
              <EditorSection
                id="edit-documentation"
                title={strings.documentation}
              >
                <Field
                  label={strings.url}
                  value={draft.documentationUrl}
                  onChange={(value) => update('documentationUrl', value)}
                  maxLength={2048}
                  hint={strings.documentationHint}
                />
              </EditorSection>
              <EditorSection id="edit-log" title={strings.log}>
                <ListEditor<ProjectEditorData['devLog'][number]>
                  items={draft.devLog}
                  onChange={(items) => update('devLog', items)}
                  maximum={30}
                  create={() => ({
                    date: '',
                    title: emptyText(),
                    description: emptyText(),
                  })}
                  render={(item, change) => (
                    <>
                      <Field
                        label={strings.date}
                        value={item.date}
                        onChange={(date) => change({ ...item, date })}
                        maxLength={40}
                        required
                      />
                      <LocalizedFields
                        label={strings.entryTitle}
                        value={item.title}
                        onChange={(title) => change({ ...item, title })}
                        maxLength={160}
                      />
                      <LocalizedFields
                        label={strings.entryDescription}
                        value={item.description ?? emptyText()}
                        onChange={(description) =>
                          change({ ...item, description })
                        }
                        maxLength={2000}
                        rows={3}
                        required={false}
                      />
                    </>
                  )}
                />
              </EditorSection>
            </fieldset>
            <div className="flex flex-col gap-3 border-t border-border pt-5">
              {error ? (
                <Alert status="danger">
                  <Alert.Indicator />
                  <Alert.Content>
                    <Alert.Description>{error}</Alert.Description>
                  </Alert.Content>
                </Alert>
              ) : null}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-sm text-muted" role="status">
                  {saving ? strings.saving : dirty ? strings.unsaved : ''}
                </span>
                <div className="ml-auto flex gap-2">
                  <Button
                    type="button"
                    variant="tertiary"
                    isDisabled={saving}
                    onPress={leave}
                  >
                    {strings.cancel}
                  </Button>
                  <Button
                    type="submit"
                    isPending={saving}
                    isDisabled={!dirty || saving}
                  >
                    <Save className="size-4" />
                    {strings.save}
                  </Button>
                </div>
              </div>
            </div>
          </Form>
        )}
        {!canEdit ? (
          <Link
            href={href}
            className="button button--secondary button--md self-start"
          >
            <ButtonRipple />
            {copy.project.projectPage}
          </Link>
        ) : null}
      </Container>
    </Page>
  );
}
