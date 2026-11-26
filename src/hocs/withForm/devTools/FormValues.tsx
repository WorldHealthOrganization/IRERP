import {
  ActionIcon,
  Affix,
  Box,
  Button,
  Collapse,
  Flex,
  Paper,
  ScrollAreaAutosize,
  Text,
} from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import {
  IconChevronDown,
  IconChevronRight,
  IconForms,
} from '@tabler/icons-react';
import { PropsWithChildren, useEffect, useState } from 'react';

const JsonTreeView = ({
  data,
  name = 'root',
  level = 0,
}: {
  data: unknown;
  name?: string;
  level?: number;
}) => {
  const [expanded, setExpanded] = useState(level < 2); // Auto-expand first 2 levels

  const indent = level * 20;
  const isExpandable =
    data !== null &&
    typeof data === 'object' &&
    Object.keys(data as Record<string, unknown>).length > 0;

  const getValueType = (value: unknown) => {
    if (value === null) return 'null';
    if (Array.isArray(value)) return 'array';
    return typeof value;
  };

  const getValueColor = (value: unknown) => {
    const type = getValueType(value);
    switch (type) {
      case 'string':
        return '#4CAF50';
      case 'number':
        return '#2196F3';
      case 'boolean':
        return '#FF9800';
      case 'null':
        return '#9E9E9E';
      default:
        return '#333';
    }
  };

  const formatValue = (value: unknown) => {
    if (typeof value === 'string') return `"${value}"`;
    if (value === null) return 'null';
    if (value === undefined) return 'undefined';
    return String(value);
  };

  if (!isExpandable) {
    return (
      <Box style={{ marginLeft: indent }}>
        <Text
          size="sm"
          style={{
            fontFamily: 'Monaco, Consolas, "Courier New", monospace',
            fontSize: '12px',
            lineHeight: '18px',
          }}
        >
          <span style={{ color: '#666' }}>{name}: </span>
          <span style={{ color: getValueColor(data) }}>
            {formatValue(data)}
          </span>
        </Text>
      </Box>
    );
  }

  const isArray = Array.isArray(data);
  const entries = isArray
    ? data.map((item: unknown, index: number) => [index.toString(), item])
    : Object.entries(data as Record<string, unknown>);
  const bracket = isArray ? ['[', ']'] : ['{', '}'];

  return (
    <Box>
      <Flex
        align="center"
        gap={4}
        onClick={() => setExpanded(!expanded)}
        style={{
          cursor: 'pointer',
          marginLeft: indent,
          padding: '2px 4px',
          borderRadius: '3px',
        }}
        className="hover:bg-[#f5f5f5]"
      >
        {expanded ? (
          <IconChevronDown size={12} color="#666" />
        ) : (
          <IconChevronRight size={12} color="#666" />
        )}
        <Text
          size="sm"
          style={{
            fontFamily: 'Monaco, Consolas, "Courier New", monospace',
            fontSize: '12px',
            color: '#333',
            userSelect: 'none',
          }}
        >
          <span style={{ color: '#666' }}>{name}: </span>
          <span style={{ color: '#666' }}>{bracket[0]}</span>
          {!expanded && (
            <span style={{ color: '#999', fontStyle: 'italic' }}>
              {entries.length} {isArray ? 'items' : 'properties'}
            </span>
          )}
          {!expanded && <span style={{ color: '#666' }}>{bracket[1]}</span>}
        </Text>
      </Flex>

      <Collapse in={expanded}>
        <Box>
          {/* @ts-expect-error fix later */}
          {entries.map(([key, value]: [string, unknown]) => (
            <JsonTreeView key={key} data={value} name={key} level={level + 1} />
          ))}
          <Box style={{ marginLeft: indent + 16 }}>
            <Text
              size="sm"
              style={{
                fontFamily: 'Monaco, Consolas, "Courier New", monospace',
                fontSize: '12px',
                color: '#666',
              }}
            >
              {bracket[1]}
            </Text>
          </Box>
        </Box>
      </Collapse>
    </Box>
  );
};

const JsonSection = ({
  data,
  name,
  emptyMessage,
}: {
  data: unknown;
  name: string;
  emptyMessage?: string;
}) => {
  const isEmpty =
    !data ||
    (typeof data === 'object' &&
      Object.keys(data as Record<string, unknown>).length === 0);

  if (isEmpty) {
    return (
      <Text
        size="sm"
        c="dimmed"
        fs="italic"
        style={{
          fontFamily: 'Monaco, Consolas, "Courier New", monospace',
          fontSize: '12px',
        }}
      >
        {emptyMessage || 'No data'}
      </Text>
    );
  }

  return (
    <Box
      p="sm"
      bg="gray.0"
      style={{
        borderRadius: '6px',
        border: '1px solid #e0e0e0',
        maxHeight: '300px',
        overflow: 'auto',
      }}
    >
      <JsonTreeView data={data} name={name} />
    </Box>
  );
};

const Wrapper = ({
  children,
  isGlobal,
}: PropsWithChildren<{ isGlobal?: boolean }>) => {
  if (isGlobal) {
    return (
      <Affix position={{ bottom: 90, right: 0 }} zIndex={99999999}>
        {children}
      </Affix>
    );
  } else {
    return <Box pos="absolute">{children}</Box>;
  }
};

const CollapsibleSection = ({
  title,
  children,
  defaultOpened = false,
}: {
  title: string;
  children: React.ReactNode;
  defaultOpened?: boolean;
}) => {
  const [opened, setOpened] = useState(defaultOpened);

  return (
    <Box mb="sm">
      <Flex
        align="center"
        gap="xs"
        onClick={() => setOpened(!opened)}
        style={{ cursor: 'pointer' }}
        mb="xs"
      >
        {opened ? (
          <IconChevronDown size={16} />
        ) : (
          <IconChevronRight size={16} />
        )}
        <Text fw="bold" size="sm">
          {title}
        </Text>
      </Flex>
      <Collapse in={opened}>
        <Box pl="lg">{children}</Box>
      </Collapse>
    </Box>
  );
};

export function FormValues<T, S>({
  form,
  mode,
  formState,
  isGlobal = true,
}: {
  form: UseFormReturnType<T>;
  mode: 'uncontrolled' | 'controlled';
  formState: S | null;
  isGlobal?: boolean;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // This effect will run whenever form.isTouched() changes
    // You might want to add specific logic here if needed
  }, [form.isTouched()]);

  if (!import.meta.env.DEV) {
    return;
  }

  return (
    <Wrapper isGlobal={isGlobal}>
      <>
        {open && (
          <Paper
            w={400}
            h={600}
            py="xs"
            radius="sm"
            bg="gray.1"
            mb="md"
            withBorder
          >
            <ScrollAreaAutosize h={600} offsetScrollbars>
              <Flex px="lg">
                <Text size="sm" mb="xs">
                  Status: {form.submitting ? 'Submitting' : 'Idle'}
                </Text>
              </Flex>

              <CollapsibleSection
                title={`${mode === 'controlled' ? 'Controlled' : 'Uncontrolled'} Form Values`}
                defaultOpened={true}
              >
                <JsonSection
                  data={form.values}
                  name="values"
                  emptyMessage="No form values"
                />
              </CollapsibleSection>

              <CollapsibleSection title="Touched Fields">
                <JsonSection
                  data={form.getTouched()}
                  name="touched"
                  emptyMessage="No fields have been touched"
                />
              </CollapsibleSection>

              <CollapsibleSection title="Dirty Fields">
                <JsonSection
                  data={form.getDirty()}
                  name="dirty"
                  emptyMessage="No fields are dirty"
                />
              </CollapsibleSection>

              <CollapsibleSection title="Errors">
                <JsonSection
                  data={form.errors}
                  name="errors"
                  emptyMessage="No validation errors"
                />
              </CollapsibleSection>

              <CollapsibleSection title="Form State">
                <JsonSection
                  data={formState}
                  name="state"
                  emptyMessage="No form state provided"
                />
              </CollapsibleSection>
              <CollapsibleSection title={`Actions`} defaultOpened={true}>
                <Button size="sm" onClick={() => form.validate()} mb="xs">
                  Validate
                </Button>
              </CollapsibleSection>
            </ScrollAreaAutosize>
          </Paper>
        )}
        <Flex justify="flex-end">
          <ActionIcon onClick={() => setOpen(!open)} variant="filled">
            <IconForms />
          </ActionIcon>
        </Flex>
      </>
    </Wrapper>
  );
}
