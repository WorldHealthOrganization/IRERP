import { initialIrcFormState } from '@/redux/initialStates';
import {
  InstitutionalProfile,
  institutionalProfileSchema,
} from '@/validations/irc.validation';
import withForm from '@hocs/withForm';
import { deepCopy } from '@utils/objectUtils';
import { IrcProfileFields } from '../IrcProfile';
import { submitHandler } from '../utils/ircProfile.utils';

const IrcProfileForm = withForm<InstitutionalProfile>({
  url: '',
  mode: 'controlled',
  name: 'ircProfileForm',
  initialValues: deepCopy(initialIrcFormState.ircProfileForm),
  // onValuesChange: (values, _, dispatch) => {
  //   dispatch(setIrcProfileForm(values));
  // },
  validationSchema: ({ params }) => institutionalProfileSchema({ params }),
  submitButton: {
    custom: true,
  },
  customSubmitHandler: submitHandler,
})({ Component: IrcProfileFields });

export default function IrcProfileFormPendingApproval() {
  return <IrcProfileForm />;
}
