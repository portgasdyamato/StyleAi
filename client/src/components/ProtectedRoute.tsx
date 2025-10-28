import { useLocation } from 'wouter';
import { useQuery } from '@tanstack/react-query';

interface ProtectedRouteProps {
  children: React.ReactNode;
  redirectTo?: string;
}

export function ProtectedRoute({ children, redirectTo = '/login' }: ProtectedRouteProps) {
  const { data: authData, isLoading } = useQuery<{ user: any }>({
    queryKey: ['/api/auth/user'],
    retry: false,
  });

  if (isLoading) {
    return <div>Loading...</div>;
  }

  const [, setLocation] = useLocation();

  if (!authData?.user) {
    setLocation(redirectTo);
    return null;
  }

  return <>{children}</>;
}