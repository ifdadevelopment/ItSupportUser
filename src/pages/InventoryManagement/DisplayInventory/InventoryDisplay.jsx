import React, { useContext, useEffect, useState } from "react";
import SelfModal from "../../../Component/SelfModal/SelfModal";
import { FaSearch } from "react-icons/fa";
import SearchInventoryForm from "./InventoryFilter";
import InventoryList from "./InventorySupport/InventoryList";
import { DataContext } from "../../../context";
import LoadingSpinner from "../../../Component/CustomLoader";
import AddInventoryForm from "../AddInventoryForm/AddInventoryForm";
import TotalResult from "../../../Component/TotalResults";

const InventoryDisplayScreen = () => {
  const [showModal, setShowModal] = useState(false);
  const [showAddInventoryForm, setShowAddInventoryForm] = useState(false);
  const [data, setData] = useState();
  const { apiGet } = useContext(DataContext);

  const fetchData = async (params = {}) => {
    await apiGet("/get-it-inventory/", params, setData);
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (!data) return <LoadingSpinner />;

  return (
    <>
      <section className="bg-[#f5f5f5] dark:bg-neutral-800 px-2 sm:px-4 py-4 sm:py-6 flex justify-center items-start">
        <div className="w-full max-w-6xl h-[85vh] rounded-xl sm:rounded-2xl bg-white dark:bg-neutral-900 shadow-md border border-gray-200 dark:border-gray-700 flex flex-col overflow-hidden">
          <div className="sticky top-0 z-10 bg-white dark:bg-neutral-900 px-3 sm:px-8 py-4 sm:py-6 border-b border-gray-200 dark:border-neutral-700">
            <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
              <div className="relative w-full sm:flex-1">
                <input
                  type="text"
                  placeholder="Try 'HP', 'KC64', 'Reception'..."
                  readOnly
                  onClick={() => setShowModal(true)}
                  className="w-full py-2.5 sm:py-3 pl-11 pr-4 rounded-full text-sm bg-gray-100 dark:bg-neutral-800 border border-gray-300 dark:border-gray-600 text-gray-800 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
                />
                <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              </div>
              <div className="w-full sm:w-40 text-center sm:text-left">
                <TotalResult count={data.data.length} title=" " message="Results" />
              </div>
              <button
                onClick={() => setShowAddInventoryForm(true)}
                className="w-full sm:w-[180px] bg-blue-600 text-white text-sm px-6 py-2.5 sm:py-3 rounded-full shadow-lg hover:bg-blue-700 focus:ring-4 focus:ring-blue-500 transition-all"
              >
                Add New
              </button>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto px-3 sm:px-6 py-4 sm:py-6">
            {data?.data?.length ? (
              <InventoryList data={data.data} />
            ) : (
              <div className="text-center text-gray-500 dark:text-gray-400 text-sm py-10">
                No inventory items found.
              </div>
            )}
          </div>
        </div>
      </section>
      <SelfModal
        ModuleCompItem={SearchInventoryForm}
        isItemOpen={showModal}
        setIsItemOpen={setShowModal}
        setData={setData}
      />
      <SelfModal
        ModuleCompItem={AddInventoryForm}
        isItemOpen={showAddInventoryForm}
        setIsItemOpen={setShowAddInventoryForm}
        getData={fetchData}
        setData={setData}
      />
    </>
  );
};

export default InventoryDisplayScreen;
