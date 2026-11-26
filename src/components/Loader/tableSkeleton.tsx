import { Skeleton } from '@mantine/core';
import { Column } from '@tanstack/react-table';
import React from 'react';

interface SkeletonRow {
  id: number;
}

interface TableSkeletonProps {
  columns: Column<undefined>[];
}

const TableSkeleton: React.FC<TableSkeletonProps> = ({ columns }) => {
  const SKELETON_ROWS: SkeletonRow[] = Array.from(
    { length: 7 },
    (_, index) => ({
      id: index,
    }),
  );

  return (
    <div className="p-2">
      {SKELETON_ROWS.map((row) => (
        <div
          key={row.id}
          className={`grid gap-2 p-2 border-b border-gray-200 hover:bg-gray-50 transition-colors duration-200`}
          style={{
            gridTemplateColumns: `repeat(${columns.length}, minmax(100px, 1fr))`,
          }}
        >
          {columns.map((_, colIndex) => (
            <div key={`${row.id}-${colIndex}`} className="px-2 flex">
              <Skeleton height={20} width={110} radius="xl" />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
};

export default TableSkeleton;
