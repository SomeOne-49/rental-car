import { useState, useEffect } from 'react';
import { EmployeeDto } from '@/api/employees';
import { FormattedMessage } from 'react-intl';
import EmployeeCard from './EmployeeCard';
import { useGetEmployeesByUserId } from '@/api/hooks';
import { useCurrentUser } from '@/auth';

type EmployeesCardsViewProps = {
  searchQuery: string;
  refetchStats: () => void;
  onEmployeeDeleted?: () => void;
};

export default function EmployeesCardsView({
  searchQuery,
  refetchStats,
  onEmployeeDeleted
}: EmployeesCardsViewProps) {
  const { data: currentUser } = useCurrentUser();
  const { data: employees, isLoading, refetch } = useGetEmployeesByUserId(currentUser?.id);
  const [filteredEmployees, setFilteredEmployees] = useState<EmployeeDto[]>([]);
  const [displayedEmployees, setDisplayedEmployees] = useState<EmployeeDto[]>([]);
  const [pageSize] = useState(12);
  const [currentPage, setCurrentPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  // Filter employees based on search query
  useEffect(() => {
    if (!employees) {
      setFilteredEmployees([]);
      return;
    }

    if (!searchQuery) {
      setFilteredEmployees(employees);
    } else {
      const filtered = employees.filter(
        (employee) =>
          employee.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          employee.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          employee.phone?.includes(searchQuery)
      );
      setFilteredEmployees(filtered);
    }
  }, [employees, searchQuery]);

  // Reset pagination when search changes
  useEffect(() => {
    setCurrentPage(0);
    setHasMore(true);
  }, [searchQuery]);

  // Update displayed employees when filteredEmployees or currentPage changes
  useEffect(() => {
    const startIndex = 0;
    const endIndex = (currentPage + 1) * pageSize;
    const newDisplayed = filteredEmployees.slice(startIndex, endIndex);

    setDisplayedEmployees(newDisplayed);
    setHasMore(endIndex < filteredEmployees.length);
  }, [filteredEmployees, currentPage, pageSize]);

  const loadMore = () => {
    if (!isLoading && hasMore) {
      setCurrentPage((prev) => prev + 1);
    }
  };

  const handleEmployeeDeleted = () => {
    refetch();
    refetchStats();
    onEmployeeDeleted?.();
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-10">
        <div>Loading employees...</div>
      </div>
    );
  }

  if (!displayedEmployees.length && !isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-10">
        <div className="text-gray-500 mb-4">
          <FormattedMessage id="EMPLOYEE.LIST.NO_EMPLOYEES" defaultMessage="No employees found" />
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {displayedEmployees.map((employee) => (
          <EmployeeCard
            key={employee.id}
            employee={employee}
            onEmployeeDeleted={handleEmployeeDeleted}
          />
        ))}
      </div>

      {hasMore && (
        <div className="flex justify-center mt-8">
          <button
            onClick={loadMore}
            disabled={isLoading}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {isLoading ? (
              <FormattedMessage id="COMMON.LOADING" defaultMessage="Loading..." />
            ) : (
              <FormattedMessage id="COMMON.LOAD_MORE" defaultMessage="Load More" />
            )}
          </button>
        </div>
      )}
    </div>
  );
}
