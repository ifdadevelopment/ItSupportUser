import React, { useContext, useEffect, useState, useRef } from "react";
import { DataContext } from "../../../context";
import { FaCube, FaTag, FaTrashAlt } from "react-icons/fa";
import { MdErrorOutline } from "react-icons/md";
import LoadingSpinner from "../../../Component/CustomLoader";
import { useParams } from "react-router-dom";

const InventoryItemHistoryPage = () => {
  const { apiGet, apiDelete, user } = useContext(DataContext);
  const [inventoryHistory, setInventoryHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const { itemKeyId } = useParams();
  const currentRequest = useRef(null);

  // ✅ Admin flag (single source of truth)
  const isAdmin = user?.user_type === "admin";

  useEffect(() => {
    let isActive = true;
    setLoading(true);
    setInventoryHistory([]);
    fetchInventoryHistory(isActive);
    return () => { isActive = false };
  }, [itemKeyId]);

  const fetchInventoryHistory = async (isActive) => {
    const requestId = Date.now();
    currentRequest.current = requestId;

    try {
      await apiGet(`/get-itemkey-history-detail/${itemKeyId}`, {}, (res) => {
        if (!isActive || currentRequest.current !== requestId) return;
        setInventoryHistory(Array.isArray(res.data) ? res.data : []);
      });
    } finally {
      if (isActive && currentRequest.current === requestId) {
        setLoading(false);
      }
    }
  };

  // ✅ FIXED ROUTE (kebab-case)
  const deleteItem = async (itemKey) => {
    await apiDelete(`/deleteItemkey-card/${itemKey}`);
    setInventoryHistory(prev => prev.filter(i => i._id !== itemKey));
  };

const deleteHistory = async (historyId, parentId) => {
  if (!historyId) {
    console.error("❌ usageId missing");
    return;
  }

  const res = await apiDelete(
    `/delete-itemkey-history-detail/${historyId}`
  );

  if (!res?.success) return;

  setInventoryHistory(prev =>
    prev.map(item =>
      item._id === parentId
        ? {
            ...item,
            usageHistory: item.usageHistory.filter(
              u => u._id !== historyId
            )
          }
        : item
    )
  );
};



  const renderCard = (item) => (
    <div
      key={item._id}
      className="bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-700 rounded-xl shadow-md p-6 mb-10 relative"
    >
      {/* ✅ ADMIN: delete itemKey */}
      {isAdmin && (
        <button
          onClick={() => deleteItem(item.itemKeyId)}
          className="absolute top-4 right-4 bg-red-600 text-white p-2 rounded-full hover:bg-red-700 transition"
        >
          <FaTrashAlt size={14} />
        </button>
      )}

      <h2 className="text-2xl font-semibold">{item.itemName}</h2>

      <div className="grid grid-cols-2 gap-4 my-6">
        <div className="flex items-center bg-green-100 p-4 rounded-lg">
          <FaTag className="text-green-700 text-xl mr-3" />
          <div>
            <p className="font-semibold">₹ {item.pricePerItem}</p>
            <p className="text-xs">Price per Item</p>
          </div>
        </div>

        <div className="flex items-center bg-blue-100 p-4 rounded-lg">
          <FaCube className="text-blue-700 text-xl mr-3" />
          <div>
            <p className="font-semibold">{item.quantityPurchased}</p>
            <p className="text-xs">Qty Purchased</p>
          </div>
        </div>
      </div>

      <h3 className="text-lg font-semibold mb-3">Usage History</h3>

      {(item.usageHistory || []).length > 0 ? (
        item.usageHistory.map((usage) => (
          <div
            key={usage._id}
            className="bg-gray-100 p-4 rounded-lg mb-2 relative"
          >
            {/* ✅ ADMIN: delete usage */}
            {isAdmin && (
              <button
                onClick={() => deleteHistory(usage._id, item._id)}
                className="absolute right-3 top-3 text-red-500 hover:text-red-700"
              >
                <FaTrashAlt size={13} />
              </button>
            )}

            <p><strong>Used By:</strong> {usage.usedBy}</p>
            <p><strong>Used In:</strong> {usage.usedIn}</p>
            <p><strong>Qty:</strong> {usage.quantityUsed}</p>
            <p>
              <strong>Date:</strong>{" "}
              {new Date(usage.dateUsed).toLocaleDateString()}
            </p>
          </div>
        ))
      ) : (
        <p className="text-gray-500 italic">No usage history available.</p>
      )}
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="w-full dark:bg-neutral-800 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {inventoryHistory.length > 0 ? (
          inventoryHistory.map(renderCard)
        ) : (
          <div className="text-center text-gray-500 dark:text-gray-400 mt-20 text-lg flex flex-col items-center gap-2">
            <MdErrorOutline className="text-4xl" />
            No inventory history available.
          </div>
        )}
      </div>
    </div>
  );
};

export default InventoryItemHistoryPage;
