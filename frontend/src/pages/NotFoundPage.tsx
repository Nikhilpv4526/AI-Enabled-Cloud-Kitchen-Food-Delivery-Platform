import { useNavigate } from 'react-router';
import { Button } from '../components/ui/button';

export function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="text-center">
        <h1 className="text-gray-900 mb-4">404 - Page Not Found</h1>
        <p className="text-gray-600 mb-6">The page you're looking for doesn't exist.</p>
        <Button onClick={() => navigate('/')} className="bg-orange-500 hover:bg-orange-600">
          Go Home
        </Button>
      </div>
    </div>
  );
}
