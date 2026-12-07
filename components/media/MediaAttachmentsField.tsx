/* eslint-disable @next/next/no-img-element -- Local previews and Cloudinary assets are intentionally rendered without Next.js image proxying. */
'use client';

import { Button } from '@/components/ui/Button';
import { Alert, Typography } from '@heroui/react';
import { ArrowDown, ArrowUp, ImagePlus, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import {
  getCloudinarySquareImageUrl,
  isAllowedMediaType,
  MAX_MEDIA_SOURCE_BYTES,
} from '@/utils/media';

function moveItem<T>(items: T[], index: number, offset: number): T[] {
  const target = index + offset;
  if (target < 0 || target >= items.length) return items;
  const next = [...items];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

function ReorderButtons({
  index,
  total,
  labels,
  onMove,
}: {
  index: number;
  total: number;
  labels: { up: string; down: string };
  onMove: (offset: number) => void;
}) {
  return (
    <div className="absolute bottom-2 left-2 flex gap-1">
      <Button
        type="button"
        size="sm"
        variant="secondary"
        isIconOnly
        aria-label={labels.up}
        isDisabled={index === 0}
        onPress={() => onMove(-1)}
      >
        <ArrowUp className="size-4" />
      </Button>
      <Button
        type="button"
        size="sm"
        variant="secondary"
        isIconOnly
        aria-label={labels.down}
        isDisabled={index === total - 1}
        onPress={() => onMove(1)}
      >
        <ArrowDown className="size-4" />
      </Button>
    </div>
  );
}

function PendingImagePreview({ file }: { file: File }) {
  const [previewUrl, setPreviewUrl] = useState<string>();

  useEffect(() => {
    const nextPreviewUrl = URL.createObjectURL(file);
    const frame = window.requestAnimationFrame(() => {
      setPreviewUrl(nextPreviewUrl);
    });

    return () => {
      window.cancelAnimationFrame(frame);
      URL.revokeObjectURL(nextPreviewUrl);
    };
  }, [file]);

  return previewUrl ? (
    <img
      src={previewUrl}
      alt=""
      className="size-full object-cover"
      decoding="async"
    />
  ) : (
    <div aria-hidden="true" className="size-full bg-default-soft" />
  );
}

type MediaAttachmentsFieldProps = {
  existingUrls: string[];
  pendingFiles: File[];
  maximum: number;
  label: string;
  description: string;
  addLabel: string;
  removeLabel: string;
  invalidTypeMessage: string;
  tooLargeMessage: string;
  limitMessage: string;
  reorderLabels?: { up: string; down: string };
  onExistingUrlsChange: (urls: string[]) => void;
  onPendingFilesChange: (files: File[]) => void;
};

export function MediaAttachmentsField({
  existingUrls,
  pendingFiles,
  maximum,
  label,
  description,
  addLabel,
  removeLabel,
  invalidTypeMessage,
  tooLargeMessage,
  limitMessage,
  reorderLabels,
  onExistingUrlsChange,
  onPendingFilesChange,
}: MediaAttachmentsFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string>();
  const total = existingUrls.length + pendingFiles.length;

  function addFiles(files: FileList | null) {
    if (!files) {
      return;
    }

    const nextFiles = Array.from(files);

    if (inputRef.current) {
      inputRef.current.value = '';
    }

    if (nextFiles.some((file) => !isAllowedMediaType(file.type))) {
      setError(invalidTypeMessage);
      return;
    }

    if (nextFiles.some((file) => file.size > MAX_MEDIA_SOURCE_BYTES)) {
      setError(tooLargeMessage);
      return;
    }

    const availableSlots = maximum - total;

    if (nextFiles.length > availableSlots) {
      setError(limitMessage);
      return;
    }

    setError(undefined);
    onPendingFilesChange([...pendingFiles, ...nextFiles]);
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <Typography.Heading level={4}>{label}</Typography.Heading>
        <Typography.Paragraph className="text-sm text-muted">
          {description}
        </Typography.Paragraph>
      </div>

      {total > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {existingUrls.map((url, index) => (
            <div
              key={url}
              className="group relative aspect-square overflow-hidden rounded-lg border bg-default-soft"
            >
              <img
                src={getCloudinarySquareImageUrl(url, 320)}
                alt=""
                className="size-full object-cover"
                loading="lazy"
                decoding="async"
              />
              <Button
                type="button"
                aria-label={removeLabel}
                isIconOnly
                size="sm"
                variant="danger"
                className="absolute right-2 top-2"
                onPress={() =>
                  onExistingUrlsChange(
                    existingUrls.filter((currentUrl) => currentUrl !== url),
                  )
                }
              >
                <Trash2 className="size-4" />
              </Button>
              {reorderLabels ? (
                <ReorderButtons
                  index={index}
                  total={existingUrls.length}
                  labels={reorderLabels}
                  onMove={(offset) =>
                    onExistingUrlsChange(moveItem(existingUrls, index, offset))
                  }
                />
              ) : null}
            </div>
          ))}

          {pendingFiles.map((file, index) => (
            <div
              key={`${file.name}-${file.lastModified}-${index}`}
              className="group relative aspect-square overflow-hidden rounded-lg border bg-default-soft"
            >
              <PendingImagePreview file={file} />
              <Button
                type="button"
                aria-label={removeLabel}
                isIconOnly
                size="sm"
                variant="danger"
                className="absolute right-2 top-2"
                onPress={() =>
                  onPendingFilesChange(
                    pendingFiles.filter(
                      (_currentFile, currentIndex) => currentIndex !== index,
                    ),
                  )
                }
              >
                <Trash2 className="size-4" />
              </Button>
              {reorderLabels ? (
                <ReorderButtons
                  index={index}
                  total={pendingFiles.length}
                  labels={reorderLabels}
                  onMove={(offset) =>
                    onPendingFilesChange(moveItem(pendingFiles, index, offset))
                  }
                />
              ) : null}
            </div>
          ))}
        </div>
      ) : null}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        multiple
        className="sr-only"
        onChange={(event) => addFiles(event.currentTarget.files)}
      />

      <Button
        type="button"
        size="sm"
        variant="secondary"
        className="self-start"
        isDisabled={total >= maximum}
        onPress={() => inputRef.current?.click()}
      >
        <ImagePlus />
        {addLabel} ({total}/{maximum})
      </Button>

      {error ? (
        <Alert status="danger">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Description>{error}</Alert.Description>
          </Alert.Content>
        </Alert>
      ) : null}
    </div>
  );
}
