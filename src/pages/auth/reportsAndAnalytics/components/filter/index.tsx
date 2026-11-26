import { DropdownType } from '@/interface/dropdown.interface';
import FormElements from '@components/Form/Elements';
import { FormValues } from '@hocs/withForm/devTools/FormValues';
import {
  ActionIcon,
  Box,
  Button,
  Card,
  Divider,
  Flex,
  Group,
  rem,
  SimpleGrid,
  Stack,
  Text,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { allProtocolsFilters } from '@pages/auth/reportsAndAnalytics/data/reports';
import { IconFilterOff, IconX } from '@tabler/icons-react';
import dayjs from 'dayjs';
import { useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import useReportFilters from '../../hooks/useReportFilters';
import useReportIrcAdmin from '../../hooks/useReportIrcAdmin';
import { REPORTFILTERS, ReportParams } from '../../reports.interface';
import DropdownFilter from './dropdownFilter';
import IrcFilter from './ircFilter';
import PaymentFilter from './paymentFilter';
import { checkFilter } from './reportFilter.utils';
import RequestTypeFilter from './requestType';
import ReviewTypeFilter from './reviewTypeFilter';
import SponsorFilter from './sponsorFilter';
import StatusFilter from './statusFIlter';
import StudyTypeFilter from './studyTypeFilter';

export interface FiltersProps {
  closeDrawer?: () => void;
  variant?: 'drawer' | 'inline';
}

export default function Filters({
  closeDrawer,
  variant = 'drawer',
}: FiltersProps) {
  const { reportType } = useParams<ReportParams>();
  const { filters, setFilters, resetFilters, isSyncingFromUrl } =
    useReportFilters();
  const { isIrcAdmin } = useReportIrcAdmin();

  const form = useForm<typeof allProtocolsFilters>({
    initialValues: allProtocolsFilters,
    mode: 'controlled',
    onValuesChange: (values) => {
      // Don't update URL if we're syncing from URL
      if (isSyncingFromUrl.current) return;

      const currentDateType = values.date_type;
      if (currentDateType !== prevDateTypeRef.current) {
        values.from_date = null;
        values.to_date = null;
        prevDateTypeRef.current = currentDateType;
      }

      // @ts-expect-error fix-later
      values.from_date = values.from_date
        ? dayjs(values.from_date).format('YYYY-MM-DD')
        : null;
      // @ts-expect-error fix-later
      values.to_date = values.to_date
        ? dayjs(values.to_date).format('YYYY-MM-DD')
        : null;
      setFilters(values);
    },
  });

  const prevDateTypeRef = useRef(form.getValues().date_type);

  // Handle reset: clear URL params, form will sync automatically via useEffect
  const handleResetFilters = () => {
    resetFilters();
  };

  // Sync form values when filters change from external sources (e.g., URL changes)
  useEffect(() => {
    isSyncingFromUrl.current = true;

    const mergedFilters = {
      ...allProtocolsFilters,
      ...filters,
    } as typeof allProtocolsFilters;

    form.setValues(mergedFilters);
    form.resetDirty(mergedFilters);
    prevDateTypeRef.current = mergedFilters.date_type;

    // Reset the flag after a microtask to allow the form update to complete
    Promise.resolve().then(() => {
      isSyncingFromUrl.current = false;
    });
  }, [filters]);

  const isInline = variant === 'inline';

  const DATE_TYPE_LABELS: Record<string, string> = {
    submission_date: 'Submission Date',
    approval_date: 'Approval Date',
    rejected_date: 'Rejected Date',
    withdrawn_date: 'Withdrawn Date',
    completed_date: 'Completed Date',
  };

  const dateTypeValue = form.getValues().date_type as string | undefined;
  const dateTypeLabel = dateTypeValue
    ? DATE_TYPE_LABELS[dateTypeValue] || ''
    : '';
  const fromLabel = dateTypeLabel ? `From ${dateTypeLabel}` : 'From Date';
  const toLabel = dateTypeLabel ? `To ${dateTypeLabel}` : 'To Date';

  // Helper render for groups
  const renderGroup = (
    title: string,
    show: boolean,
    children: React.ReactNode,
  ) => {
    if (!show) return null;
    if (isInline) {
      return <>{children}</>;
    }
    return (
      <>
        <Stack gap="xs">
          <Text size="xs" fw={600} tt="uppercase" c="dimmed">
            {title}
          </Text>
          {children}
        </Stack>
        <Divider />
      </>
    );
  };

  const formFields = (
    <>
      {/* Date */}
      {(checkFilter(reportType, REPORTFILTERS.DATETYPE) ||
        checkFilter(reportType, REPORTFILTERS.FROM_DATE) ||
        checkFilter(reportType, REPORTFILTERS.TO_DATE)) && (
        <>
          {renderGroup(
            'Date',
            true,
            <>
              {checkFilter(reportType, REPORTFILTERS.DATETYPE) && (
                <Stack gap={4}>
                  <FormElements
                    type="select"
                    label="Date Type"
                    placeholder="Select Date Type"
                    size={isInline ? 'sm' : 'md'}
                    clearable
                    data={[
                      { value: 'submission_date', label: 'Submission Date' },
                      { value: 'approval_date', label: 'Approval Date' },
                      { value: 'rejected_date', label: 'Rejected Date' },
                      { value: 'withdrawn_date', label: 'Withdrawn Date' },
                      { value: 'completed_date', label: 'Completed Date' },
                    ]}
                    {...form.getInputProps(REPORTFILTERS.DATETYPE)}
                  />
                  {dateTypeLabel && (
                    <Text size="xs" c="dimmed">
                      Date range applies to: <b>{dateTypeLabel}</b>
                    </Text>
                  )}
                </Stack>
              )}
              {(checkFilter(reportType, REPORTFILTERS.FROM_DATE) ||
                checkFilter(reportType, REPORTFILTERS.TO_DATE)) && (
                <Group grow gap="sm" align="start">
                  {checkFilter(reportType, REPORTFILTERS.FROM_DATE) && (
                    <FormElements
                      type="date-picker"
                      label={fromLabel}
                      placeholder="Start date"
                      size={isInline ? 'sm' : 'md'}
                      clearable
                      displayPlaceholderForcefully
                      {...form.getInputProps(REPORTFILTERS.FROM_DATE)}
                    />
                  )}
                  {checkFilter(reportType, REPORTFILTERS.TO_DATE) && (
                    <FormElements
                      type="date-picker"
                      label={toLabel}
                      placeholder="End date"
                      minDate={
                        form.getValues().from_date
                          ? dayjs(form.getValues().from_date).toDate()
                          : undefined
                      }
                      size={isInline ? 'sm' : 'md'}
                      clearable
                      displayPlaceholderForcefully
                      {...form.getInputProps(REPORTFILTERS.TO_DATE)}
                    />
                  )}
                </Group>
              )}
            </>,
          )}
        </>
      )}

      {/* IRC Name */}
      {renderGroup(
        'IRC Name',
        checkFilter(reportType, REPORTFILTERS.IRCNAME) && !isIrcAdmin,
        <IrcFilter
          isInline={isInline}
          id={REPORTFILTERS.IRCNAME}
          label="IRC Name"
          form={form}
        />,
      )}

      {/* Year */}
      {renderGroup(
        'Year',
        checkFilter(reportType, REPORTFILTERS.YEAR),
        <FormElements
          label="Year"
          placeholder="Select Year"
          type="year-picker"
          textInputProps={{
            size: isInline ? 'sm' : 'md',
          }}
          {...form.getInputProps(REPORTFILTERS.YEAR)}
        />,
      )}

      {/* Protocol Status */}
      {renderGroup(
        'Protocol Status',
        checkFilter(reportType, REPORTFILTERS.STATUS),

        <StatusFilter form={form} isInline={isInline} />,
      )}

      {/* IRC Filters */}
      {renderGroup(
        'IRC',
        checkFilter(reportType, REPORTFILTERS.ASSIGNEDIRC) ||
          checkFilter(reportType, REPORTFILTERS.SITEIRCS),
        <>
          {checkFilter(reportType, REPORTFILTERS.ASSIGNEDIRC) && (
            <IrcFilter
              id={REPORTFILTERS.ASSIGNEDIRC}
              label="Assigned IRC"
              form={form}
              isInline={isInline}
            />
          )}
          {checkFilter(reportType, REPORTFILTERS.SITEIRCS) && (
            <IrcFilter
              id={REPORTFILTERS.SITEIRCS}
              label="Site IRC"
              form={form}
            />
          )}
        </>,
      )}

      {/* Study Type */}
      {renderGroup(
        'Study Type',
        checkFilter(reportType, REPORTFILTERS.STUDYTYPE),

        <StudyTypeFilter form={form} />,
      )}

      {/* Research Classification */}
      {renderGroup(
        'Research Classification',
        checkFilter(reportType, REPORTFILTERS.RESEARCHDOMAIN) ||
          checkFilter(reportType, REPORTFILTERS.RESEARCHAREA),
        <>
          {checkFilter(reportType, REPORTFILTERS.RESEARCHDOMAIN) && (
            <DropdownFilter
              id={REPORTFILTERS.RESEARCHDOMAIN}
              type={DropdownType.RESEARCH_DOMAIN}
              form={form}
              label="Research Domain"
              placeholder="Select Domain"
              isInline={isInline}
            />
          )}
          {checkFilter(reportType, REPORTFILTERS.RESEARCHAREA) && (
            <DropdownFilter
              id={REPORTFILTERS.RESEARCHAREA}
              type={DropdownType.RESEARCH_AREA}
              form={form}
              label="Research Area"
              placeholder="Select Area"
              isInline={isInline}
            />
          )}
        </>,
      )}

      {/* Review and Request Type */}
      {renderGroup(
        'Review & Request',
        checkFilter(reportType, REPORTFILTERS.REVIEWTYPE) ||
          checkFilter(reportType, REPORTFILTERS.REQUESTTYPE),
        <>
          {checkFilter(reportType, REPORTFILTERS.REVIEWTYPE) && (
            <ReviewTypeFilter form={form} />
          )}
          {checkFilter(reportType, REPORTFILTERS.REQUESTTYPE) && (
            <RequestTypeFilter form={form} />
          )}
        </>,
      )}

      {/* Funding */}
      {renderGroup(
        'Funding',
        checkFilter(reportType, REPORTFILTERS.SPONSORS) ||
          checkFilter(reportType, REPORTFILTERS.PAYMENTSTATUS),
        <>
          {checkFilter(reportType, REPORTFILTERS.SPONSORS) && (
            <SponsorFilter form={form} />
          )}
          {checkFilter(reportType, REPORTFILTERS.PAYMENTSTATUS) && (
            <PaymentFilter form={form} />
          )}
        </>,
      )}
    </>
  );

  if (isInline) {
    return (
      <Card p="md" bg="gray.0" shadow="none">
        <SimpleGrid cols={4} verticalSpacing="md" spacing="sm">
          {formFields}
          <Box h="full" w="full" pt={rem(32)}>
            <Button
              onClick={handleResetFilters}
              variant="light"
              bg="red.1"
              color="red.7"
              fz="caption_l"
              w={150}
              size="compact"
              leftSection={<IconFilterOff size={16} />}
            >
              Clear Filters
            </Button>
          </Box>
          {/* @ts-expect-error fix-later */}
          <FormValues mode="controlled" form={form} />
        </SimpleGrid>
      </Card>
    );
  }

  return (
    <>
      <Flex justify="space-between" align="center">
        <Text fz="body_l" fw={500}>
          Filters
        </Text>

        {closeDrawer && (
          <ActionIcon
            variant="light"
            size={'xs'}
            radius={'lg'}
            top={'-8px'}
            onClick={closeDrawer}
          >
            <IconX color="gray" />
          </ActionIcon>
        )}
      </Flex>
      <Divider my="xs" />
      <Stack gap="md">
        {formFields}

        <Button
          onClick={handleResetFilters}
          variant="light"
          bg="red.1"
          color="red.7"
          size="sm"
          leftSection={<IconFilterOff size={16} />}
          fullWidth
        >
          Reset All Filters
        </Button>
      </Stack>
      {/* @ts-expect-error fix-later */}
      <FormValues mode="controlled" form={form} />
    </>
  );
}
