import React, { useContext } from "react";
import DynamicForm from "../../../Component/ComonForm/CommonForm";
import { useParams } from "react-router-dom";
import { FaBox, FaDollarSign } from "react-icons/fa";
import logo from "../../../assets/img/logo.png";
import axios from "axios";
import { API_BASE_URL } from "../../../config";
import { DataContext } from "../../../context";
const AddPurchaseEntry = ( { setIsItemOpen, getData } )=>{
      const arrFields = [
    { name: 'price', type: 'number', label: 'Add Key', placeholder: 'Enter Price Key', required: true, icon: FaDollarSign  },
    { name: 'quantity', type: 'number', label: 'Add Quantity', placeholder: 'Add Qunatity', required: true, icon: FaBox  },
  ];

  const { apiPost } = useContext(DataContext);
  const { itemKeyId } = useParams();
  const handleSubmit = async (values, { setSubmitting, resetForm }) => {
    setSubmitting(true);
    await apiPost('/add-inventory-item/', {name : itemKeyId, itemKey : itemKeyId, ...values}, setSubmitting, ()=>{getData()});
 
    // setSubmitting(false);
    setIsItemOpen(false);
    resetForm();
  }

  return <>
    <DynamicForm
      fields={arrFields}
      heading="Add Purchase Entry"
      buttonTitle="Add Purchase Entry"
      getData={getData}
      postUrl="/add-inventory-item/"
      theme="light"
      setIsItemOpen={setIsItemOpen}
      handleSubmit={handleSubmit}
      logo={logo}
    />
  </>
}

export default AddPurchaseEntry;