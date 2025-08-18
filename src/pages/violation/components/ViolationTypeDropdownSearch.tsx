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

  return (
    <div className="input shrink-0 relative">
      <input
        type="text"
        placeholder={intl.formatMessage({ id: 'VIOLATION_TYPE.SEARCH.PLACEHOLDER' })}
        value={privateSearch}
        onChange={(e) => setPrivateSearch(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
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
                    height={384}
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
        </div>
      )}
      <input type="hidden" name="type" value={selectedViolationTypeId} />
    </div>
  );
};
