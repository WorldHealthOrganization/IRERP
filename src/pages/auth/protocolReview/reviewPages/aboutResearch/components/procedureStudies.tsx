import { selectProtocolReview } from '@/redux/slices/protocol.slice';
import Translation from '@components/Translation';
import ReduxViewComponent from '@components/ViewComponents/ReduxViewComponent';
import { useSelector } from 'react-redux';

export default function ProcedureStudies() {
  const { about } = useSelector(selectProtocolReview);
  return (
    <>
      <ReduxViewComponent
        reference="procedure_coding"
        reduxState={about}
        type="multi-badge"
        label={<Translation tkey="protocolFields.procedureStudies.label" />}
      />
    </>
  );
}
