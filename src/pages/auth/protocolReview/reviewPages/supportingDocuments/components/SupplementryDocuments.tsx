import { selectProtocolReview } from '@/redux/slices/protocol.slice';
import ReduxViewComponent from '@components/ViewComponents/ReduxViewComponent';
import ReduxViewGroupComponent from '@components/ViewComponents/ReduxViewGroupComponent';
import useTranslation from '@hooks/useTranslation';
import { Card, rem, Stack, Text } from '@mantine/core';
import { useSelector } from 'react-redux';

export default function SupplementryDocuments() {
  const { t } = useTranslation();
  const { supporting_documents } = useSelector(selectProtocolReview);

  return (
    <>
      <ReduxViewGroupComponent
        label={
          <Text fz="body_s" fw={500}>
            {t(
              'protocolReview.tabs.supportingDocuments.supplementryDocuments.title',
            )}
          </Text>
        }
        reference="supporting_documents"
        reduxState={supporting_documents}
      >
        <Stack gap={rem(16)}>
          {supporting_documents?.documents?.value?.map((doc, i) => (
            <Card radius="lg" bg="gray.0" key={i} p={0}>
              {doc?.not_applicable?.value ? (
                <ReduxViewComponent
                  type="text"
                  reference="description"
                  reduxState={doc}
                  label={doc?.label?.value || '-'}
                />
              ) : (
                <ReduxViewComponent
                  type="file"
                  reduxState={doc}
                  reference="files"
                  label={doc?.label?.value || '-'}
                />
              )}
            </Card>
          ))}
        </Stack>
      </ReduxViewGroupComponent>
    </>
  );
}
