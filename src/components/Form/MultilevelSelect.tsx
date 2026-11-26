import {
  Box,
  Center,
  InputWrapper,
  InputWrapperProps,
  Loader,
  Popover,
  rem,
  ScrollAreaAutosize,
  TagsInput,
  TagsInputProps,
} from '@mantine/core';
import { useDebouncedValue, useDisclosure } from '@mantine/hooks';
import { IconChevronDown, IconChevronRight } from '@tabler/icons-react';
import Tree, { TreeProps } from 'rc-tree';
import 'rc-tree/assets/index.css';
import { DataNode } from 'rc-tree/lib/interface';
import { memo, useCallback, useMemo, useState } from 'react';

export type MultiLevelSelectProps = Prettify<
  InputWrapperProps & {
    data: DataNode[];
    placeholder?: string;
    loading?: boolean;
    tagsInputProps?: TagsInputProps;
  } & {
    onChange: (value: string[]) => void;
    value: string[];
  }
>;

function flattenedTree(data: DataNode[]): DataNode[] {
  return data.reduce((acc, node) => {
    if (node.children) {
      return [...acc, node, ...flattenedTree(node.children)];
    }
    return [...acc, node];
  }, [] as DataNode[]);
}

function filterTreeData(
  nodes: DataNode[],
  search: string,
): [DataNode[], React.Key[]] {
  const matchedKeys: React.Key[] = [];

  function filter(nodes: DataNode[]): DataNode[] {
    return nodes
      .map((node) => {
        const titleStr =
          typeof node.title === 'string' ? node.title : String(node.title);
        const isMatch = titleStr.toLowerCase().includes(search.toLowerCase());

        if (node.children) {
          const filteredChildren = filter(node.children);
          if (isMatch || filteredChildren.length > 0) {
            if (isMatch) matchedKeys.push(node.key);
            return {
              ...node,
              children: filteredChildren,
            };
          }
        } else if (isMatch) {
          matchedKeys.push(node.key);
          return node;
        }

        return null;
      })
      .filter(Boolean) as DataNode[];
  }

  return [filter(nodes), matchedKeys];
}

function MultiLevelSelect({
  data,
  placeholder,
  loading = false,
  onChange,
  value = [],
  ...rest
}: MultiLevelSelectProps) {
  const [opened, { open, toggle }] = useDisclosure(false);
  const [expandedKeys, setExpandedKeys] = useState<React.Key[]>([]);
  const [search, setSearch] = useState('');
  const [debouncedSearch] = useDebouncedValue(search, 300);

  const flattened = useMemo(() => flattenedTree(data), [data]);

  const selectedValues = useMemo(() => {
    return flattened.filter((v) => value.map(String).includes(String(v.key)));
  }, [flattened, value]);

  const onExpand: TreeProps['onExpand'] = (keys) => {
    setExpandedKeys(keys);
  };

  // ? This will be removed if the function below is backward compatible
  // const onCheck: TreeProps['onCheck'] = (_, info) => {
  //   const newChecked = info.checkedNodes.map((node) => String(node.key));
  //   const uniqueChecked = Array.from(new Set([...value, ...newChecked]));
  //   onChange(uniqueChecked);
  // };
  const onCheck: TreeProps['onCheck'] = (checkedKeysValue, _info) => {
    const newCheckedKeys = Array.isArray(checkedKeysValue)
      ? checkedKeysValue
      : checkedKeysValue.checked || [];

    const stringCheckedKeys = newCheckedKeys.map((key) => String(key));
    onChange(stringCheckedKeys);
    setSearch('');
  };

  const Switcher: TreeProps['switcherIcon'] = ({ expanded, isLeaf }) => {
    if (isLeaf) return null;
    if (expanded) {
      return <IconChevronDown size={16} />;
    }
    return <IconChevronRight size={16} />;
  };

  const [filteredData, matchedKeys] = useMemo(() => {
    if (!debouncedSearch) return [data, []];
    return filterTreeData(data, debouncedSearch);
  }, [data, debouncedSearch]);

  const autoExpandedKeys = search ? matchedKeys : expandedKeys;

  const onRemove: TagsInputProps['onRemove'] = useCallback(
    (tag: string) => {
      const removed = flattened.find(
        (v) => (typeof v.title === 'string' ? v.title : String(v.key)) === tag,
      );
      if (removed) {
        onChange(value.filter((k) => String(k) !== String(removed.key)));
      }
    },
    [data, value, flattened],
  );

  return (
    <InputWrapper
      display="block"
      onClick={open}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') open();
      }}
      role="button"
      {...rest}
    >
      <Popover
        width="target"
        trapFocus
        transitionProps={{ duration: 0 }}
        opened={opened}
        onChange={toggle}
        closeOnClickOutside
        offset={8}
      >
        <Popover.Target>
          <Box onClickCapture={open}>
            <TagsInput
              readOnly={loading}
              acceptValueOnBlur={false}
              size="md"
              w="100%"
              placeholder={placeholder}
              value={selectedValues.map((v) =>
                typeof v.title === 'string' ? v.title : String(v.key),
              )}
              searchValue={search}
              onSearchChange={setSearch}
              onRemove={onRemove}
              onClear={() => onChange([])}
              {...rest.tagsInputProps}
            />
          </Box>
        </Popover.Target>
        <Popover.Dropdown>
          <ScrollAreaAutosize py="md" mah={rem(400)}>
            {loading ? (
              <Center>
                <Loader size="sm" />
              </Center>
            ) : data.length > 0 ? (
              <Tree
                className="myCls"
                showIcon={false}
                showLine
                checkable
                selectable={false}
                checkStrictly
                onCheck={onCheck}
                checkedKeys={selectedValues.map((v) => String(v.key))}
                switcherIcon={Switcher}
                treeData={filteredData}
                expandedKeys={autoExpandedKeys}
                onExpand={onExpand}
                expandAction="click"
                autoExpandParent
              />
            ) : (
              <div>No Data Found</div>
            )}
          </ScrollAreaAutosize>
        </Popover.Dropdown>
      </Popover>
    </InputWrapper>
  );
}

export default memo(MultiLevelSelect);
