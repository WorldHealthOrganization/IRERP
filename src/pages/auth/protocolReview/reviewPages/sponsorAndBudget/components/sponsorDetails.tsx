import { ISponsorAndBudgetFields } from '@/interface/protocol.interface';
import Translation from '@components/Translation';
import CurrencyAmountView from '@components/ViewComponents/CurrencyAmountView';
import ReduxViewComponent from '@components/ViewComponents/ReduxViewComponent';
import { Grid, rem } from '@mantine/core';

type Sponsor = ISponsorAndBudgetFields;

export default function SponsorDetails({ sponsor }: { sponsor: Sponsor }) {
  return (
    <Grid>
      <Grid.Col span={10}>
        <ReduxViewComponent
          reduxState={sponsor}
          reference="name"
          type="text"
          label={
            <Translation tkey="protocolReview.tabs.sponsorShip.sponsorShip.primarySponsor.name.label" />
          }
        />
      </Grid.Col>

      <Grid.Col span={10}>
        <ReduxViewComponent
          reduxState={sponsor}
          reference="address"
          type="text"
          label={
            <Translation tkey="protocolReview.tabs.sponsorShip.sponsorShip.primarySponsor.address.label" />
          }
        />
      </Grid.Col>

      <Grid.Col span={4}>
        <ReduxViewComponent
          reduxState={sponsor}
          reference="country"
          type="text"
          label={
            <Translation tkey="protocolReview.tabs.sponsorShip.sponsorShip.primarySponsor.country.label" />
          }
        />
      </Grid.Col>

      <Grid.Col span={4}>
        <ReduxViewComponent
          reduxState={sponsor}
          reference="state"
          type="text"
          label={
            <Translation tkey="protocolReview.tabs.sponsorShip.sponsorShip.primarySponsor.state.label" />
          }
        />
      </Grid.Col>
      <Grid.Col span={4}>
        <ReduxViewComponent
          reduxState={sponsor}
          reference="district"
          type="text"
          label={
            <Translation tkey="protocolReview.tabs.sponsorShip.sponsorShip.primarySponsor.district.label" />
          }
        />
      </Grid.Col>

      <Grid.Col span={4} px={rem(16)}>
        <CurrencyAmountView
          // @ts-expect-error fix later
          value={sponsor.estimated_budget.value}
          // @ts-expect-error fix later
          currency={sponsor.estimated_budget_currency.value}
          label={
            <Translation tkey="protocolReview.tabs.sponsorShip.sponsorShip.primarySponsor.budget.label" />
          }
        />
      </Grid.Col>
      <Grid.Col span={4}>
        <ReduxViewComponent
          reduxState={sponsor}
          reference="primary_sponsor_file"
          type="file"
          label={
            <Translation tkey="protocolReview.tabs.sponsorShip.sponsorShip.primarySponsor.sponsorAgreementFile.label" />
          }
        />
      </Grid.Col>
    </Grid>
  );
}
