import { Container } from '@/components/container';
import { EmployeePage } from './EmployeePage';
import { ExportLoadingProvider } from '../reports/context/ExportLoadingContext.tsx';

const Employees = () => {
  return (
    <ExportLoadingProvider>
      <Container className="h-full">
        <EmployeePage />
      </Container>
    </ExportLoadingProvider>
  );
};

export { Employees };