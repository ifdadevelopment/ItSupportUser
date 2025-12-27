import React, { useContext } from "react";
import {
  IoEyeOutline,
  IoAddCircleOutline,
  IoCheckmarkCircleOutline,
  IoCloseCircleOutline,
  IoAlertCircleOutline,
} from "react-icons/io5";
import { FaTrashAlt } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { DataContext } from "../../context";

const getStockStatus = (quantity) => {
  if (quantity === 0)
    return {
      label: "Out of Stock",
      badge: "bg-red-600",
      icon: <IoCloseCircleOutline className="text-red-600 text-xl" />,
    };

  if (quantity <= 3)
    return {
      label: "Low Stock",
      badge: "bg-yellow-500",
      icon: <IoAlertCircleOutline className="text-yellow-600 text-xl" />,
    };

  return {
    label: "In Stock",
    badge: "bg-green-600",
    icon: <IoCheckmarkCircleOutline className="text-green-600 text-xl" />,
  };
};

const InventoryCard = ({ item, setIsItemOpen, setShowAddPurchaseEntryForm, refresh }) => {
  const navigate = useNavigate();
  const { apiDelete, user } = useContext(DataContext);
  const { label, badge, icon } = getStockStatus(item.quantity);

  const handleDelete = async (e) => {
    e.stopPropagation();
    if (!window.confirm("Are you sure you want to delete this inventory item?")) return;

    try {
      const res = await apiDelete(`/delete-itemkey-card/${item._id}`);

      if (res?.success) {
        alert("Inventory item deleted successfully.");
        refresh && refresh();
      } else {
        alert("Failed to delete item.");
      }
    } catch (error) {
      console.log("DELETE INVENTORY ERROR:", error);
      alert("Something went wrong while deleting.");
    }
  };

  return (
    <div
      className="
        my-4 relative p-4 rounded-xl shadow-md border 
        border-gray-200 dark:border-neutral-700 
        flex flex-col sm:flex-row sm:items-start 
        gap-4 sm:gap-6 cursor-pointer 
        hover:shadow-lg transition-all duration-300
      "
    >
      {/* Delete Icon only for Admin */}
      {user?.user_type === "admin" && (
        <button
          onClick={handleDelete}
          className="absolute top-3 right-3 text-red-600 hover:text-red-800 transition"
        >
          <FaTrashAlt size={16} />
        </button>
      )}

      {/* Status Icon */}
      <div className="flex-shrink-0">{icon}</div>

      {/* Main Info */}
      <div className="flex-1">
        <h3 className="text-base font-semibold text-gray-800 flex flex-wrap gap-2">
          {item.key}
          <span className={`${badge} text-white text-xs font-semibold px-2 py-1 rounded-full shadow-md`}>
            {label}
          </span>
        </h3>

        <p className="text-sm text-gray-500 mt-1">{item.quantity} Left</p>
      </div>

      {/* Buttons */}
      <div
        className="
          flex flex-col sm:flex-row 
          gap-3 mt-3 sm:mt-4 w-full sm:w-auto
        "
      >
        <button
          onClick={(e) => {
            e.stopPropagation();
            setIsItemOpen(true);
            navigate(`/purchase-inventory-details/${item._id}`);
          }}
          className="
            flex items-center justify-center gap-1 
            bg-blue-600 text-white font-semibold
            text-sm px-4 py-2 rounded-full shadow-md 
            hover:bg-blue-700 transition w-full sm:w-auto
          "
        >
          <IoEyeOutline className="text-white text-xs" />
          View Details
        </button>

        <button
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/purchase-inventory-details/${item._id}`);
            setShowAddPurchaseEntryForm(true);
          }}
          className="
            flex items-center justify-center gap-1 
            bg-green-600 text-white font-semibold
            text-sm px-4 py-2 rounded-full shadow-md 
            hover:bg-green-700 transition w-full sm:w-auto
          "
        >
          <IoAddCircleOutline className="text-white text-xs" />
          Add Purchase Entry
        </button>
      </div>
    </div>
  );
};

export default InventoryCard;
