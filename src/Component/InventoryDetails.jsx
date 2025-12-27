import React, { useEffect, useState, useContext } from "react";
import { useParams } from "react-router-dom";
import {
  FaTag, FaLaptop, FaMapMarkerAlt, FaBuilding, FaMicrochip,
  FaMobileAlt, FaCalendar, FaNetworkWired, FaCheckCircle,
  FaKeyboard, FaMousePointer, FaBarcode, FaDollarSign,
  FaList, FaUser, FaInfoCircle,
} from "react-icons/fa";
import { DataContext } from "../context";

/* ICON MAP */
const fieldIcons = {
  serialNo: <FaBarcode />,
  manufactureBy: <FaLaptop />,
  tagNoCpu: <FaTag />,
  operatingSystem: <FaMicrochip />,
  ram: <FaMicrochip />,
  storage: <FaMicrochip />,
  processor: <FaMicrochip />,
  category: <FaList />,
  subCategoery: <FaList />,
  brand: <FaMobileAlt />,
  model: <FaMobileAlt />,
  price: <FaDollarSign />,
  keyboard: <FaKeyboard />,
  mouse: <FaMousePointer />,
  displayTag: <FaTag />,
  keyboardTag: <FaTag />,
  mouseTag: <FaTag />,
  macAddress: <FaNetworkWired />,
  mainLocation: <FaMapMarkerAlt />,
  location: <FaMapMarkerAlt />,
  department: <FaBuilding />,
  domain: <FaNetworkWired />,
  statusExplain: <FaInfoCircle />,
  condition: <FaCheckCircle />,
  software: <FaList />,
  assignedTo: <FaUser />,
  purchaseDate: <FaCalendar />,
  warrantyExpiry: <FaCalendar />,
  status: <FaCheckCircle />,
};

const fieldLabels = {
  serialNo: "Serial No",
  manufactureBy: "Manufactured By",
  tagNoCpu: "CPU Tag Number",
  operatingSystem: "Operating System",
  ram: "RAM",
  storage: "Storage",
  processor: "Processor",
  category: "Category",
  subCategoery: "Sub Category",
  brand: "Brand",
  model: "Model",
  price: "Price",
  keyboard: "Keyboard",
  mouse: "Mouse",
  displayTag: "Display Tag",
  keyboardTag: "Keyboard Tag",
  mouseTag: "Mouse Tag",
  macAddress: "MAC Address",
  mainLocation: "Main Location",
  location: "Location",
  department: "Department",
  domain: "Domain",
  statusExplain: "Status Explanation",
  condition: "Condition",
  software: "Installed Software",
  assignedTo: "Assigned To",
  purchaseDate: "Purchase Date",
  warrantyExpiry: "Warranty Expiry",
  status: "Status",
};

const formatDate = (value) => {
  if (!value) return "N/A";
  const date = new Date(value);
  if (isNaN(date.getTime())) return "N/A";
  return date.toLocaleDateString("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const DetailsRow = ({ icon, label, value }) => (
  <div className="flex items-start gap-3 bg-white p-5 rounded-xl shadow-md border border-gray-100 hover:shadow-lg transition">
    <span className="text-orange-600 text-xl">{icon}</span>
    <div>
      <p className="text-xs text-gray-500 uppercase tracking-wide">{label}</p>
      <p className="font-semibold text-gray-800 mt-1 text-sm">
        {Array.isArray(value) ? value.join(", ") : value || "N/A"}
      </p>
    </div>
  </div>
);

export default function InventoryDetails() {
  const { id } = useParams();
  const { apiGet } = useContext(DataContext);

  const [item, setItem] = useState(null);
  const [filteredUpdates, setFilteredUpdates] = useState([]);

  /* Fetch item details */
  useEffect(() => {
    apiGet(`/it-inventory/${id}`, {}, (res) => {
      const data = res?.data || {};
      data.purchaseDate = formatDate(data.purchaseDate);
      data.warrantyExpiry = formatDate(data.warrantyExpiry);
      setItem(data);
    });
  }, [id]);

  /* Fetch ALL updates and filter for THIS ITEM */
  useEffect(() => {
    apiGet(`/inventory-last-updated`, {}, (res) => {
      if (!res?.data) return;

      // Ensure ID matches exactly
      const updates = res.data.filter((row) => String(row._id) === String(id));

      setFilteredUpdates(updates);
    });
  }, [id]);

  if (!item) return <p className="text-center py-10">Loading...</p>;

  return (
    <div className="p-6 space-y-12 max-w-6xl mx-auto">

      {/* HEADER */}
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-3 text-gray-900">
          <FaLaptop className="text-orange-600" />
          {item.tagNoCpu || item.displayTag || "Inventory Details"}
        </h1>

        <div className="flex flex-wrap gap-3 mt-2">
          <span className="px-4 py-1 rounded-full bg-gray-200 text-sm font-semibold">
            Category: {item.category}
          </span>
          <span className="px-4 py-1 rounded-full bg-blue-100 text-blue-700 text-sm font-semibold">
            Tickets: {item?.ticketCount || 0}
          </span>
        </div>
      </div>

      {/* DETAILS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
        {Object.keys(fieldIcons).map((key) => {
          const value = item[key];
          if (!value || (Array.isArray(value) && value.length === 0)) return null;

          return (
            <DetailsRow
              key={key}
              icon={fieldIcons[key]}
              label={fieldLabels[key]}
              value={value}
            />
          );
        })}
      </div>

      {/* LAST UPDATED — THIS ITEM ONLY */}
      <div className="p-4 bg-white shadow rounded-lg mt-10">
        <h2 className="text-xl font-bold mb-4">Last Updated — This Item Only</h2>

        {filteredUpdates.length === 0 ? (
          <p className="text-gray-500 text-sm">No update history found for this item.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="border px-3 py-2">#</th>
                  <th className="border px-3 py-2">Manufacture By</th>
                  <th className="border px-3 py-2">Category</th>
                  <th className="border px-3 py-2">Tag / Display</th>
                  <th className="border px-3 py-2">Description</th>
                  <th className="border px-3 py-2">Last Updated</th>
                </tr>
              </thead>

              <tbody>
                {filteredUpdates.map((row, idx) => (
                  <tr key={idx}>
                    <td className="border px-3 py-2 text-center">{idx + 1}</td>
                    <td className="border px-3 py-2">{row.manufactureBy || "N/A"}</td>
                    <td className="border px-3 py-2">{row.category || "N/A"}</td>
                    <td className="border px-3 py-2">
                      {row.tagNoCpu || row.displayTag || "N/A"}
                    </td>

                    {/* DESCRIPTION */}
                    <td className="border px-3 py-2 max-w-[280px]">
                      <div className="whitespace-pre-wrap break-words text-gray-800">
                        {row.description?.trim() ? row?.description : "No Description"}
                      </div>
                    </td>

                    <td className="border px-3 py-2">
                      {new Date(row.updatedAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
