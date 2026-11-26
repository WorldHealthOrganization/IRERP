import AuthHeader from '@/layouts/auth/Header';
import { RootState } from '@/redux/store';
import {
  bankDetailsSchema,
  educationAndExpertiseSchema,
  personalInformationSchema,
  professionalInformationSchema,
} from '@/validations/user.validation';
import { useUserQuery } from '@hooks/useUserQuery';
import cax from '@libs/cax';
import { Button, Group, Text } from '@mantine/core';
import { createFormActions } from '@mantine/form';
import toastError from '@utils/toastError';
import trycatch from '@utils/trycatch';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { ZodError } from 'zod';
import {
  bankDetailsFormSubmitHandler,
  educationAndExpertiseFormSubmitHandler,
  personalInformationFormValueConverter,
  professionalInformationFormValueConverter,
} from '../utils';

const personalForm = createFormActions('personalInformationForm');
const professionalForm = createFormActions('professionalInformationForm');
const educationAndExpertiseForm = createFormActions(
  'educationAndExpertiseForm',
);
const bankDetailsForm = createFormActions('bankDetailsForm');

export default function EditProfileHeader() {
  const userFormState = useSelector((state: RootState) => state.userForm);
  const hasBankDetails = !!useUserQuery()?.data?.data?.has_bank_details;
  // only touch bank details when the user has some to save or is removing them
  const bankDetailsChanged =
    userFormState?.bankDetails?.add_bank_details || hasBankDetails;
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  async function handleSaveUserInformation() {
    setLoading(true);
    const [_, error] = await trycatch(async () => {
      personalInformationSchema({}).parse(userFormState?.personalInformation);
      professionalInformationSchema.parse(
        userFormState?.professionalInformation,
      );
      educationAndExpertiseSchema.parse(userFormState?.educationAndExpertise);
      bankDetailsSchema.parse(userFormState?.bankDetails);
      await personalInformationFormValueConverter(
        userFormState?.personalInformation,
      ).then(async (body) => {
        await cax().post('/profiles/info/', body);
      });
      await professionalInformationFormValueConverter(
        userFormState?.professionalInformation,
      ).then(async (body) => {
        await cax().post('/profiles/institutions/', body);
      });
      await cax().post('/profiles/info/', {
        previous_experience:
          userFormState?.professionalInformation?.previous_experience || '',
      });
      const error = await educationAndExpertiseFormSubmitHandler({
        data: userFormState?.educationAndExpertise,
      });
      if (error) throw error;
      if (bankDetailsChanged) {
        await bankDetailsFormSubmitHandler(userFormState.bankDetails);
      }
    });
    if (error) {
      if (error instanceof ZodError) {
        JSON.parse(error?.message)?.forEach(
          (err: {
            code: string;
            expected: string;
            received: string;
            path: string[];
            message: string;
          }) => {
            personalForm?.setFieldError(err?.path?.join('.'), err?.message);
            professionalForm?.setFieldError(err?.path?.join('.'), err?.message);
            educationAndExpertiseForm?.setFieldError(
              err?.path?.join('.'),
              err?.message,
            );
            bankDetailsForm?.setFieldError(err?.path?.join('.'), err?.message);
            toastError({
              error: err?.message,
            });
          },
        );
      }
    } else {
      navigate('/auth/user/profile');
    }
    setLoading(false);
  }

  return (
    <>
      <AuthHeader
        leftSection={<Group />}
        midSection={
          <Group justify="center">
            <Text size="lg" fw={600}>
              Edit Profile
            </Text>
          </Group>
        }
        rightSection={
          <Group>
            <Button variant="outline" component={Link} to="/auth/user/profile">
              Discard
            </Button>
            <Button loading={loading} onClick={handleSaveUserInformation}>
              Save Changes
            </Button>
          </Group>
        }
      />
    </>
  );
}
