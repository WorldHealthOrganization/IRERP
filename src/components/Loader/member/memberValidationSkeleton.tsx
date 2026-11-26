import { Grid, Paper, Skeleton } from '@mantine/core';

const MemberValidationSkeleton = () => {
  return (
    <>
      <Paper withBorder data-testid="member-validation-skeleton">
        <Grid p="sm">
          {Array.from({ length: 6 }).map((_, index) => (
            <Grid.Col span={4} key={index}>
              <Skeleton width={200} h={20} data-testid="skeleton-loader" />
            </Grid.Col>
          ))}
        </Grid>
      </Paper>
    </>
  );
};

export default MemberValidationSkeleton;
