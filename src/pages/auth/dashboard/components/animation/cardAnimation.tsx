import { Paper, ScrollArea, Stack } from '@mantine/core';
import { motion } from 'framer-motion';

export default function SimpleScrollList({
  items,
}: {
  items: React.ReactNode[];
}) {
  return (
    <Paper p={'xs'}>
      <ScrollArea
        h={210}
        type="auto"
        offsetScrollbars
        scrollbarSize={12}
        style={{ paddingRight: 4, overflow: 'auto' }}
      >
        <Stack gap={10}>
          {items.map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.4 }}
              transition={{ duration: 0.35 }}
            >
              {item}
            </motion.div>
          ))}
        </Stack>
      </ScrollArea>
    </Paper>
  );
}
