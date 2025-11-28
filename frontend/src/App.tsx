import { RouterProvider } from 'react-router-dom';
import { router } from './utils/routes';
import { AppProvider } from './context/AppContext';
import { Toaster } from './components/ui/toast';

export default function App() {
  return (
    <AppProvider>
      <RouterProvider router={router} />
      <Toaster position="top-center" />
    </AppProvider>
  );
}