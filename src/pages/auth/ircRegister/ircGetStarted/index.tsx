import { useAuthLayout } from '@/layouts/auth/auth.layout';
import AuthHeader from '@/layouts/auth/Header';
import { AUTH_DASHBOARD, COMPLETE_REGISTER_IRC } from '@/route-names';
import { TIrcRegisterType } from '@/validations/irc.validation';
import FormElements from '@components/Form/Elements';
import { redinessScoreQueryOption } from '@configs/queries/redinessScoreQueryOption';
import withForm from '@hocs/withForm';
import { PropsWithForm } from '@hocs/withForm/withForm.types';
import { useAppBrandingData } from '@hooks/useAppBrandingData';
import { usePlatformSettings } from '@hooks/useAppSettings';
import { myIrcsQueryOption } from '@hooks/useMyIrcs';
import useTranslation from '@hooks/useTranslation';
import { userProfileQueryOption } from '@hooks/useUserQuery';
import cax from '@libs/cax';
import queryClient from '@libs/queryClient';
import {
  Button,
  Card,
  Container,
  Grid,
  Group,
  Image,
  Radio,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import Footer from '@pages/auth/ircRegister/Footer';
import { IconArrowLeft, IconCheck } from '@tabler/icons-react';
import { createRoutePath } from '@utils/route.utils';
import { useNavigate } from 'react-router-dom';
import IrcOnboard from '../../../../assets/ircSetup/irc-onboard.png';
import IrcRegister from '../../../../assets/ircSetup/irc-register.png';

function IRCSelection({ form }: PropsWithForm<TIrcRegisterType>) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const settings = usePlatformSettings();
  const { brandingData } = useAppBrandingData();

  // const irc = useSelector((state: RootState) => state.irc.myIrc);
  // useEffect(() => {
  //   if (irc && irc?.id) {
  //     navigate(AUTH_DASHBOARD);
  //   }
  // }, [irc?.id, navigate]);

  const options = [
    {
      value: 'register',
      title: settings.settings?.erc_name
        ? t('ircGetStarted.ircRegister.title', {
            IRC: settings.settings?.erc_name,
          })
        : t('ircGetStarted.ircRegister.title', { IRC: 'IRC' }),
      description: settings.settings?.erc_name
        ? t('ircGetStarted.ircRegister.description', {
            IRC: settings.settings?.erc_name,
          })
        : t('ircGetStarted.ircRegister.description', { IRC: 'IRC' }),
      image: IrcRegister,
    },
    {
      value: 'onboard',
      title: settings.settings?.erc_name
        ? t('ircGetStarted.onboardRegister.title', {
            IRC: settings.settings?.erc_name,
          })
        : t('ircGetStarted.onboardRegister.title', { IRC: 'IRC' }),
      description: settings.settings?.erc_name
        ? t('ircGetStarted.onboardRegister.description', {
            IRC: settings.settings?.erc_name,
            NHRC: brandingData?.nhrc_name || 'NHRC',
          })
        : t('ircGetStarted.onboardRegister.description', { IRC: 'IRC' }),
      image: IrcOnboard,
    },
  ];

  useAuthLayout((appshellOption) => {
    if (appshellOption.navbar) {
      appshellOption.navbar.width = 0;
    }
    if (appshellOption.footer) {
      appshellOption.footer.height = 80;
    }
  });

  return (
    <>
      <AuthHeader
        leftSection={
          <Button
            leftSection={<IconArrowLeft size={16} />}
            variant="outline"
            type="button"
            onClick={() => navigate(AUTH_DASHBOARD)}
            fw={500}
          >
            Back to dashboard
          </Button>
        }
      />
      <Container size="md">
        <Card bg={'white'} radius={'xxxl'} my={'xl'} p={'xl'}>
          <Stack align="center" gap="md">
            <Stack w="80%" gap={'sm'} mb={'md'} py={'sm'}>
              <Title ta="center" order={4}>
                What would you like to do?
              </Title>
              <Text ta="center" c="dimmed" fz="body_m">
                Choose the option that best matches your current needs.
                Selecting this will tailor the form fields to your specific
                requirements.
              </Text>
            </Stack>

            <FormElements
              id="irc_register_type"
              type="radiogroup"
              {...form.getInputProps('irc_register_type')}
            >
              <Grid gutter={'sm'} style={{ alignItems: 'stretch' }}>
                {options.map((option) => (
                  <Grid.Col
                    span={6}
                    key={option.value}
                    style={{ display: 'flex' }}
                  >
                    <Radio.Card
                      radius="xl"
                      value={option.value}
                      key={option.value}
                      px={'lg'}
                      pb={'lg'}
                      pt={'xs'}
                      style={
                        option.value === form.values.irc_register_type
                          ? {
                              borderColor: 'blue',
                              borderWidth: 2,
                            }
                          : {}
                      }
                    >
                      <Stack gap={0}>
                        <Group w={'100%'} justify="flex-end">
                          <Radio.Indicator
                            icon={() => (
                              <IconCheck size={16} fontWeight={'lg'} />
                            )}
                            c={'white'}
                            color="blue"
                            opacity={
                              option.value === form.values.irc_register_type
                                ? 1
                                : 0
                            }
                          />
                        </Group>
                        <Stack justify="flex-start">
                          <Group justify="center" w={'100%'}>
                            <Image
                              src={option.image}
                              h={200}
                              alt={option.title}
                              w="auto"
                              fit="contain"
                              data-testid="option-image"
                            />
                          </Group>
                          <Stack gap={0}>
                            <Text
                              fz="body_l"
                              fw={600}
                              mt="md"
                              data-testid="option-title"
                            >
                              {option.title}
                            </Text>
                            <Text fz="body_s" c="dimmed" mt="xs">
                              {option.description}
                            </Text>
                          </Stack>
                        </Stack>
                      </Stack>
                    </Radio.Card>
                  </Grid.Col>
                ))}
              </Grid>
            </FormElements>
          </Stack>
        </Card>
      </Container>
      <Footer
        ircRegisterType={form.getValues().irc_register_type}
        isIrcTypeSelectionPage={true}
      />
    </>
  );
}

export const IrcGetStarted = withForm<TIrcRegisterType>({
  url: '/profiles/',
  mode: 'controlled',
  initialValues: {
    irc_register_type: '',
  },
  submitButton: {
    custom: true,
  },
  customSubmitHandler: async (data, { navigate }) => {
    const ircData = {
      is_new_irc: data?.irc_register_type === 'onboard' ? false : true,
    };
    const irc = await cax().post(`/irc/`, ircData);
    sessionStorage.setItem('IRERP_NEW_IRC', irc?.data?.data?.id);

    if (data.irc_register_type && irc) {
      await queryClient.ensureQueryData(
        redinessScoreQueryOption(irc?.data?.data?.id ?? 'loading'),
      );

      await queryClient.refetchQueries(myIrcsQueryOption());

      await queryClient.invalidateQueries({
        queryKey: userProfileQueryOption().queryKey,
      });

      navigate(
        `../${createRoutePath(
          {
            type: data.irc_register_type,
            step: 'institutional-profile',
          },
          COMPLETE_REGISTER_IRC,
        )}`,
      );
    }
  },
})({ Component: IRCSelection });

export default IrcGetStarted;
