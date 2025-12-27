import React, { useContext, useState, useEffect } from "react";
import { DataContext } from "../../../context";
import SearchForm from "../../../Component/ComonForm/SearchForm";
import {
  FaMapMarkerAlt,
  FaBuilding,
  FaCalendarAlt,
  FaLaptop,
} from "react-icons/fa";
import { locationData } from "../../../config";

const TicketFilterForm = ({ setData, setIsItemOpen }) => {
  const { apiGet } = useContext(DataContext);
  const [subLocations, setSubLocations] = useState([]);
  const [users, setUsers] = useState(null);
  useEffect(() => {
    apiGet("/get-all-user/", {}, (res) => {
      setUsers(res?.data || res);
    });
  }, []);
  const fields = [
    {
      name: "location",
      type: "select",
      placeholder: "Select Main Location",
      icon: FaMapMarkerAlt,
      options: locationData.map((loc) => ({
        label: loc.label,
        value: loc.key,
      })),
      // required: true,
      onChange: (value, setFieldValue) => {
        const selected = locationData.find((loc) => loc.key === value);

        setSubLocations(selected?.subLocations || []);
        setFieldValue("sublocation", "");
      },
    },
    {
      name: "sublocation",
      type: "select",
      placeholder: "Select Sub Location",
      icon: FaBuilding,
      options: subLocations.map((sub) => ({
        label: sub.label,
        value: sub.key,
      })),
    },
    {
      name: "requestedBy",
      type: "select",
      placeholder: "Select User",
      icon: FaBuilding,
      options: users?.map((u) => ({
        label: u.name,
        value: u._id,
      })),
    },
    {
      name: "status",
      type: "select",
      placeholder: "Select Status",
      icon: FaBuilding,
      options:
        ["open", "in-progress", "resolved", "closed"].map((element, index) => {
          return {
            label: element, value: element
          }
        }),
    },
    // { name: "tagNoCpu", type: "text", placeholder: "Enter Device Name", icon: FaLaptop },
  ];


  return (
    <>
      <SearchForm
        heading="Ticket Filter"
        submitButtonText="Apply Filter"
        fields={fields}
        onSearch={async (values, { resetForm, setSubmitting }) => {
          setSubmitting(true);
          // Handle case where sublocation is empty
          const filterValues = {
            location: values.location,
            sublocation: values.sublocation || undefined, // If sublocation is empty, it will not be included
            status: values.status,
          };
          await apiGet(`/get-ticket-status/`, filterValues, setData);
          setSubmitting(false);
          setIsItemOpen(false);
          // resetForm();
        }}
        setShowModal={setIsItemOpen}
        setData={setData}
      />
    </>
  );
};

export default TicketFilterForm;