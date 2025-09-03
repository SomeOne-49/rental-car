import { MainCard } from './blocks/MainCard';
import { TripsLayer } from './blocks/TripsLayer';
import { useTripsContext } from './providers/TripsContext';
import { PlaybackCard } from './blocks/PlaybackCard';
import { AnimationProvider } from './providers/AnimationContext';
import AppMap from '@/components/AppMap';
import { IntervalType } from '@/api/trips';
import { SearchBlock } from './blocks/SearchBlock';
import { useState } from 'react';

const TripsMap = () => {
  const { path, intervalType } = useTripsContext();
  const [isSearching, setIsSearching] = useState(false);

  return (
    <AnimationProvider>
      <div className="h-screen p-6">
        <div className="h-1/2 pb-5">
          <div className="h-full rounded-xl overflow-hidden">
            <AppMap>
              <TripsLayer />
            </AppMap>
          </div>
        </div>
        <div className="h-1/2 bg-white rounded-xl px-5 pb-5 overflow-auto">
          <SearchBlock isSearching={isSearching} setIsSearching={(val) => setIsSearching(val)} />
          <div className="grid gap-10 grid-cols-3 h-[calc(100%-112px)] overflow-hidden">
            <div className="col-span-1 h-full overflow-auto">
              <MainCard isSearching={isSearching} />
            </div>
            <div className="col-span-2">
              {path && intervalType === IntervalType.Trip && <PlaybackCard />}
            </div>
          </div>
        </div>
      </div>
    </AnimationProvider>
  );
};

export { TripsMap };
