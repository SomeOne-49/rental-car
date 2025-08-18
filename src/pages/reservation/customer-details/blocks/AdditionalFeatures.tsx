import { ReservationDetails } from '@/api/reservations';
import { CheckIcon } from 'lucide-react';

const AdditionalFeatures = ({ reservation }: { reservation: ReservationDetails }) => {
  const additionalServices =
    reservation?.reservationItems?.filter(
      (item) =>
        item.additionalServiceType === 'service' || item.additionalServiceType === 'insurance'
    ) || [];

  return (
    <div className="additional-features">
      {/* Virtual Insurance */}
      {reservation?.virtualInsurance && (
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-indigo-600 rounded flex items-center justify-center">
            <CheckIcon className="w-4 h-4 text-white" />
          </div>
          <span className="text-sm">Insurance</span>
        </div>
      )}

      <div className="flex flex-col gap-3">
        {/* Additional Services */}
        {additionalServices.map((service) => (
          <div key={service.id} className="flex items-center gap-2 text-sm">
            <div className="w-5 h-5 bg-indigo-600 rounded flex items-center justify-center">
              <CheckIcon className="w-3 h-3 text-white" />
            </div>
            <span className="flex flex-1 justify-between">
              <span>{service.name}</span>
              <span className="text-indigo-600 font-medium">
                {service.quantity > 1
                  ? `$${service.price.toFixed(2)} × ${service.quantity} = $${(service.price * service.quantity).toFixed(2)}`
                  : `$${service.price.toFixed(2)}`}
              </span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdditionalFeatures;
