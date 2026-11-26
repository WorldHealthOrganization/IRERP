import { ActionIcon, Box } from '@mantine/core';
import { IconDownload } from '@tabler/icons-react';
import { AnimatePresence, motion } from 'framer-motion';
import { ReactNode, useCallback, useEffect, useState } from 'react';

interface PopupWrapperProps {
  children: ReactNode;
  contentSrc: string;
  fileName?: string;
  contentStyle?: React.CSSProperties;
}

const PopupWrapper = ({
  children,
  contentSrc,
  fileName,
  contentStyle,
}: PopupWrapperProps) => {
  const [active, setActive] = useState(false);

  const handleClose = useCallback(() => {
    setActive(false);
  }, []);

  const handleBackdropClick = useCallback(
    (e: React.MouseEvent) => {
      if (e.target === e.currentTarget) {
        handleClose();
      }
    },
    [handleClose],
  );
  useEffect(() => {
    if (!active) return;

    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [active, handleClose]);

  return (
    <>
      <Box
        style={{ cursor: 'pointer' }}
        onClick={() => setActive(true)}
        display="inline-block"
      >
        {children}
      </Box>

      <AnimatePresence>
        {active && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleBackdropClick}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0, 0, 0, 0.821)',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              zIndex: 1000,
            }}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 20 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ActionIcon
                component="a"
                href={contentSrc}
                download={fileName || true}
                pos="absolute"
                top={16}
                right={16}
                size="lg"
                title="Download"
                aria-label={`Download ${fileName || 'image'}`}
              >
                <IconDownload size={18} />
              </ActionIcon>
              <img
                src={contentSrc}
                alt="Preview"
                style={{
                  objectFit: 'contain',
                  width: '800px',
                  height: '800px',
                  borderRadius: 12,
                  maxWidth: '90vw',
                  maxHeight: '90vh',
                  ...contentStyle,
                }}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default PopupWrapper;
