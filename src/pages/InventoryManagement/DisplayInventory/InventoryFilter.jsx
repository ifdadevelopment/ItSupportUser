import React, { useContext, useState } from "react";
import { DataContext } from "../../../context";
import SearchForm from "../../../Component/ComonForm/SearchForm";
import {
    FaMapMarkerAlt,
    FaBuilding,
    FaCalendarAlt,
    FaLaptop,
} from "react-icons/fa";
import { locationData } from "../../../config";

const SearchInventoryForm = ({ setData, setIsItemOpen }) => {
    const { apiGet } = useContext(DataContext);
    const [subLocations, setSubLocations] = useState([]);
    
    const fields = [
        {
            name: "mainLocation",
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
                setFieldValue("location", "");
            },
        },
        {
            name: "location",
            type: "select",
            placeholder: "Select Sub Location",
            icon: FaBuilding,
            options: subLocations.map((sub) => ({
                label: sub.label,
                value: sub.key,
            })),
        },
        { name: "tagNoCpu", type: "text", placeholder: "Enter Device Name", icon: FaLaptop },
    ];


    return (
        <>
            <SearchForm
            route={"/get-it-inventory/"}
                heading="Filter IT Inventory"
                submitButtonText="Search"
                fields={fields}
                setShowModal={setIsItemOpen}
                setData={setData}
            />
        </>
    );
};

export default SearchInventoryForm;
