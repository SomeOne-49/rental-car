import React, { useState, useEffect } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { useAuthContext } from '@/auth';
import { getUserHirarchy, UserModel } from '@/api/user';
import { TreeView } from '@/components';
import { FetchDataParams, FetchDataResponse, TreeItem } from '@/components/tree-view/types';

interface UserHierarchyPickerProps {
  selectedUserId?: string;
  onUserSelect: (userId: string, userName: string) => void;
  fieldName?: string;
}

export const UserHierarchyPicker: React.FC<UserHierarchyPickerProps> = ({
  selectedUserId,
  onUserSelect,
  fieldName = 'userId'
}) => {
  const intl = useIntl();
  const { currentUser } = useAuthContext();
  const [hierarchyData, setHierarchyData] = useState<UserModel[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string>(selectedUserId || currentUser?.id || '');

  // Fetch data function for the TreeView
  const fetchHierarchyData = React.useCallback(
    async (_params: FetchDataParams): Promise<FetchDataResponse> => {
      if (!hierarchyData.length) {
        return { items: [], total: 0 };
      }

      const treeItems = buildTreeStructure(hierarchyData);
      return {
        items: treeItems,
        total: treeItems.length
      };
    },
    [hierarchyData]
  );

  const buildTreeStructure = (hierarchy: UserModel[]): TreeItem[] => {
    if (!hierarchy.length) return [];

    // The hierarchy is ordered from direct parent (index 0) to root (last index)
    let currentNode: TreeItem = {
      id: hierarchy[0].id,
      label: hierarchy[0].name,
      hasChildren: false,
      userData: hierarchy[0]
    };

    // Loop through the rest of the hierarchy
    for (let i = 1; i < hierarchy.length; i++) {
      currentNode = {
        id: hierarchy[i].id,
        label: hierarchy[i].name,
        hasChildren: true,
        userData: hierarchy[i],
        children: [currentNode]
      };
    }

    return [currentNode];
  };

  const collectAllNodeIds = (items: TreeItem[]): string[] => {
    const ids: string[] = [];

    const traverse = (nodes: TreeItem[]) => {
      nodes.forEach((node) => {
        ids.push(node.id);
        if (node.children && node.children.length > 0) {
          traverse(node.children);
        }
      });
    };

    traverse(items);
    return ids;
  };

  useEffect(() => {
    const fetchUserHierarchy = async () => {
      if (!currentUser?.id) {
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      try {
        const hierarchy = await getUserHirarchy(currentUser.id);
        setHierarchyData(hierarchy);
        // Set current user as default selection if no userId provided
        if (!selectedUserId && currentUser?.id) {
          setSelectedId(currentUser.id);
          onUserSelect(currentUser.id, currentUser.name || '');
        }
      } catch (error) {
        console.error('Error fetching user hierarchy:', error);
        setHierarchyData([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUserHierarchy();
  }, [currentUser?.id, selectedUserId, onUserSelect]);

  const handleUserSelection = (node: TreeItem) => {
    setSelectedId(node.id);
    
    // Find the selected user in the hierarchy
    const selectedUser = hierarchyData.find(user => user.id === node.id);
    if (selectedUser) {
      onUserSelect(selectedUser.id, selectedUser.name);
    }
  };

  // Get all node IDs for pre-expansion
  const preExpandedIds =
    hierarchyData.length > 0 ? collectAllNodeIds(buildTreeStructure(hierarchyData)) : [];

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-32">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!hierarchyData.length) {
    return (
      <div className="text-center text-gray-500 py-4">
        <FormattedMessage id="USER.NO_HIERARCHY" defaultMessage="No user hierarchy available" />
      </div>
    );
  }

  return (
    <>
      <div className="border rounded-md h-64 overflow-auto">
        <TreeView
          fetchData={fetchHierarchyData}
          onSelect={handleUserSelection}
          noChildrenMessage={intl.formatMessage({
            id: 'USER.NO_CHILDREN',
            defaultMessage: 'No users under this item'
          })}
          preExpandedIds={preExpandedIds}
          selectedId={selectedId}
          pageSize={50}
        />
      </div>
      <input type="hidden" name={fieldName} value={selectedId} />
    </>
  );
};