import { RouterProvider } from 'react-router';
import GlobalProviders from './contexts/GlobalProviders';
import router from './router';

function App() {
  return (
    <GlobalProviders>
      <RouterProvider router={router} />
    </GlobalProviders>
  );
}

export default App;
