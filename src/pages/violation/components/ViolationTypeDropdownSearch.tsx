import { Paginated } from '@/api/common';
import { KeenIcon } from '@/components';
import { Skeleton } from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { AutoSizer, InfiniteLoader, List } from 'react-virtualized';
import {
  getViolationTypeTitle,
  IViolationTypeTableData,
  searchViolationTypes
} from '@/api/violation-type.ts';
import { useIntl } from 'react-intl';
import { useCurrentLanguage } from '@/providers';
import { AddViolationTypeModal } from './AddViolationTypeModal';
import { createPortal } from 'react-dom';

interface ViolationTypeSearchProps {
  initialSearch?: {
    title: string;
    code: string;
  };
}

export const ViolationTypeDropdownSearch = ({ initialSearch }: ViolationTypeSearchProps) => {
  const intl = useIntl();
  const [privateSearch, setPrivateSearch] = useState(initialSearch?.title);
  const [selectedViolationTypeId, setSelectedViolationTypeId] = useState(initialSearch?.code);
  const [violationTypes, setViolationTypes] = useState<Paginated<IViolationTypeTableData>>();
  const [focused, setFocused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const remoteRowCount = useMemo(() => violationTypes?.totalCount ?? 0, [violationTypes]);
  const language = useCurrentLanguage();

  const isRowLoaded = ({ index }: { index: number }) => !!violationTypes?.data[index];
  const loadMoreRows = async ({
    startIndex,
    stopIndex
  }: {
    startIndex: number;
    stopIndex: number;
  }) => {
    const remoteData = await searchViolationTypes({ start: startIndex, end: stopIndex });
    setViolationTypes((prev) => {
      const newData = prev?.data ?? [];
      remoteData.data.forEach((car, index) => {
        newData[startIndex + index] = car;
      });
      return {
        data: newData,
        totalCount: remoteData.totalCount
      };
    });
  };

  useEffect(() => {
    searchViolationTypes({ start: 0, end: 10, search: privateSearch || '' }).then(
      setViolationTypes
    );
  }, [privateSearch]);

  useEffect(() => {
    if (initialSearch) {
      setPrivateSearch(initialSearch.title);
      setSelectedViolationTypeId(initialSearch.title);
    }
  }, [initialSearch]);

  const handleAddSuccess = (newType: { title: string; code: string }) => {
    // Set the newly created type as selected
    setSelectedViolationTypeId(newType.code);
    setFocused(false);
    setHovered(false);

    // Clear search first to trigger fresh load of all data
    setPrivateSearch('');

    // Then set the new type title after a brief moment to allow data refresh
    setTimeout(() => {
      setPrivateSearch(newType.title);
    }, 200);
  };

  return (
    <>
      <div className="input shrink-0 relative">
        <input
          type="text"
          placeholder={intl.formatMessage({ id: 'VIOLATION_TYPE.SEARCH.PLACEHOLDER' })}
          value={privateSearch}
          onChange={(e) => setPrivateSearch(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          required
        />
        <button
          className="btn btn-icon"
          type="button"
          onClick={() => {
            setPrivateSearch('');
            setSelectedViolationTypeId(undefined);
          }}
        >
          <KeenIcon icon="cross" />
        </button>

        {(focused || hovered) && (
          <div
            className="absolute top-[calc(100%+4px)] left-0 w-full max-h-96 card dark:border-gray-200 mt-1 z-50 scrollable-y px-2"
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
          >
            {!violationTypes && (
              <div className="p-2">{intl.formatMessage({ id: 'COMMON.LOADING' })}</div>
            )}
            <AutoSizer disableHeight>
              {({ width }) => (
                <InfiniteLoader
                  isRowLoaded={isRowLoaded}
                  loadMoreRows={loadMoreRows}
                  rowCount={remoteRowCount}
                >
                  {({ onRowsRendered, registerChild }) => (
                    <List
                      ref={registerChild}
                      className="scrollable-y !overflow-x-hidden"
                      height={325}
                      width={width}
                      rowCount={remoteRowCount}
                      rowHeight={44}
                      rowRenderer={({ key, index, style }) => {
                        const violationType = violationTypes?.data[index];

                        if (!violationType) {
                          return <Skeleton key={key} style={style} />;
                        }

                        const title = getViolationTypeTitle(violationType, language.code);

                        return (
                          <div key={key} style={style}>
                            <div
                              key={violationType.code}
                              className="p-2 hover:bg-gray-100 flex justify-between items-center gap-2 cursor-pointer"
                              onClick={() => {
                                setPrivateSearch(title);
                                setSelectedViolationTypeId(violationType.code);
                                setHovered(false);
                              }}
                            >
                              <span>{title}</span>
                            </div>
                          </div>
                        );
                      }}
                      onRowsRendered={onRowsRendered}
                    />
                  )}
                </InfiniteLoader>
              )}
            </AutoSizer>
            {/* Add Type Button */}
            <div className="p-2 border-b border-gray-200">
              <button
                type="button"
                className="w-full p-2 text-left hover:bg-blue-50 flex items-center gap-2 cursor-pointer rounded text-blue-500 font-medium"
                onClick={() => {
                  setShowAddModal(true);
                  setFocused(false);
                  setHovered(false);
                }}
              >
                <KeenIcon icon="plus" className="text-sm" />
                <span>Add New Type</span>
              </button>
            </div>
          </div>
        )}
        <input type="hidden" name="type" value={selectedViolationTypeId} />
      </div>
      {showAddModal &&
        createPortal(
          <AddViolationTypeModal
            open={showAddModal}
            onClose={() => setShowAddModal(false)}
            onSuccess={handleAddSuccess}
          />,
          document.body
        )}
    </>
  );
};
