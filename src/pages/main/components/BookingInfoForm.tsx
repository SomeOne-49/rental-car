// src/pages/main/components/BookingInfoForm.tsx
import { useState, useEffect } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { useCurrentUser } from '@/api/hooks/userHooks';
import { getUsersByParentId, UserModel } from '@/api/user';
import { useQuery } from '@tanstack/react-query';
import { Skeleton } from '@mui/material';
import { AutoSizer, List } from 'react-virtualized';
import { Calendar1, CalendarIcon, MapPin, SearchIcon } from 'lucide-react';

interface BookingFilters {
  reservationType: 'DAILY' | 'MONTHLY' | 'YEARLY';
  pickupDate: string;
  dropoffDate: string;
  pickupLocation: string;
  dropoffLocation: string;
  brand?: string;
  model?: string;
  fuelType?: string;
  gear?: string;
  type?: string;
  search?: string;
}

interface BookingInfoFormProps {
  filters: BookingFilters;
  onFiltersChange: (filters: BookingFilters) => void;
  onSearch: () => void;
}

const BookingInfoForm = ({ filters, onFiltersChange, onSearch }: BookingInfoFormProps) => {
  const handleInputChange = (field: keyof BookingFilters, value: string) => {
    const nextFilters = {
      ...filters,
      [field]: value
    };

    // Adjust dates when reservationType changes to reflect chosen period
    if (field === 'reservationType') {
      const pickup = new Date(nextFilters.pickupDate);
      if (!isNaN(pickup.getTime())) {
        const msPerDay = 1000 * 60 * 60 * 24;
        const addDays = value === 'YEARLY' ? 365 : value === 'MONTHLY' ? 30 : 1;
        const newDropoff = new Date(pickup.getTime() + addDays * msPerDay);
        nextFilters.dropoffDate = newDropoff.toISOString().split('T')[0];
      }
    }

    // Auto-adjust reservationType based on date range
    if (field === 'pickupDate' || field === 'dropoffDate') {
      const pickup = new Date(field === 'pickupDate' ? value : nextFilters.pickupDate);
      const dropoff = new Date(field === 'dropoffDate' ? value : nextFilters.dropoffDate);
      if (!isNaN(pickup.getTime()) && !isNaN(dropoff.getTime())) {
        const msPerDay = 1000 * 60 * 60 * 24;
        const diffDays = Math.ceil((dropoff.getTime() - pickup.getTime()) / msPerDay);
        if (diffDays >= 365) {
          nextFilters.reservationType = 'YEARLY';
        } else if (diffDays >= 30) {
          nextFilters.reservationType = 'MONTHLY';
        } else if (diffDays > 0) {
          nextFilters.reservationType = 'DAILY';
        }
      }
    }

    onFiltersChange(nextFilters);
  };

  return (
    <div className="card border border-gray-400">
      <div className="card-body p-3">
        <div className="flex gap-4 items-end">
          {/* Reservation Type */}
          <div className="flex flex-col gap-2 pe-4 flex-1 shrink-0 relative">
            <span className="absolute ltr:right-0 rtl:left-0 top-1/2 -translate-y-1/2 w-[1.5px] h-[25px] bg-gray-400" />
            <label className="text-sm font-medium text-gray-700">
              <Calendar1 size={18} className="inline me-1" />
              <FormattedMessage id="MAIN.BOOKING.RENT_TYPE" defaultMessage="Rent Type" />
            </label>
            <div className="relative">
              <select
                value={filters.reservationType}
                onChange={(e) => handleInputChange('reservationType', e.target.value)}
                className="select"
              >
                <option value="DAILY">
                  <FormattedMessage
                    id="RESERVATION.ADD.RENTAL_INFO.TYPE_OF_RENT.DAILY"
                    defaultMessage="Daily"
                  />
                </option>
                <option value="MONTHLY">
                  <FormattedMessage
                    id="RESERVATION.ADD.RENTAL_INFO.TYPE_OF_RENT.MONTHLY"
                    defaultMessage="Monthly"
                  />
                </option>
                <option value="YEARLY">
                  <FormattedMessage
                    id="RESERVATION.ADD.RENTAL_INFO.TYPE_OF_RENT.YEARLY"
                    defaultMessage="Yearly"
                  />
                </option>
              </select>
            </div>
          </div>

          {/* Pickup User Location */}
          <div className="flex flex-col gap-2 relative pe-4 flex-1 shrink-0">
            <span className="absolute ltr:right-0 rtl:left-0 top-1/2 -translate-y-1/2 w-[1.5px] h-[25px] bg-gray-400" />
            <label className="text-sm font-medium text-gray-700">
              <MapPin size={18} className="inline me-1" />
              <FormattedMessage
                id="MAIN.BOOKING.PICKUP_LOCATION"
                defaultMessage="Locations Pick - Up"
              />
            </label>
            <PickupUserSection
              value={filters.pickupLocation}
              onChange={(value) => handleInputChange('pickupLocation', value)}
            />
          </div>

          {/* Dropoff User Location */}
          <div className="flex flex-col gap-2 relative pe-4 flex-1 shrink-0">
            <span className="absolute ltr:right-0 rtl:left-0 top-1/2 -translate-y-1/2 w-[1.5px] h-[25px] bg-gray-400" />
            <label className="text-sm font-medium text-gray-700">
              <MapPin size={18} className="inline me-1" />
              <FormattedMessage
                id="MAIN.BOOKING.DROPOFF_LOCATION"
                defaultMessage="Locations Drop - Off"
              />
            </label>
            <DropoffUserSection
              value={filters.dropoffLocation}
              onChange={(value) => handleInputChange('dropoffLocation', value)}
            />
          </div>

          {/* Pickup Date/Time */}
          <div className="flex flex-col gap-2 relative pe-4 flex-1 shrink-0">
            <span className="absolute ltr:right-0 rtl:left-0 top-1/2 -translate-y-1/2 w-[1.5px] h-[25px] bg-gray-400" />
            <label className="text-sm font-medium text-gray-700">
              <CalendarIcon size={18} className="inline me-1" />
              <FormattedMessage id="MAIN.BOOKING.PICKUP_DATE" defaultMessage="Pick - Up" />
            </label>
            <div className="relative">
              <input
                type="date"
                value={filters.pickupDate}
                onChange={(e) => handleInputChange('pickupDate', e.target.value)}
                className="input"
              />
            </div>
          </div>

          {/* Dropoff Date/Time */}
          <div className="flex flex-col gap-2 flex-1 shrink-0">
            <label className="text-sm font-medium text-gray-700">
              <CalendarIcon size={18} className="inline me-1" />
              <FormattedMessage id="MAIN.BOOKING.DROPOFF_DATE" defaultMessage="Drop - Off" />
            </label>
            <div className="relative">
              <input
                type="date"
                value={filters.dropoffDate}
                onChange={(e) => handleInputChange('dropoffDate', e.target.value)}
                className="input"
              />
            </div>
          </div>

          {/* Search Button */}
          <button
            onClick={onSearch}
            className="btn bg-blue-500 size-16 grid place-content-center"
          >
            <SearchIcon size={32} color="white" />
          </button>
        </div>
      </div>
    </div>
  );
};

// Pickup User Section Component
const PickupUserSection = ({
  value,
  onChange
}: {
  value: string;
  onChange: (value: string) => void;
}) => {
  const { formatMessage } = useIntl();
  const { data: currentUser } = useCurrentUser();
  const [shownUsers, setShownUsers] = useState<UserModel[]>([]);
  const [focused, setFocused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [privateSearch, setPrivateSearch] = useState('');

  const parentUserId = currentUser?.parentId || currentUser?.id || null;

  useEffect(() => {
    if (value) {
      setPrivateSearch(shownUsers.find((x: UserModel) => x.id === value)?.name || '');
    }
  }, [value, shownUsers]);

  const { data: users } = useQuery({
    queryKey: ['users-by-parent', parentUserId, privateSearch],
    queryFn: async () => [
      ...(await getUsersByParentId({ start: 0, end: 10, search: privateSearch }, parentUserId))
        .data,
      ...(currentUser && currentUser.id === parentUserId ? [currentUser] : [])
    ],
    enabled: Boolean(parentUserId)
  });

  useEffect(() => {
    const usrs = users || [];
    if (privateSearch) {
      const filtered = usrs.filter((user: UserModel) =>
        user.name?.toLowerCase().includes(privateSearch.toLowerCase())
      );
      setShownUsers(filtered);
    } else {
      setShownUsers(usrs);
    }
  }, [privateSearch, users]);

  return (
    <div className="relative">
      <div className="input flex items-center gap-2">
        <input
          type="text"
          placeholder={formatMessage({
            id: 'USER.SEARCH.PLACEHOLDER',
            defaultMessage: 'Airport - Airport'
          })}
          value={privateSearch}
          onChange={(e) => setPrivateSearch(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className=""
        />
      </div>

      {(focused || hovered) && (
        <div
          className="absolute top-[calc(100%+4px)] px-2 left-0 w-full max-h-96 card dark:border-gray-200 mt-1 z-50"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
        >
          {!users ? (
            <div className="p-2">
              <FormattedMessage id="COMMON.LOADING" />
            </div>
          ) : (
            <AutoSizer disableHeight>
              {({ width }) => (
                <List
                  className="scrollable-y !overflow-x-hidden"
                  height={384}
                  width={width}
                  rowCount={shownUsers.length}
                  rowHeight={44}
                  rowRenderer={({ key, index, style }) => {
                    const user = shownUsers[index];
                    if (!user) {
                      return <Skeleton key={key} style={style} />;
                    }
                    return (
                      <div key={key} style={style}>
                        <div
                          className="p-2 hover:bg-gray-100 flex justify-between items-center gap-2 cursor-pointer"
                          onClick={() => {
                            onChange(user.id);
                            setPrivateSearch(user.name);
                            setHovered(false);
                          }}
                        >
                          <span className="font-monospace">{user.name}</span>
                        </div>
                      </div>
                    );
                  }}
                />
              )}
            </AutoSizer>
          )}
        </div>
      )}
    </div>
  );
};

// Dropoff User Section Component (similar to Pickup)
const DropoffUserSection = ({
  value,
  onChange
}: {
  value: string;
  onChange: (value: string) => void;
}) => {
  const { formatMessage } = useIntl();
  const { data: currentUser } = useCurrentUser();
  const [shownUsers, setShownUsers] = useState<UserModel[]>([]);
  const [focused, setFocused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [privateSearch, setPrivateSearch] = useState('');

  const parentUserId = currentUser?.parentId || currentUser?.id || null;

  useEffect(() => {
    if (value) {
      setPrivateSearch(shownUsers.find((x: UserModel) => x.id === value)?.name || '');
    }
  }, [value, shownUsers]);

  const { data: users } = useQuery({
    queryKey: ['users-by-parent-dropoff', parentUserId, privateSearch],
    queryFn: async () => [
      ...(await getUsersByParentId({ start: 0, end: 10, search: privateSearch }, parentUserId))
        .data,
      ...(currentUser && currentUser.id === parentUserId ? [currentUser] : [])
    ],
    enabled: Boolean(parentUserId)
  });

  useEffect(() => {
    const usrs = users || [];
    if (privateSearch) {
      const filtered = usrs.filter((user: UserModel) =>
        user.name?.toLowerCase().includes(privateSearch.toLowerCase())
      );
      setShownUsers(filtered);
    } else {
      setShownUsers(usrs);
    }
  }, [privateSearch, users]);

  return (
    <div className="relative">
      <div className="input flex items-center gap-2">
        <input
          type="text"
          placeholder={formatMessage({
            id: 'USER.SEARCH.PLACEHOLDER',
            defaultMessage: 'Airport - Airport'
          })}
          value={privateSearch}
          onChange={(e) => setPrivateSearch(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className=""
        />
      </div>

      {(focused || hovered) && (
        <div
          className="absolute top-[calc(100%+4px)] px-2 left-0 w-full max-h-96 card dark:border-gray-200 mt-1 z-50"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
        >
          {!users ? (
            <div className="p-2">
              <FormattedMessage id="COMMON.LOADING" />
            </div>
          ) : (
            <AutoSizer disableHeight>
              {({ width }) => (
                <List
                  className="scrollable-y !overflow-x-hidden"
                  height={384}
                  width={width}
                  rowCount={shownUsers.length}
                  rowHeight={44}
                  rowRenderer={({ key, index, style }) => {
                    const user = shownUsers[index];
                    if (!user) {
                      return <Skeleton key={key} style={style} />;
                    }
                    return (
                      <div key={key} style={style}>
                        <div
                          className="p-2 hover:bg-gray-100 flex justify-between items-center gap-2 cursor-pointer"
                          onClick={() => {
                            onChange(user.id);
                            setPrivateSearch(user.name);
                            setHovered(false);
                          }}
                        >
                          <span className="font-monospace">{user.name}</span>
                        </div>
                      </div>
                    );
                  }}
                />
              )}
            </AutoSizer>
          )}
        </div>
      )}
    </div>
  );
};

export default BookingInfoForm;
