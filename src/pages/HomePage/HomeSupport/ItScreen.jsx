import React, { useState } from "react";
import { FaLaptopCode } from "react-icons/fa";
import AddItInventory from "../../../Component/AddItInventory";
import AddItemInventory from "../../../Component/AddItemInventory";
import SearchInventory from "../../../Component/SearchInventory";
import TechnicianHomePage from "../../../Component/TechnicianHomePage";

const tabs = [
  { id: "TechnicianHomePage", label: "Home" },
  { id: "AddItInventory", label: "Add Device" },
  { id: "AddItemInventory", label: "Purchase Record" },
  { id: "SearchInventory", label: "Lab & Office PCs" },
];

const ItScreenPage = ({ data, setData }) => {
  const [activeTab, setActiveTab] = useState("TechnicianHomePage");

  const renderComponent = () => {
    switch (activeTab) {
      case "TechnicianHomePage":
        return <TechnicianHomePage data={data} setData={setData} />;
      case "AddItInventory":
        return <AddItInventory />;
      case "AddItemInventory":
        return <AddItemInventory />;
      case "SearchInventory":
        return <SearchInventory />;
      default:
        return null;
    }
  };

  return (
    <div className="px-4 sm:px-6 lg:px-12 py-8 space-y-10 bg-gray-50 min-h-screen">
      <div className="flex items-center justify-start gap-3">
        <FaLaptopCode className="text-blue-600 text-4xl" />
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-800">
          IT Management
        </h2>
      </div>
      <div className="flex flex-wrap justify-start gap-4 border-b border-gray-300 pb-3">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`
              relative pb-2 text-[12px] sm:text-[19px] font-medium transition
              ${
                activeTab === tab.id
                  ? "text-blue-600 after:absolute after:left-0 after:right-0 after:-bottom-[3px] after:h-[2px] after:bg-blue-600"
                  : "text-gray-600 hover:text-blue-600"
              }
            `}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="w-full flex justify-center">
        <div className="w-full">{renderComponent()}</div>
      </div>
    </div>
  );
};

export default ItScreenPage;
