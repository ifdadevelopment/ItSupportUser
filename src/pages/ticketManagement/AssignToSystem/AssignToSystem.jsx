import React, { useContext, useEffect, useState } from 'react';
import DynamicForm from '../../../Component/ComonForm/CommonForm';
import LoadingSpinner from '../../../Component/CustomLoader';
import { DataContext } from '../../../context';
import { ImTerminal } from 'react-icons/im';
import { MdProductionQuantityLimits } from 'react-icons/md';

const AssignToSystem = ({ setIsItemOpen, data }) => {
  const [item, setItem] = useState();

  const { apiPut, apiGet } = useContext(DataContext);

  useEffect(() => {
    apiGet("/add-inventory-items/", {}, setItem); // Fetch items data
  }, []);

  if (!item) {
    return (
      <div className="flex items-center justify-center mx-auto">
        <LoadingSpinner />
      </div>
    );
  }

  const fields = [
    {
      name: "itemId",
      type: "select",
      label: "Select Item",
      placeholder: "Select Item",
      icon: ImTerminal,
      required: true,
      options: item?.data?.items?.filter((element) => element.quantity > 0).map((element) => {
        return {
          value: element._id,
          label: `${element.key} (${element.quantity} left)`,
        };
      }),
    },
    {
      name: "quantity",
      type: "number",
      label: "Quantity",
      placeholder: "Enter Quantity",
      icon: MdProductionQuantityLimits,
      required: true,
    },
  ];

  const handleSubmit =async (values, { resetForm, setSubmitting, setFieldError }) => {
    // Find the selected item by ID
    const selectedItem = item?.data?.items?.find((element) => element._id === values.itemId);

    if (selectedItem) {
      const enteredQuantity = values.quantity;

      // Check if the entered quantity is valid (not greater than available quantity)
      if (enteredQuantity > selectedItem.quantity) {
        // Show error if quantity exceeds available stock
        setFieldError('quantity', `Only ${selectedItem.quantity} items are available.`);
        setSubmitting(false);
        return;
      }

      // If quantity is valid, submit the form
     await apiPut('/add-items-history/', {...values,systemId: data?.data?.pc?._id }, setSubmitting);
      resetForm();
      setIsItemOpen(false);
    }
  };

  return (
    <>
      <DynamicForm
        buttonTitle={"Add Item To System"}
        fields={fields}
        handleSubmit={handleSubmit}
        heading={"Add Item To System"}
        logo={''}
        setIsItemOpen={setIsItemOpen}
      />
    </>
  );
};

export default AssignToSystem;
