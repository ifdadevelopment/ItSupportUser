import React, { useContext, useState } from "react";
import { DataContext } from "../../../context";
import SearchForm from "../../../Component/ComonForm/SearchForm";
import {
    FaMapMarkerAlt,
    FaBuilding,
    FaCalendarAlt,
    FaLaptop,
} from "react-icons/fa";
import { IoAlertCircleOutline } from "react-icons/io5";


const FilterPurchaseEntry = ({ setData, setIsItemOpen, data }) => {
    const { apiGet } = useContext(DataContext);

    const fields = [
        {
            name: "name",
            type: "text",
            placeholder: "Enter Device Name",
            icon: FaLaptop,
        },
        {
            name: "stockStatus",
            type: "select",
            placeholder: "Select Stock Status",
            icon: IoAlertCircleOutline, // Optional icon
            options: [
                { label: "In Stock", value: "inStock" },
                { label: "Low Stock", value: "lowStock" },
                { label: "Out of Stock", value: "outOfStock" },
            ],
        },
    ];
    const filterItems = (values) => {
        const { name, stockStatus } = values;
        const filtered = data.filter((item) => {
            const matchesName = name 
                ? item.key?.toLowerCase().includes(name.toLowerCase())
                : true;

            const matchesStockStatus = (() => {
                if (!stockStatus) return true;
                if (stockStatus === "inStock") return item.quantity > 3;
                if (stockStatus === "lowStock") return item.quantity > 0 && item.quantity <= 3;
                if (stockStatus === "outOfStock") return item.quantity === 0;
                return true;
            })();

            return matchesName && matchesStockStatus;
        });
        return filtered;
    };

    return (
        <>
            <SearchForm
                heading="Filter IT Inventory"
                submitButtonText="Search"
                fields={fields}
                setShowModal={setIsItemOpen}
                setData={setData}
                onSearch={(values, { setSubmitting }) => {
                    const filteredItems = filterItems(values);
                    setData(filteredItems);
                    setSubmitting(false);
                    setIsItemOpen(false);
                }}
            />
        </>
    );
};

export default FilterPurchaseEntry;
