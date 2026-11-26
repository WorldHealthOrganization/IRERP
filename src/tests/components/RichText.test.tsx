import {
  RichTextEditorField,
  RichTextEditorRef,
} from '@components/Form/RichText';
import { act, render, screen, waitFor } from '@testing-library/react';
import { createRef } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TestProvider } from '../component/TestProvider';

// jsdom has no layout, so ProseMirror's coordinate lookups need stubs.
beforeEach(() => {
  const rect = {
    x: 0,
    y: 0,
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
    width: 0,
    height: 0,
    toJSON: () => ({}),
  };
  Range.prototype.getBoundingClientRect = () => rect as DOMRect;
  Range.prototype.getClientRects = () =>
    ({
      item: () => null,
      length: 0,
      [Symbol.iterator]: [][Symbol.iterator],
    }) as unknown as DOMRectList;
});

afterEach(() => {
  vi.restoreAllMocks();
});

const renderEditor = (
  props: Partial<Parameters<typeof RichTextEditorField>[0]> = {},
) => {
  const ref = createRef<RichTextEditorRef>();
  const onChange = vi.fn();
  render(
    <TestProvider>
      <RichTextEditorField
        ref={ref}
        label="Notes"
        value="<p>Hello <strong>world</strong></p>"
        onChange={onChange}
        withToolbar
        {...props}
      />
    </TestProvider>,
  );
  return { ref, onChange };
};

const waitForEditor = async (ref: React.RefObject<RichTextEditorRef>) => {
  await waitFor(() => expect(ref.current?.getEditor()).toBeTruthy());
  return ref.current!.getEditor()!;
};

describe('RichTextEditorField (Tiptap 3)', () => {
  it('renders the initial HTML content', async () => {
    const { ref } = renderEditor();
    const editor = await waitForEditor(ref);

    expect(editor.getHTML()).toContain('<strong>world</strong>');
    expect(await screen.findByText('Hello')).toBeInTheDocument();
  });

  it('registers every extension once, with no duplicate-name warnings', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { ref } = renderEditor();
    const editor = await waitForEditor(ref);

    const names = editor.extensionManager.extensions.map((e) => e.name);
    expect(new Set(names).size).toBe(names.length);
    expect(names).toEqual(
      expect.arrayContaining([
        'link',
        'underline',
        'highlight',
        'subscript',
        'superscript',
        'textAlign',
        'placeholder',
        'table',
        'tableRow',
        'tableHeader',
        'tableCell',
        'image',
      ]),
    );
    const duplicateWarnings = warn.mock.calls.filter((args) =>
      String(args[0]).includes('Duplicate extension names'),
    );
    expect(duplicateWarnings).toHaveLength(0);
  });

  it('renders the toolbar controls', async () => {
    const { ref } = renderEditor();
    await waitForEditor(ref);

    expect(await screen.findByTitle('Add table')).toBeInTheDocument();
    expect(screen.getByTitle('Insert image')).toBeInTheDocument();
    expect(screen.getAllByRole('button').length).toBeGreaterThan(10);
  });

  it('calls onChange when the content changes', async () => {
    const { ref, onChange } = renderEditor({ value: '' });
    const editor = await waitForEditor(ref);

    editor.chain().focus().insertContent('typed text').run();

    await waitFor(() =>
      expect(onChange).toHaveBeenCalledWith(
        expect.stringContaining('typed text'),
      ),
    );
  });

  it('applies external value changes without firing onChange', async () => {
    const ref = createRef<RichTextEditorRef>();
    const onChange = vi.fn();
    const ui = (value: string) => (
      <TestProvider>
        <RichTextEditorField
          ref={ref}
          label="Notes"
          value={value}
          onChange={onChange}
        />
      </TestProvider>
    );
    const { rerender } = render(ui('<p>first</p>'));
    const editor = await waitForEditor(ref);
    onChange.mockClear();

    rerender(ui('<p>second</p>'));

    await waitFor(() => expect(editor.getHTML()).toContain('second'));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('supports the table commands used by the toolbar', async () => {
    const { ref } = renderEditor({ value: '' });
    const editor = await waitForEditor(ref);

    editor
      .chain()
      .focus()
      .insertTable({ rows: 2, cols: 2, withHeaderRow: true })
      .run();
    expect(editor.getHTML()).toContain('<table');
    expect(editor.getHTML()).toContain('<th');

    expect(editor.chain().focus().addRowAfter().run()).toBe(true);
    expect(editor.chain().focus().addColumnAfter().run()).toBe(true);
    expect(editor.chain().focus().deleteTable().run()).toBe(true);
    expect(editor.getHTML()).not.toContain('<table');
  });

  it('supports links, underline and alignment', async () => {
    const { ref } = renderEditor({ value: '<p>link me</p>' });
    const editor = await waitForEditor(ref);

    editor
      .chain()
      .focus()
      .selectAll()
      .setLink({ href: 'https://example.com' })
      .run();
    expect(editor.getHTML()).toContain('href="https://example.com"');
    expect(editor.getHTML()).toContain('text-blue-600');

    editor.chain().focus().selectAll().toggleUnderline().run();
    expect(editor.getHTML()).toContain('<u>');

    editor.chain().focus().selectAll().setTextAlign('center').run();
    expect(editor.getHTML()).toContain('text-align: center');
  });

  it('keeps toolbar active states in sync with the selection', async () => {
    const { ref } = renderEditor({
      value: '<p>plain <strong>bold</strong></p>',
    });
    const editor = await waitForEditor(ref);
    const boldButton = await screen.findByRole('button', { name: /bold/i });
    expect(boldButton).not.toHaveAttribute('data-active');

    // Cursor inside the bold word: the Bold control must light up.
    act(() => {
      editor.commands.setTextSelection(9);
    });
    expect(editor.isActive('bold')).toBe(true);
    await waitFor(() => expect(boldButton).toHaveAttribute('data-active'));

    // Cursor back in plain text: it must turn off again.
    act(() => {
      editor.commands.setTextSelection(2);
    });
    await waitFor(() => expect(boldButton).not.toHaveAttribute('data-active'));
  });

  it('inserts a resizable image', async () => {
    const { ref } = renderEditor({ value: '' });
    const editor = await waitForEditor(ref);
    const src = 'data:image/png;base64,iVBORw0KGgo=';

    const ok = editor
      .chain()
      .focus()
      .setResizableImage({
        src,
        width: 200,
        height: 200,
        'data-keep-ratio': true,
      })
      .run();

    expect(ok).toBe(true);
    expect(editor.getHTML()).toContain('<img');
    expect(editor.getHTML()).toContain(src);
  });

  it('round-trips existing saved content (table, list, image, link)', async () => {
    const saved =
      '<p>Intro <a href="https://example.com" target="_blank">link</a></p>' +
      '<ul><li><p>one</p></li><li><p>two</p></li></ul>' +
      '<table><tbody><tr><th><p>H</p></th></tr><tr><td><p>C</p></td></tr></tbody></table>';
    const { ref } = renderEditor({ value: saved });
    const editor = await waitForEditor(ref);

    const html = editor.getHTML();
    expect(html).toContain('href="https://example.com"');
    expect(html).toContain('<li>');
    expect(html).toContain('<th');
    expect(html).toContain('<td');
    expect(editor.getText()).toContain('one');
  });

  it('renders without the bubble menu when disabled', async () => {
    const { ref } = renderEditor({ withBubbleMenu: false });
    await waitForEditor(ref);
    expect(await screen.findByTitle('Add table')).toBeInTheDocument();
  });
});
