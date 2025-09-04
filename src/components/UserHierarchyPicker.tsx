import React, { useState, useEffect } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { useAuthContext } from '@/auth';
import { getUserHirarchy, getUsersByParentId, UserModel } from '@/api/user';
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
  const [subordinates, setSubordinates] = useState<UserModel[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string>(selectedUserId || currentUser?.id || '');

  // Fetch data function for the TreeView
  const fetchHierarchyData = React.useCallback(
    async (_params: FetchDataParams): Promise<FetchDataResponse> => {
      if (!hierarchyData.length) {
        return { items: [], total: 0 };
      }

      const treeItems = buildCompleteTreeStructure(hierarchyData, subordinates);
      return {
        items: treeItems,
        total: treeItems.length
      };
    },
    [hierarchyData, subordinates]
  );

  const fetchAllSubordinates = async (parentId: string): Promise<UserModel[]> => {
    try {
      const response = await getUsersByParentId({ start: 0, end: 1000 }, parentId);
      const directSubordinates = response.data;

      // Fetch users under each subordinate as well (recursive)
      const allSubs: UserModel[] = [...directSubordinates];

      for (const subordinate of directSubordinates) {
        const subSubordinates = await fetchAllSubordinates(subordinate.id);
        allSubs.push(...subSubordinates);
      }

      return allSubs;
    } catch (error) {
      console.error(`Error fetching subordinates for ${parentId}:`, error);
      return [];
    }
  };

  const buildCompleteTreeStructure = (
    hierarchy: UserModel[],
    subordinates: UserModel[]
  ): TreeItem[] => {
    if (!hierarchy.length) return [];

    // Build the subordinates tree
    const buildSubordinateTree = (parentId: string): TreeItem[] => {
      return subordinates
        .filter((sub) => sub.parentId === parentId)
        .map((sub) => ({
          id: sub.id,
          label: sub.name,
          hasChildren: subordinates.some((s) => s.parentId === sub.id),
          userData: sub,
          disabled: false,
          children: buildSubordinateTree(sub.id)
        }));
    };

    // The current user (hierarchy[0]) with their subordinates
    let currentNode: TreeItem = {
      id: hierarchy[0].id,
      label: hierarchy[0].name,
      hasChildren: subordinates.length > 0,
      userData: hierarchy[0],
      disabled: false,
      children: buildSubordinateTree(hierarchy[0].id)
    };

    // Add higher-level managers
    for (let i = 1; i < hierarchy.length; i++) {
      currentNode = {
        id: hierarchy[i].id,
        label: hierarchy[i].name,
        hasChildren: true,
        userData: hierarchy[i],
        children: [currentNode],
        disabled: true // Higher-level managers cannot be selected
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
    const fetchCompleteHierarchy = async () => {
      if (!currentUser?.id) {
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      try {
        // Fetch the upper hierarchy (current user + managers)
        const hierarchyUp = await getUserHirarchy(currentUser.id);
        setHierarchyData(hierarchyUp);

        // Fetch subordinates
        const subs = await fetchAllSubordinates(currentUser.id);
        setSubordinates(subs);

        // Set default selection
        if (!selectedUserId && currentUser?.id) {
          setSelectedId(currentUser.id);
          onUserSelect(currentUser.id, currentUser.name || '');
        }
      } catch (error) {
        console.error('Error fetching complete hierarchy:', error);
        setHierarchyData([]);
        setSubordinates([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCompleteHierarchy();
  }, [currentUser?.id, selectedUserId, onUserSelect]);

  const handleUserSelection = (node: TreeItem) => {
    if (node.disabled) return;

    setSelectedId(node.id);

    // Find the selected user in the hierarchy
    const selectedUser = hierarchyData.find((user) => user.id === node.id);
    if (selectedUser) {
      onUserSelect(selectedUser.id, selectedUser.name);
    }
  };

  // Get all node IDs for pre-expansion
  const treeItems =
    hierarchyData.length > 0 ? buildCompleteTreeStructure(hierarchyData, subordinates) : [];
  const preExpandedIds = collectAllNodeIds(treeItems);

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
