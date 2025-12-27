import React, { useState, useEffect, useContext } from "react";
import { DataContext } from "../context";

// DISPLAY FIELDS
const DISPLAY_FIELDS = [
  "manufactureBy","brand","displayTag","department",
  "mainLocation","location","purchaseDate","warrantyExpiry",
  "status","price","condition","statusExplain",
  "keyboard","mouse","keyboardTag","mouseTag",
  "description"
];

// COMPUTER FIELDS
const COMPUTER_FIELDS = [
  "manufactureBy","brand","tagNoCpu","operatingSystem","ram",
  "storage","processor","macAddress","domain","software",
  "department","mainLocation","location","purchaseDate",
  "warrantyExpiry","status","price","condition","statusExplain",
  "keyboard","mouse","keyboardTag","mouseTag","displayTag",
  "description"
];

// REQUIRED SETS
const REQUIRED_DISPLAY = new Set([
  "manufactureBy","brand","displayTag","mainLocation","location","description"
]);

const REQUIRED_COMPUTERS = new Set([
  "manufactureBy","brand","tagNoCpu","operatingSystem","ram",
  "storage","processor","macAddress","mainLocation","location","domain",
  "description"
]);

const CONDITION_OPTIONS = ["Good", "Fair", "Poor", "Damaged"];
const STATUS_OPTIONS = ["available", "in-use", "repair", "retired"];

export default function EditInventoryModal({ open, onClose, item, refreshData }) {
  
  const { apiGet, apiPut } = useContext(DataContext);
  const [loadedItem, setLoadedItem] = useState(null);
  const [form, setForm] = useState({});
  
  // Load item
  useEffect(() => {
    if (open && item?._id) fetchItem();
  }, [open, item]);

  const fetchItem = async () => {
    const res = await apiGet(`/it-inventory/${item._id}`, {}, () => {}, () => {});
    const data = res?.data || null;

    setLoadedItem(data);
    setForm({
      ...data,
      condition: data?.condition || "Good",
      status: data?.status || "available"
    });
  };

  if (!open) return null;

  if (!loadedItem || typeof loadedItem !== "object") {
    return (
      <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 text-white text-xl">
        Error loading item...
      </div>
    );
  }

  const isComputer = loadedItem?.category === "Computers";
  const fields = isComputer ? COMPUTER_FIELDS : DISPLAY_FIELDS;
  const required = isComputer ? REQUIRED_COMPUTERS : REQUIRED_DISPLAY;

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleUpdate = async () => {
    for (let r of required) {
      if (!form[r] || form[r].toString().trim() === "") {
        alert(`${r} is required`);
        return;
      }
    }

    const res = await apiPut(`/it-inventory/${loadedItem._id}`, form);

    if (res?.success) {
      alert("Updated Successfully!");
      onClose();
      refreshData();
    } else {
      alert("Update Failed");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-3xl relative">

        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-red-600 text-2xl"
        >
          ✕
        </button>

        <h2 className="text-xl font-bold mb-4">
          Edit Inventory — {loadedItem.category}
        </h2>

        <div className="grid grid-cols-2 gap-4 max-h-[70vh] overflow-y-auto pr-2">

          {fields.map((field) => (
            <div
              key={field}
              className={`flex flex-col ${field === "description" ? "col-span-2" : ""}`}
            >
              <label className="text-sm text-gray-600 mb-1 capitalize">
                {field.replace(/([A-Z])/g, " $1")}
                {required.has(field) && <span className="text-red-600">*</span>}
              </label>

              {field === "description" ? (
                <textarea
                  className="border rounded p-2 h-28 resize-none w-full"
                  value={form[field] || ""}
                  onChange={(e) => handleChange(field, e.target.value)}
                />
              ) : field === "condition" ? (
                <select
                  className="border rounded p-2"
                  value={form.condition}
                  onChange={(e) => handleChange("condition", e.target.value)}
                >
                  {CONDITION_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              ) : field === "status" ? (
                <select
                  className="border rounded p-2"
                  value={form.status}
                  onChange={(e) => handleChange("status", e.target.value)}
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  className="border rounded p-2"
                  value={form[field] || ""}
                  onChange={(e) => handleChange(field, e.target.value)}
                />
              )}
            </div>
          ))}

        </div>

        <button
          onClick={handleUpdate}
          className="mt-4 w-full bg-blue-600 text-white py-2 rounded-lg font-semibold"
        >
          Update Inventory
        </button>
      </div>
    </div>
  );
}
