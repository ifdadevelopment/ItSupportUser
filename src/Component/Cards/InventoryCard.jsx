import React, { useContext } from "react";
import {
  FaBuilding,
  FaMapMarkerAlt,
  FaEdit,
  FaTrashAlt,
  FaDesktop,
  FaLaptop,
} from "react-icons/fa";
import { DataContext } from "../../context";
import { useNavigate } from "react-router-dom";

const REQUIRED_FOR_DISPLAY = new Set([
  "manufactureBy",
  "brand",
  "displayTag",
  "mainLocation",
  "location",
]);

const REQUIRED_FOR_COMPUTERS = new Set([
  "manufactureBy",
  "brand",
  "tagNoCpu",
  "operatingSystem",
  "ram",
  "storage",
  "processor",
  "macAddress",
  "mainLocation",
  "location",
  "domain",
]);

const getStatusColor = (status = "") => {
  switch (status.toLowerCase()) {
    case "available":
      return "border-l-green-500";
    case "in-use":
      return "border-l-yellow-500";
    case "maintenance":
      return "border-l-red-500";
    default:
      return "border-l-gray-400";
  }
};

const getTicketColor = (count) => {
  if (count > 5) return "bg-red-500 text-white";
  if (count >= 3) return "bg-yellow-400 text-black";
  return "bg-gray-200 text-gray-700";
};

const InventoryCard = ({ inventory = {}, onEdit, onDelete}) => {
  const navigate = useNavigate();
  const { user } = useContext(DataContext);
  const role = user?.user_type?.toLowerCase();

  const safeOnEdit = onEdit || (() => { });
  const safeOnDelete = onDelete || (() => { });

  const handleCardClick = () => navigate(`/inventory/${inventory._id}`);

  const {
    category,
    displayTag,
    tagNoCpu,
    brand,
    manufactureBy,
    operatingSystem,
    processor,
    ram,
    storage,
    macAddress,
    domain,
    mainLocation,
    location,
    ticketCount = 0,
    status = "",
  } = inventory;

  const mainTag = category === "Display" ? displayTag : tagNoCpu;
  const categoryIcon = category === "Display" ? <FaDesktop /> : <FaLaptop />;

  const requiredFields =
    category === "Display" ? REQUIRED_FOR_DISPLAY : REQUIRED_FOR_COMPUTERS;

  const fieldValue = {
    manufactureBy,
    brand,
    displayTag,
    tagNoCpu,
    operatingSystem,
    processor,
    ram,
    storage,
    macAddress,
    domain,
    mainLocation,
    location,
  };

  return (
    <div
      onClick={handleCardClick}
      className={`cursor-pointer flex flex-col gap-4 p-5 bg-white shadow rounded-xl border-l-4 ${getStatusColor(
        status
      )} hover:shadow-md transition duration-200`}
    >
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            {categoryIcon}
            {mainTag || "N/A"}
          </h2>
          <p className="text-sm text-gray-500">{manufactureBy || "Unknown"}</p>
        </div>

        {/* EDIT & DELETE */}
        <div className="flex gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (typeof onEdit === "function") onEdit(inventory);
            }}
            className="p-2 bg-blue-100 hover:bg-blue-200 text-blue-600 rounded-lg transition"
            title="Edit"
          >
            <FaEdit />
          </button>

          {role === "admin" && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (typeof onDelete === "function") onDelete(inventory);
              }}
              className="p-2 bg-red-100 hover:bg-red-200 text-red-600 rounded-lg transition"
              title="Delete"
            >
              <FaTrashAlt />
            </button>
          )}
        </div>
      </div>

      {/* Ticket Count */}
      <div
        className={`text-xs w-fit px-3 py-1 font-semibold rounded-full ${getTicketColor(
          ticketCount
        )}`}
      >
        Tickets: {ticketCount}
      </div>

      {/* Fields */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-sm">
        {[...requiredFields].map((field) => (
          <div key={field}>
            <span className="font-semibold capitalize">
              {field.replace(/([A-Z])/g, " $1")}:
            </span>{" "}
            {fieldValue[field] || "N/A"}
          </div>
        ))}
      </div>

      {/* Location */}
      <div className="text-sm flex items-center gap-2 text-gray-600 mt-2">
        <FaMapMarkerAlt className="text-blue-600" />
        <span className="font-semibold">
          {mainLocation || "Unknown"} {location && `(${location})`}
        </span>
      </div>
    </div>
  );
};

export default InventoryCard;
