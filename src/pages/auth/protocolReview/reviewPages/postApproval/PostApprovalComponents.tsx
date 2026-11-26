import { PROTOCOL_REPORT_CARDS } from '@/constants/protocols';
import { IResponse } from '@/interface/api.interface';
import Translation from '@components/Translation';
import useFetch from '@hooks/useFetch';
import { Card, Divider, Grid, Text, rem } from '@mantine/core';
import React from 'react';
import { useParams } from 'react-router-dom';
import PostApprovalReportCard from './components/PostApprovalReportCard';

interface Stats {
  final_report: number;
  deviation_report: number;
  progress_report: number;
  sae_report: number;
  amendment_report: number;
  monitoring_report: number;
}

export default function PostApprovalComponents() {
  const { id } = useParams();
  const stats = useFetch<'get', IResponse<Stats>>(
    `/protocols/about/${id}/post-approval-stats/`,
    'get',
    {
      enabled: !!id,
    },
  );

  return (
    <Card radius="xxl" bg="white" p={rem(24)}>
      <Text fz="body_m" fw={500}>
        <Translation tkey="postApproval.title" />
      </Text>
      <Divider my="sm" />

      <Grid gutter={rem(16)}>
        {PROTOCOL_REPORT_CARDS.map((item) => (
          <React.Fragment key={item.id}>
            <Grid.Col span={4}>
              <PostApprovalReportCard
                data={item}
                count={stats?.data?.data?.[item.key as keyof Stats] || 0}
              />
            </Grid.Col>
          </React.Fragment>
        ))}
      </Grid>
    </Card>
  );
}
