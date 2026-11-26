import Sidebar from '../platformConfig/components/Sidebar';
import AuditLogTable from './components/auditLogTable';

const AuditLog = () => {
  return (
    <Sidebar>
      <AuditLogTable />
    </Sidebar>
  );
};

export default AuditLog;
