import { InputWrapper, InputWrapperProps, rem, ThemeIcon } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { RichTextEditor } from '@mantine/tiptap';

import {
  IconColumnInsertRight,
  IconColumnRemove,
  IconPhoto,
  IconRowInsertBottom,
  IconRowRemove,
  IconTableMinus,
  IconTablePlus,
} from '@tabler/icons-react';
import { Extension } from '@tiptap/core';
import Highlight from '@tiptap/extension-highlight';
import Link from '@tiptap/extension-link';
import SubScript from '@tiptap/extension-subscript';
import Superscript from '@tiptap/extension-superscript';
import {
  Table,
  TableCell,
  TableHeader,
  TableRow,
} from '@tiptap/extension-table';
import TextAlign from '@tiptap/extension-text-align';
import Underline from '@tiptap/extension-underline';
import { Placeholder } from '@tiptap/extensions';
import { Editor, useEditor } from '@tiptap/react';
import { BubbleMenu } from '@tiptap/react/menus';
import StarterKit from '@tiptap/starter-kit';
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import { ResizableImage } from 'tiptap-extension-resizable-image';
import 'tiptap-extension-resizable-image/styles.css';

export interface RichTextEditorProps extends ReturnType<
  UseFormReturnType<unknown>['getInputProps']
> {
  /** Unique identifier for the editor */
  id?: string;
  /** Current HTML content value */
  value?: string;
  /** Callback fired when content changes */
  onChange: (value: string) => void;
  /** Placeholder text when editor is empty */
  placeholder?: string;
  /** Maximum height of the editor content area */
  maxHeight?: string | number;
  /** Minimum height of the editor content area */
  minHeight?: string | number;
  /** Label for the input field */
  label: React.ReactNode;
  /** Whether to show the full toolbar (default: false) */
  withToolbar?: boolean;
  /** Whether to show the bubble menu on text selection (default: true) */
  withBubbleMenu?: boolean;
  /** Additional extensions to include */
  extensions?: Extension[];
  /** Custom toolbar configuration */
  toolbarConfig?: {
    formatting?: boolean;
    headings?: boolean;
    lists?: boolean;
    links?: boolean;
    alignment?: boolean;
    history?: boolean;
  };
}

export interface RichTextEditorRef {
  /** Get the underlying TipTap editor instance */
  getEditor: () => Editor | null;
  /** Focus the editor */
  focus: () => void;
  /** Clear the editor content */
  clear: () => void;
  /** Get plain text content */
  getTextContent: () => string;
}

// Tiptap compares useEditor options by reference and calls setOptions when
// they change, so these must be stable across renders. Fresh values here
// would re-configure the editor on every render, which loops forever once
// shouldRerenderOnTransaction is on.
const NO_EXTENSIONS: Extension[] = [];
const EDITOR_PROPS = {
  attributes: {
    class:
      'prose prose-sm sm:prose lg:prose-lg xl:prose-2xl mx-auto focus:outline-none',
    spellcheck: 'true',
  },
};

// BubbleMenu re-registers its plugin when its props change, so keep these
// stable too. Appending to <body> prevents DOM manipulation issues.
const BUBBLE_MENU_OPTIONS = { placement: 'top' } as const;
const appendToBody = () => document.body;

const DEFAULT_TOOLBAR_CONFIG = {
  formatting: true,
  headings: true,
  lists: true,
  links: true,
  alignment: true,
  history: true,
};

export const RichTextEditorField = forwardRef<
  RichTextEditorRef,
  RichTextEditorProps
>(
  (
    {
      id,
      value = '',
      onChange,
      placeholder = 'Start typing...',
      maxHeight = rem(400),
      minHeight = rem(200),
      withToolbar = false,
      withBubbleMenu = true,
      extensions = NO_EXTENSIONS,
      toolbarConfig = DEFAULT_TOOLBAR_CONFIG,
      ...rest
    },
    ref,
  ) => {
    // State to track editor readiness
    const [isEditorReady, setIsEditorReady] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Memoize extensions to prevent unnecessary re-renders
    const editorExtensions = useMemo(
      () => [
        // StarterKit 3 bundles Link and Underline; both are added below with
        // our own config, so turn the bundled copies off.
        StarterKit.configure({ link: false, underline: false }),
        Link.configure({
          openOnClick: false,
          HTMLAttributes: {
            class: 'text-blue-600 underline',
          },
        }),
        Underline,
        Superscript,
        SubScript,
        Highlight,
        TextAlign.configure({
          types: ['heading', 'paragraph'],
          alignments: ['left', 'center', 'right', 'justify'],
        }),
        Placeholder.configure({
          placeholder,
          showOnlyWhenEditable: true,
        }),
        Table.configure({
          HTMLAttributes: {
            class: 'border border-gray-300',
          },
        }),
        TableRow,
        TableHeader,
        TableCell,
        ResizableImage.configure({
          defaultWidth: 200,
          defaultHeight: 200,
          allowBase64: true,
        }),
        ...extensions,
      ],
      [placeholder, extensions],
    );

    // Memoize onChange callback to prevent unnecessary re-renders
    const handleUpdate = useCallback(
      ({ editor }: { editor: Editor }) => {
        const html = editor.getHTML();
        const text = editor.getText();
        // Only call onChange if content actually changed
        if (html !== value) {
          onChange(html);
        }
        if (text.trim() === '') {
          onChange('');
        }
      },
      [onChange, value],
    );

    const editor = useEditor({
      // Tiptap 3 no longer re-renders on every transaction by default, but
      // the @mantine/tiptap toolbar reads editor.isActive() while rendering,
      // so it needs the Tiptap 2 behavior to keep active states in sync.
      shouldRerenderOnTransaction: true,
      extensions: editorExtensions,
      content: value,
      onUpdate: handleUpdate,
      onCreate: () => {
        // Mark editor as ready after creation
        setIsEditorReady(true);
      },
      onDestroy: () => {
        // Mark editor as not ready when destroyed
        setIsEditorReady(false);
      },
      editorProps: EDITOR_PROPS,
    });

    // Enhanced ref implementation
    useImperativeHandle(
      ref,
      () => ({
        getEditor: () => editor,
        focus: () => editor?.commands.focus(),
        clear: () => editor?.commands.clearContent(),
        getTextContent: () => editor?.getText() || '',
      }),
      [editor],
    );

    const handleImageUpload = useCallback(
      (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !editor) return;

        if (file.size > 2 * 1024 * 1024) {
          notifications.show({
            color: 'red',
            title: 'Error',
            message: 'Image must be under 2MB',
          });
          return;
        }

        const reader = new FileReader();
        reader.onload = () => {
          editor
            .chain()
            .focus()
            .setResizableImage({
              src: reader.result as string,
              width: 200,
              height: 200,
              'data-keep-ratio': true,
            })
            .run();
          if (fileInputRef.current) {
            fileInputRef.current.value = '';
          }
        };
        reader.onerror = () => {
          notifications.show({
            color: 'red',
            title: 'Error',
            message: 'Failed to read image file',
          });
        };
        reader.readAsDataURL(file);
      },
      [editor],
    );

    // Sync external value changes with editor
    useEffect(() => {
      if (editor && isEditorReady && value !== undefined) {
        const currentContent = editor.getHTML();
        if (value !== currentContent) {
          // Use a timeout to ensure DOM is ready
          const timeoutId = setTimeout(() => {
            if (editor && !editor.isDestroyed) {
              editor.commands.setContent(value, { emitUpdate: false });
            }
          }, 0);

          return () => clearTimeout(timeoutId);
        }
      }
    }, [value, editor, isEditorReady]);

    // Cleanup editor on unmount
    useEffect(() => {
      return () => {
        if (editor && !editor.isDestroyed) {
          editor.destroy();
        }
      };
    }, [editor]);

    // Merge toolbar config with defaults
    const mergedToolbarConfig = useMemo(
      () => ({ ...DEFAULT_TOOLBAR_CONFIG, ...toolbarConfig }),
      [toolbarConfig],
    );

    // Don't render until editor is ready to prevent DOM manipulation errors
    if (!editor || !isEditorReady) {
      return (
        <InputWrapper {...(rest as InputWrapperProps)}>
          <div style={{ minHeight: minHeight, padding: '12px' }}>
            Loading editor...
          </div>
        </InputWrapper>
      );
    }

    return (
      <InputWrapper {...(rest as InputWrapperProps)}>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={handleImageUpload}
        />
        <RichTextEditor
          mt="xs"
          bg="white"
          editor={editor}
          style={
            rest.error
              ? {
                  border: '1px solid var(--mantine-color-error)',
                  overflow: 'auto',
                }
              : { overflow: 'auto' }
          }
          variant="subtle"
          mih={minHeight}
          mah={maxHeight}
        >
          {withToolbar && isEditorReady && (
            <RichTextEditor.Toolbar
              sticky
              stickyOffset="var(--docs-header-height)"
            >
              {mergedToolbarConfig.formatting && (
                <RichTextEditor.ControlsGroup>
                  <RichTextEditor.Bold />
                  <RichTextEditor.Italic />
                  <RichTextEditor.Underline />
                  <RichTextEditor.Strikethrough />
                  <RichTextEditor.ClearFormatting />
                  <RichTextEditor.Highlight />
                  <RichTextEditor.Code />
                </RichTextEditor.ControlsGroup>
              )}

              {mergedToolbarConfig.headings && (
                <RichTextEditor.ControlsGroup>
                  <RichTextEditor.H1 />
                  <RichTextEditor.H2 />
                  <RichTextEditor.H3 />
                  <RichTextEditor.H4 />
                </RichTextEditor.ControlsGroup>
              )}

              {mergedToolbarConfig.lists && (
                <RichTextEditor.ControlsGroup>
                  <RichTextEditor.Blockquote />
                  <RichTextEditor.Hr />
                  <RichTextEditor.BulletList />
                  <RichTextEditor.OrderedList />
                  <RichTextEditor.Subscript />
                  <RichTextEditor.Superscript />
                </RichTextEditor.ControlsGroup>
              )}

              {mergedToolbarConfig.links && (
                <RichTextEditor.ControlsGroup>
                  <RichTextEditor.Link />
                  <RichTextEditor.Unlink />
                </RichTextEditor.ControlsGroup>
              )}

              {mergedToolbarConfig.alignment && (
                <RichTextEditor.ControlsGroup>
                  <RichTextEditor.AlignLeft />
                  <RichTextEditor.AlignCenter />
                  <RichTextEditor.AlignJustify />
                  <RichTextEditor.AlignRight />
                </RichTextEditor.ControlsGroup>
              )}

              {mergedToolbarConfig.history && (
                <RichTextEditor.ControlsGroup>
                  <RichTextEditor.Undo />
                  <RichTextEditor.Redo />
                </RichTextEditor.ControlsGroup>
              )}
              <RichTextEditor.ControlsGroup>
                <RichTextEditor.Control
                  onClick={() =>
                    editor
                      .chain()
                      .focus()
                      .insertTable({ rows: 2, cols: 2, withHeaderRow: true })
                      .run()
                  }
                  title="Add table"
                >
                  <ThemeIcon variant="subtle" size="sm" c="dimmed">
                    <IconTablePlus />
                  </ThemeIcon>
                </RichTextEditor.Control>
                <RichTextEditor.Control
                  onClick={() => editor.chain().focus().addRowAfter().run()}
                  title="Add row"
                >
                  <ThemeIcon variant="subtle" size="sm" c="dimmed">
                    <IconRowInsertBottom />
                  </ThemeIcon>
                </RichTextEditor.Control>
                <RichTextEditor.Control
                  onClick={() => editor.chain().focus().deleteRow().run()}
                  title="Delete row"
                >
                  <ThemeIcon variant="subtle" size="sm" c="dimmed">
                    <IconRowRemove />
                  </ThemeIcon>
                </RichTextEditor.Control>
                <RichTextEditor.Control
                  onClick={() => editor.chain().focus().addColumnAfter().run()}
                  title="Add column"
                >
                  <ThemeIcon variant="subtle" size="sm" c="dimmed">
                    <IconColumnInsertRight />
                  </ThemeIcon>
                </RichTextEditor.Control>
                <RichTextEditor.Control
                  onClick={() => editor.chain().focus().deleteColumn().run()}
                  title="Delete column"
                >
                  <ThemeIcon variant="subtle" size="sm" c="dimmed">
                    <IconColumnRemove />
                  </ThemeIcon>
                </RichTextEditor.Control>
                <RichTextEditor.Control
                  onClick={() => editor.chain().focus().deleteTable().run()}
                  title="Delete table"
                >
                  <ThemeIcon variant="subtle" size="sm" c="dimmed">
                    <IconTableMinus />
                  </ThemeIcon>
                </RichTextEditor.Control>
              </RichTextEditor.ControlsGroup>

              <RichTextEditor.ControlsGroup>
                <RichTextEditor.Control
                  onClick={() => fileInputRef.current?.click()}
                  title="Insert image"
                >
                  <ThemeIcon variant="subtle" size="sm" c="dimmed">
                    <IconPhoto />
                  </ThemeIcon>
                </RichTextEditor.Control>
              </RichTextEditor.ControlsGroup>
            </RichTextEditor.Toolbar>
          )}

          {withBubbleMenu && isEditorReady && (
            <BubbleMenu
              editor={editor}
              options={BUBBLE_MENU_OPTIONS}
              appendTo={appendToBody}
            >
              <RichTextEditor.ControlsGroup>
                <RichTextEditor.Bold />
                <RichTextEditor.Italic />
                <RichTextEditor.Link />
                <RichTextEditor.BulletList />
                <RichTextEditor.OrderedList />
              </RichTextEditor.ControlsGroup>
            </BubbleMenu>
          )}

          <RichTextEditor.Content id={id} />
        </RichTextEditor>
      </InputWrapper>
    );
  },
);

RichTextEditorField.displayName = 'RichTextEditorField';
