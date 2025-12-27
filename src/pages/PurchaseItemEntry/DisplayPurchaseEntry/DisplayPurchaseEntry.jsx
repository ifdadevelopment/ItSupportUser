import React, { useContext, useEffect, useState } from "react";
import PurchaseItemCard from "../../../Component/Cards/PurchaseInventoryCard";
import { DataContext } from "../../../context";
import { FaSearch } from "react-icons/fa";
import SelfModal from "../../../Component/SelfModal/SelfModal";
import FilterPurchaseEntry from "./FilterPurchaseEntry";
import LoadingSpinner from "../../../Component/CustomLoader";
import AddPurchaseKeyForm from "../PurchaseItemForm/AddKeyPurchaseForm";
import InventoryItemHistoryPage from "../PurchaseEntryHistory/PurchaseEntryHistory";
import AddPurchaseEntry from "../AddPurchaseEntry/AddPurchaseEntry";

const DisplayPurchaseEntry = () => {
  const { apiGet } = useContext(DataContext);

  const [originalItems, setOriginalItems] = useState([]);
  const [purchaseItems, setPurchaseItem] = useState();
  const [showAddPurchaseEntryForm, setShowAddPurchaseEntryForm] = useState(false);

  const [showFilter, setShowFilter] = useState(false);
  const [showAddKeyForm, setShowAddKeyForm] = useState(false);
  const [showHistoryForm, setShowHistoryForm] = useState(false);
  const refreshItems = async () => {
    apiGet("/get-inventory-items/", {}, (res) => {
      setOriginalItems(res.data);
      setPurchaseItem(res.data);
    });
  };
  useEffect(() => {
    refreshItems();
  }, []);

  if (!purchaseItems) {
    return <LoadingSpinner />;
  }

  return (
    <>
      <section className="bg-[#f5f5f5] px-4 py-6 flex justify-center items-start">
        <div className="w-full max-w-6xl rounded-2xl h-[80vh] bg-white shadow-md border border-gray-200 dark:border-gray-700 flex flex-col overflow-hidden">
          <div className="sticky top-0 z-10 bg-white px-6 py-6 border-b border-gray-200 dark:border-neutral-700">
            <div className="w-full mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="relative flex-1 group transition">
                <input
                  type="text"
                  placeholder="Try 'HP', 'KC64', 'Reception'..."
                  readOnly
                  onClick={() => setShowFilter(true)}
                  className="w-full py-3 pl-12 pr-4 rounded-full text-sm bg-gray-100 dark:bg-neutral-800
                     border border-gray-300 dark:border-gray-600 text-gray-800 dark:text-white 
                     placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none 
                     focus:ring-2 focus:ring-blue-500 cursor-pointer"
                />
                <FaSearch className="absolute left-4 top-3.5 text-gray-400 group-hover:text-blue-500 transition" />
              </div>

              <button
                onClick={() => setShowAddKeyForm(true)}
                className="cursor-pointer bg-blue-600 text-white text-sm px-5 py-2.5 rounded-full shadow hover:bg-blue-700 transition"
              >
                Add Key
              </button>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto px-6 py-6">
            {!purchaseItems ? (
              <p className="text-gray-500 dark:text-gray-400 text-sm">Loading...</p>
            ) : purchaseItems.length > 0 ? (
              <div>
                {purchaseItems.map((item) => (
                  <PurchaseItemCard
                    key={item._id}
                    item={item}
                    setIsItemOpen={setShowHistoryForm}
                    setShowAddPurchaseEntryForm={setShowAddPurchaseEntryForm}
                    refresh={refreshItems}    
                  />
                ))}
              </div>
            ) : (
              <p className="text-center text-sm text-gray-500 dark:text-gray-400">
                No purchase entries found.
              </p>
            )}
          </div>
        </div>
      </section>
      <SelfModal
        ModuleCompItem={FilterPurchaseEntry}
        isItemOpen={showFilter}
        setIsItemOpen={setShowFilter}
        position=""
        data={originalItems}
        setData={setPurchaseItem}
      />
      <SelfModal
        ModuleCompItem={AddPurchaseKeyForm}
        isItemOpen={showAddKeyForm}
        getData={refreshItems}           
        setIsItemOpen={setShowAddKeyForm}
        position=""
      />
      <SelfModal
        ModuleCompItem={AddPurchaseEntry}
        isItemOpen={showAddPurchaseEntryForm}
        getData={refreshItems}           
        setIsItemOpen={setShowAddPurchaseEntryForm}
        position=""
      />
      <SelfModal
        ModuleCompItem={InventoryItemHistoryPage}
        isItemOpen={showHistoryForm}
        setIsItemOpen={setShowHistoryForm}
        position=""
      />
    </>
  );
};

export default DisplayPurchaseEntry;
