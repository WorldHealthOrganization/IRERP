import { ActionIcon, Flex, Group, Text } from '@mantine/core';
import { IconArrowLeft, IconArrowRight } from '@tabler/icons-react';

interface IPagination {
  totalPages: number;
  activePage: number;
  setPage: (page: number) => void;
  nextPage: () => void;
  prevPage: () => void;
  getCanNextPage: () => boolean;
  getCanPrevPage: () => boolean;
}

export default function Pagination({
  totalPages,
  activePage,
  setPage,
  nextPage,
  prevPage,
  getCanNextPage,
  getCanPrevPage,
}: IPagination) {
  return (
    <Flex gap="md" align="center" justify="center" py="xs">
      <Group gap="sm">
        <ActionIcon
          fz="caption_l"
          variant="transparent"
          c={getCanPrevPage() ? 'var(--mantine-primary-color-6)' : 'dimmed'}
          onClick={prevPage}
          disabled={!getCanPrevPage()}
          style={{
            cursor: getCanPrevPage() ? 'pointer' : 'not-allowed',
          }}
          classNames={{
            root: 'disabled:bg-transparent',
          }}
          aria-label="Previous page"
        >
          <IconArrowLeft />
        </ActionIcon>
        {activePage > 1 && (
          <>
            <ActionIcon
              fz="caption_l"
              variant="transparent"
              c="dimmed"
              className="cursor-pointer"
              onClick={() => setPage(0)}
            >
              1
            </ActionIcon>
            <Text>...</Text>
          </>
        )}
        {Array.from({ length: 3 }, (_, i) => i + activePage - 1).map((p) => {
          if (p < 0) return;
          if (p > totalPages - 1) return;
          return (
            <ActionIcon
              fz="caption_l"
              key={p}
              variant={activePage === p ? 'light' : 'transparent'}
              radius="sm"
              className="cursor-pointer"
              color={
                activePage === p ? 'var(--mantine-color-gray-6)' : 'dimmed'
              }
              c={activePage === p ? 'var(--mantine-primary-color-6)' : 'dimmed'}
              onClick={() => setPage(p)}
            >
              {p + 1}
            </ActionIcon>
          );
        })}
        {totalPages - activePage > 2 && (
          <>
            <Text>...</Text>
            <ActionIcon
              fz="caption_l"
              variant="transparent"
              c="dimmed"
              className="cursor-pointer"
              onClick={() => setPage(totalPages - 1)}
            >
              {totalPages}
            </ActionIcon>
          </>
        )}

        <ActionIcon
          fz="caption_l"
          variant="transparent"
          c={getCanNextPage() ? 'var(--mantine-primary-color-6)' : 'dimmed'}
          onClick={nextPage}
          disabled={!getCanNextPage()}
          style={{
            cursor: getCanNextPage() ? 'pointer' : 'not-allowed',
          }}
          classNames={{
            root: 'disabled:bg-transparent',
          }}
          aria-label="Next page"
        >
          <IconArrowRight />
        </ActionIcon>
      </Group>
    </Flex>
  );
}
