import { getScratches, ScratchDTO } from '@/api/cars';
import CarDiagram from '@/pages/vehicle/add-vehicle/blocks/CarDiagram';
import Dropzone from '@/pages/vehicle/add-vehicle/components/Dropzone';
import { EditIcon } from '@/pages/vehicle/blocks/svg';
import { CircularProgress } from '@mui/material';
import { useFormikContext } from 'formik';
import React, { useEffect, useState } from 'react';
import { FormattedMessage } from 'react-intl';

interface CarScratchesProps {
  vehicleId: string;
  reservationId: string;
}

const ScratchesBox = ({ idx, scratchImage }: { idx: number; scratchImage?: File }) => {
  const { setFieldValue, values } = useFormikContext<any>();
  const [currentFile, setCurrentFile] = useState<File | null>(scratchImage || null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    let url: string | null = null;
    if (currentFile) {
      url = URL.createObjectURL(currentFile);
      setPreviewUrl(url);
    } else {
      setPreviewUrl(null);
    }
    return () => {
      if (url) {
        URL.revokeObjectURL(url);
      }
    };
  }, [currentFile]);

  const handleFileChange = async (file: File | null) => {
    if (!file) return;

    setCurrentFile(file);
    const updatedImages = { ...(values.scratchImages || {}), [idx]: file };
    setFieldValue('scratchImages', updatedImages);
  };

  return (
    <div className="relative rounded-xl overflow-hidden bg-gray-100 h-[270px] grid place-content-center">
      <div className="absolute top-2.5 ltr:left-2.5 rtl:right-2.5 z-50">
        <div className="size-8 bg-[#5E627815] rounded-full grid place-items-center">
          <span className="text-gray-600 font-semibold text-lg">{idx}</span>
        </div>
      </div>

      <div className="p-3">
        <Dropzone onDrop={handleFileChange}>
          <label className="relative border border-gray-600 rounded-lg flex flex-col items-center justify-center text-center p-2 gap-4 cursor-pointer h-[250px]">
            {currentFile && (
              <button type="button" className="absolute top-0 ltr:right-0 rtl:left-0 z-50">
                <div className="size-8 bg-[#5E627810] rounded-full grid place-items-center">
                  <EditIcon className="size-4" />
                </div>
              </button>
            )}
            <span className="text-gray-500">
              <FormattedMessage id="FILE_UPLOAD.DRAG_DROP" />
            </span>
            <span className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700 transition-colors">
              <FormattedMessage id="FILE_UPLOAD.CHOOSE_FILES" />
            </span>
          </label>
        </Dropzone>
      </div>

      {previewUrl && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 size-full bg-gray-200 rounded-lg shadow-lg flex justify-center items-center group">
          <img
            src={previewUrl}
            alt={`Scratch ${idx}`}
            className="object-cover size-full group-hover:object-contain"
          />
        </div>
      )}
    </div>
  );
};

const CarScratches: React.FC<CarScratchesProps> = ({ reservationId }) => {
  const [scratches, setScratches] = useState<ScratchDTO[]>();
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const { values } = useFormikContext<any>();

  useEffect(() => {
    const fetchScratches = async () => {
      try {
        const res = await getScratches(reservationId, 'reservation', { start: 0, end: 10000 });
        setScratches(res);
      } catch (error) {
        console.error('Error fetching scratches:', error);
        setScratches([]);
      } finally {
        setIsInitialLoading(false);
      }
    };

    fetchScratches();
  }, [reservationId]);

  if (isInitialLoading && !scratches) {
    return <CircularProgress />;
  }

  const scratchesByPlace = (scratches || []).reduce(
    (acc, scratch) => {
      acc[scratch.place] = scratch;
      return acc;
    },
    {} as Record<number, ScratchDTO>
  );

  const scratchImages = values.scratchImages || {};
  const allPositionsFilled = Array.from({ length: 12 }, (_, i) => i + 1).every(
    (num) => scratchImages[num] || scratchesByPlace[num]
  );

  return (
    <div className="card pb-2.5">
      <div className="card-header">
        <h3 className="card-title">
          <FormattedMessage id="VEHICLE.SCRATCHES.TITLE" />
        </h3>
        {!allPositionsFilled && (
          <span className="text-sm text-red-500">
            <FormattedMessage id="VEHICLE.SCRATCHES.ALL_REQUIRED" />
          </span>
        )}
      </div>
      <div className="card-body grid gap-5 grid-cols-1 md:grid-cols-[1fr,300px]">
        <div className="grid grid-cols-3 gap-4">
          {Array.from({ length: 12 }, (_, i) => i + 1).map((num) => (
            <ScratchesBox key={num} idx={num} scratchImage={scratchImages[num]} />
          ))}
        </div>
        <CarDiagram />
      </div>
    </div>
  );
};

export { CarScratches };
