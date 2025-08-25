import { useAuthContext } from '@/auth';
import { LoginForm } from './components/LoginForm';

const ManagerLogin = () => {
  const { loginEmployee } = useAuthContext();

  const handleManagerLogin = async (values: {
    username: string;
    password: string;
    remember: boolean;
    employeeName?: string;
  }) => {
    if (!loginEmployee) {
      throw new Error('Employee login method is not available.');
    }

    await loginEmployee(values.username, values.password, values.employeeName!);
  };

  return <LoginForm showEmployeeName={true} onSubmit={handleManagerLogin} />;
};

export { ManagerLogin };