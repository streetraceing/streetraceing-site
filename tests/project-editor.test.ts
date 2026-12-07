import assert from 'node:assert/strict';
import test from 'node:test';

import { projects } from '../utils/project-catalog';
import {
  applyProjectEditorData,
  parseEditorDocumentationUrl,
  parseProjectEditorData,
  toProjectEditorData,
} from '../utils/project-editor';
import {
  getDefaultProjectContent,
  isProjectContentData,
} from '../utils/project-content';

const sample = () => toProjectEditorData(projects[0]);

test('all configured projects can be edited without losing the original slug, icons or localized content', () => {
  for (const project of projects) {
    const parsed = parseProjectEditorData(toProjectEditorData(project));
    assert.ok(parsed, project.slug);
    const effective = applyProjectEditorData(project, parsed);
    assert.equal(effective.slug, project.slug);
    assert.equal(effective.icon, project.icon);
    assert.deepEqual(effective.shortDescription, project.shortDescription);
    assert.deepEqual(effective.longDescription, project.longDescription);
    assert.deepEqual(effective.technologies, project.technologies);
    assert.deepEqual(effective.status, project.status);
    assert.deepEqual(
      effective.links.map((link) => link.icon),
      project.links.map((link) => link.icon),
    );
    assert.deepEqual(
      effective.relatedLinks.map((link) => link.icon),
      project.relatedLinks.map((link) => link.icon),
    );
    assert.equal(effective.documentationUrl, project.documentationUrl);
  }
});

test('project edits replace public values while leaving the source config unchanged', () => {
  const original = projects[0];
  const parsed = parseProjectEditorData({
    ...sample(),
    name: 'Updated',
    status: ['beta', 'beta'],
    progress: 42,
    technologies: [' Rust ', 'Rust'],
    links: [],
    documentationUrl: '',
  });
  assert.ok(parsed);
  const effective = applyProjectEditorData(original, parsed);
  assert.equal(effective.name, 'Updated');
  assert.equal(effective.slug, original.slug);
  assert.equal(effective.progress, 42);
  assert.deepEqual(effective.status, ['beta']);
  assert.deepEqual(effective.technologies, ['Rust']);
  assert.deepEqual(effective.links, []);
  assert.equal(effective.documentationUrl, undefined);
  assert.notEqual(original.name, effective.name);
  assert.equal(applyProjectEditorData(original, null), original);
});

test('malformed project metadata is rejected rather than silently clearing fields', () => {
  for (const change of [
    { name: '' },
    { name: 'a'.repeat(101) },
    { shortDescription: { ru: 'ok' } },
    { progress: -1 },
    { progress: 101 },
    { progress: 0.1 },
    { progress: '50' },
    { status: ['unknown'] },
    { technologies: [1] },
    { technologies: Array(41).fill('Rust') },
    { colors: ['red'] },
    { icon: '__proto__' },
    { icon: 'constructor' },
    {
      links: [
        {
          url: 'javascript:alert(1)',
          label: { ru: 'a', en: 'a' },
          icon: 'link',
        },
      ],
    },
    {
      links: [
        {
          url: 'https://user:pass@example.com',
          label: { ru: 'a', en: 'a' },
          icon: 'link',
        },
      ],
    },
    {
      devLog: [
        { date: 'today', title: { ru: 'a', en: 'a' }, description: null },
      ],
    },
  ])
    assert.equal(
      parseProjectEditorData({ ...sample(), ...change }),
      undefined,
      JSON.stringify(change),
    );
});

test('editable documentation cannot target arbitrary servers or use credentials, ports or query parameters', () => {
  const allowed = 'https://raw.githubusercontent.com/owner/repo/main/README.md';
  assert.equal(parseEditorDocumentationUrl(allowed), allowed);
  assert.equal(parseEditorDocumentationUrl(''), '');
  for (const url of [
    'http://raw.githubusercontent.com/o/r/main/a.md',
    'https://127.0.0.1/a.md',
    'https://raw.githubusercontent.com.evil.test/o/r/main/a.md',
    'https://user@raw.githubusercontent.com/o/r/main/a.md',
    'https://raw.githubusercontent.com:8443/o/r/main/a.md',
    `${allowed}?token=x`,
    `${allowed}#anchor`,
    'https://raw.githubusercontent.com/o/r/main/a.png',
  ])
    assert.equal(parseEditorDocumentationUrl(url), undefined);
});

test('legacy gallery rows keep a null override; API payloads include a validated override', () => {
  const fallback = getDefaultProjectContent();
  assert.deepEqual(fallback, {
    imageUrls: [],
    metadata: null,
    updatedAt: null,
  });
  assert.ok(isProjectContentData(fallback));
  assert.ok(isProjectContentData({ ...fallback, metadata: sample() }));
  assert.equal(
    isProjectContentData({ ...fallback, metadata: { name: 'broken' } }),
    false,
  );
});
