import { CustomerSearch as BaseCustomerSearch } from '@/components';
import { Field, useField, useFormikContext } from 'formik';
import { useMemo } from 'react';

interface CustomerSearchProps {
  idFieldName: string;
  place?: 'top' | 'bottom';
  required?: boolean;
}

export const CustomerSearch = ({
  idFieldName,
  place = 'top',
  required = false
}: CustomerSearchProps) => {
  const [field] = useField(idFieldName);
  const { setFieldValue, errors, touched } = useFormikContext<any>();

  const [customerInitialIdField] = useField('initialCustomer.id');
  const [customerInitialNameField] = useField('initialCustomer.name');
  const initialCustomer = useMemo(
    () => ({
      id: customerInitialIdField.value,
      name: customerInitialNameField.value
    }),
    [customerInitialIdField.value, customerInitialNameField.value]
  );

  return (
    <>
      <Field type="text" name={idFieldName} hidden />
      <BaseCustomerSearch
        value={field.value}
        onChange={(customerId) => setFieldValue(idFieldName, customerId)}
        initialCustomer={initialCustomer}
        place={place}
        required={required}
        name={idFieldName}
        error={
          errors[idFieldName] && touched[idFieldName] ? String(errors[idFieldName]) : undefined
        }
      />
    </>
  );
};
