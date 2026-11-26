import Sidebar from '../platformConfig/components/Sidebar';
import UserManagementTable from './components/userManagementTable';

const UserManagement = () => {
  return (
    <Sidebar>
      <UserManagementTable />
    </Sidebar>
  );
};

export default UserManagement;
