import { RouterProvider } from 'react-router-dom';
import { adminRouter } from './routes';
import { AppProvider } from '../context/AppContext';
import { Toaster } from '../components/ui/toast';

export default function AdminApp() {
  return (
    <AppProvider>
      <RouterProvider router={adminRouter} />
      <Toaster position="top-center" />
    </AppProvider>
  );
}
