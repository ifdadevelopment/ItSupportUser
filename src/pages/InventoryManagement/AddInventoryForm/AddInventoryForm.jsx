import { useContext, useState } from "react";
import {
  FaCube,
  FaTags,
  FaDesktop,
  FaLaptop,
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaBuilding,
  FaNetworkWired,
  FaFileAlt,
  FaUsers,
  FaMemory,
  FaHdd,
  FaFileImport,
  FaFileExport,
  FaFileExcel
} from "react-icons/fa";

import DynamicForm from "../../../Component/ComonForm/CommonForm";
import logo from "../../../assets/img/logo.png";
import { locationData } from "../../../config";
import axios from "axios";
import { toast } from "react-toastify";
import { API_BASE_URL } from "../../../config";
import { DataContext } from "../../../context";
const DISPLAY_FIELD_KEYS = new Set([
  "manufactureBy",
  "brand",
  "displayTag",
  "department",
  "mainLocation",
  "location",
  "purchaseDate",
  "warrantyExpiry",
  "status",
  "price",
]);

const COMPUTER_FIELD_KEYS = new Set([
  "manufactureBy",
  "brand",
  "tagNoCpu",
  "macAddress",
  "operatingSystem",
  "software",
  "ram",
  "storage",
  "processor",
  "department",
  "mainLocation",
  "location",
  "purchaseDate",
  "warrantyExpiry",
  "status",
  "domain",
  "price",
]);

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

export default function AddInventoryForm({ setIsItemOpen, getData }) {
  const [subLocations, setSubLocations] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("Computers");
  const { checkSession } = useContext(DataContext);
  const handleBulkImport = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const freshToken = await checkSession();
      if (!freshToken) return;

      const formData = new FormData();
      formData.append("file", file);

      const res = await axios.post(`${API_BASE_URL}/inventory/import-excel`, formData, {
        headers: {
          Authorization: `Bearer ${freshToken}`,
          "Content-Type": "multipart/form-data",
        },
      });

      toast.success(`Imported: ${res.data.inserted}, Updated: ${res.data.updated}`);
      getData();
    } catch (err) {
      console.error(err);
      toast.error("Import failed");
    } finally {
      e.target.value = "";
    }
  };

  const handleExport = async () => {
    try {
      const freshToken = await checkSession();
      if (!freshToken) return;

      const res = await axios.get(`${API_BASE_URL}/inventory/export-excel`, {
        headers: { Authorization: `Bearer ${freshToken}` },
      });

      if (!res.data?.fileBase64) return toast.error("Export failed");

      const link = document.createElement("a");
      link.href =
        `data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,${res.data.fileBase64}`;
      link.download = res.data.fileName || "ITInventoryExport.xlsx";
      link.click();
    } catch (err) {
      console.error(err);
      toast.error("Export failed");
    }
  };

  const handleDownloadTemplate = async () => {
    try {
      const freshToken = await checkSession();
      if (!freshToken) return;

      const res = await axios.get(`${API_BASE_URL}/inventory/template`, {
        headers: { Authorization: `Bearer ${freshToken}` },
      });

      if (!res.data?.fileBase64) return toast.error("Template failed");

      const link = document.createElement("a");
      link.href =
        `data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,${res.data.fileBase64}`;
      link.download = res.data.fileName || "ITInventoryTemplate.xlsx";
      link.click();
    } catch (err) {
      console.error(err);
      toast.error("Template failed");
    }
  };


  const allFields = [
    {
      name: "category",
      type: "select",
      label: "Category",
      placeholder: "Select category",
      icon: FaCube,
      required: true,
      defaultValue: "Computers",
      options: [
        { label: "Computers", value: "Computers" },
        { label: "Display", value: "Display" },
      ],
      onChange: (value) => setSelectedCategory(value),
    },

    {
      name: "manufactureBy",
      type: "text",
      label: "Item Name / Manufacturer",
      placeholder: "Enter item name",
      icon: FaCube,
    },

    { name: "brand", type: "text", label: "Brand", placeholder: "Enter brand", icon: FaTags },
    { name: "model", type: "text", label: "Model", placeholder: "Enter model", icon: FaTags },

    { name: "displayTag", type: "text", label: "Tag No (Monitor)", placeholder: "Enter monitor tag number", icon: FaDesktop },
    { name: "tagNoCpu", type: "text", label: "Tag No (CPU)", placeholder: "Enter CPU tag number", icon: FaDesktop },

    { name: "ram", type: "text", label: "RAM", placeholder: "Enter RAM", icon: FaMemory },
    { name: "storage", type: "text", label: "Storage", placeholder: "Enter storage capacity", icon: FaHdd },
    { name: "processor", type: "text", label: "Processor", placeholder: "Enter processor", icon: FaLaptop },
    { name: "software", type: "text", label: "Installed Software", placeholder: "Example: MS Office", icon: FaFileAlt },
    { name: "operatingSystem", type: "text", label: "Operating System", placeholder: "Enter OS", icon: FaFileAlt },

    { name: "macAddress", type: "text", label: "MAC Address", placeholder: "AA:BB:CC:DD:EE", icon: FaNetworkWired },
    { name: "macAddressRouter", type: "text", label: "Router MAC", placeholder: "AA:BB:CC:DD:EE", icon: FaNetworkWired },

    { name: "price", type: "number", label: "Price", placeholder: "Enter price", icon: FaTags },

    {
      name: "status",
      type: "select",
      label: "Status",
      placeholder: "Select status",
      icon: FaFileAlt,
      options: [
        { label: "Available", value: "available" },
        { label: "In-Use", value: "in-use" },
        { label: "Repair", value: "repair" },
        { label: "Retired", value: "retired" },
      ],
    },

    {
      name: "department",
      type: "select",
      label: "Department",
      placeholder: "Select department",
      icon: FaUsers,
      options: [
        { label: "Basic Lab", value: "Basic Lab" },
        { label: "Graphic Lab", value: "Graphic Lab" },
        { label: "Backend", value: "Backend" },
        { label: "Counselor", value: "Counselor" },
        { label: "HR", value: "HR" },
        { label: "Server", value: "Server" },
      ],
    },

    {
      name: "mainLocation",
      type: "select",
      label: "Main Location",
      placeholder: "Select main location",
      icon: FaMapMarkerAlt,
      options: [
        { label: "Kalkaji G33", value: "Kalkaji G33" },
        { label: "Kalkaji H18", value: "Kalkaji H18" },
        { label: "Badarpur", value: "Badarpur" },
      ],
      onChange: (value, setFieldValue) => {
        const loc = locationData.find((l) => l.key === value);
        setSubLocations(loc?.subLocations || []);
        setFieldValue("location", "");
      },
    },
    {
      name: "location",
      type: "select",
      label: "Location",
      placeholder: "Select location",
      icon: FaBuilding,
      dynamic: true,
      key: subLocations.length,
      options: subLocations.map((l) => ({
        label: l.label,
        value: l.key,
      })),
    },
    { name: "purchaseDate", type: "date", label: "Purchase Date", placeholder: "Select purchase date", icon: FaCalendarAlt },
    { name: "warrantyExpiry", type: "date", label: "Warranty Expiry", placeholder: "Select warranty expiry", icon: FaCalendarAlt },
    { name: "description", type: "textarea", label: "Description", placeholder: "Enter notes", icon: FaFileAlt },
    {
      name: "domain",
      type: "select",
      label: "Domain",
      placeholder: "Select domain",
      icon: FaFileAlt,
      options: [
        { label: "ifda.local", value: "ifda.local" },
        { label: "workgroup", value: "workgroup" },
      ],
    },
  ];

  const fieldsWithRequiredApplied = allFields.map((field) => {
    const isDisplayReq = selectedCategory === "Display" && REQUIRED_FOR_DISPLAY.has(field.name);
    const isComputerReq = selectedCategory === "Computers" && REQUIRED_FOR_COMPUTERS.has(field.name);

    const isRequired = isDisplayReq || isComputerReq;

    return {
      ...field,
      required: isRequired,
      inputClass: "outline-none",
      label: isRequired ? (
        <span>
          {field.label} <span className="text-red-600">*</span>
        </span>
      ) : field.label,
    };
  });

  const filteredFields = fieldsWithRequiredApplied.filter((field) => {
    if (field.name === "category") return true;
    if (selectedCategory === "Display") return DISPLAY_FIELD_KEYS.has(field.name);
    if (selectedCategory === "Computers") return COMPUTER_FIELD_KEYS.has(field.name);
    return true;
  });

  const buttonTitle = selectedCategory === "Display" ? "Add New Display" : "Add New PC";

  return (
    <div className="space-y-6">
      <div className="bg-white p-4 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-3">Bulk Inventory Tools</h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">

          <label className="cursor-pointer" title="Import Excel / CSV">
            <input
              type="file"
              accept=".csv,.xlsx,.xls"
              className="hidden"
              onChange={handleBulkImport}
            />
            <div className="bg-blue-600 text-white py-2 rounded text-center hover:bg-blue-700 flex items-center justify-center gap-2">
              <FaFileImport /> <span>Import</span>
            </div>
          </label>

          <button
            title="Export Inventory"
            className="bg-green-600 text-white py-2 rounded hover:bg-green-700 flex items-center justify-center gap-2"
            onClick={handleExport}
          >
            <FaFileExport /> <span>Export</span>
          </button>

          <button
            title="Download Template"
            className="bg-orange-600 text-white py-2 rounded hover:bg-orange-700 flex items-center justify-center gap-2"
            onClick={handleDownloadTemplate}
          >
            <FaFileExcel /> <span>Template</span>
          </button>

        </div>
      </div>
      <DynamicForm
        fields={filteredFields}
        heading="Add New Lab & Office Inventory"
        buttonTitle={buttonTitle}
        initialValues={{ category: "Computers" }}
        getData={getData}
        label="label"
        postUrl="/add-it-inventory/"
        theme="light"
        setIsItemOpen={setIsItemOpen}
        logo={logo}
      />
    </div>
  );
}
