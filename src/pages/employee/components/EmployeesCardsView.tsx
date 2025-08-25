import React, { useState, useCallback } from 'react';
import { EmployeeDto } from '@/api/employees';
import { TDataGridRequestParams, useDataGrid } from '@/components';
import { getEmployees } from '@/api/employees';
import { FormattedMessage } from 'react-intl';
import EmployeeCard from './EmployeeCard';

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
  const [employees, setEmployees] = useState<EmployeeDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [pageIndex, setPageIndex] = useState(0);

  const fetchEmployeesData = useCallback(async () => {
    if (loading) return;
    
    setLoading(true);
    try {
      const params: TDataGridRequestParams = {
        pageIndex,
        pageSize: 12,
        sorting: [{ id: 'fullName', desc: false }],
        filters: searchQuery ? [{ id: 'search', value: searchQuery }] : []
      };

      const result = await getEmployees(params);
      
      if (pageIndex === 0) {
        setEmployees(result.data);
      } else {
        setEmployees(prev => [...prev, ...result.data]);
      }
      
      setHasMore(result.data.length === params.pageSize);
    } catch (error) {
      console.error('Error fetching employees:', error);
    } finally {
      setLoading(false);
    }
  }, [pageIndex, searchQuery, loading]);

  // Reset when search changes
  React.useEffect(() => {
    setEmployees([]);
    setPageIndex(0);
    setHasMore(true);
  }, [searchQuery]);

  // Fetch data when pageIndex or searchQuery changes
  React.useEffect(() => {
    fetchEmployeesData();
  }, [fetchEmployeesData]);

  const loadMore = () => {
    if (!loading && hasMore) {
      setPageIndex(prev => prev + 1);
    }
  };

  const handleEmployeeDeleted = () => {
    refetchStats();
    onEmployeeDeleted?.();
    // Refresh the current view
    setEmployees([]);
    setPageIndex(0);
    setHasMore(true);
  };

  if (employees.length === 0 && !loading) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">
          <FormattedMessage id="EMPLOYEE.LIST.NO_EMPLOYEES" />
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {employees.map((employee) => (
        <EmployeeCard
          key={employee.id}
          employee={employee}
          onEmployeeDeleted={handleEmployeeDeleted}
        />
      ))}
      
      {loading && (
        <div className="col-span-full text-center py-4">
          <FormattedMessage id="COMMON.LOADING" />
        </div>
      )}
      
      {hasMore && !loading && (
        <div className="col-span-full text-center py-4">
          <button
            onClick={loadMore}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <FormattedMessage id="COMMON.LOAD_MORE" />
          </button>
        </div>
      )}
    </div>
  );
}