import React, { useContext, useState } from "react";
import InventoryCard from "../../../../Component/Cards/InventoryCard";
import EditInventoryModal from "../../../../Component/EditInventoryModal";
import { DataContext } from "../../../../context";

const InventoryList = ({ data = [], user_type, onEdit, refreshData }) => {
  const { apiDelete } = useContext(DataContext);

  const [editOpen, setEditOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);

  if (!data.length) {
    return <p className="text-center text-gray-500 py-6">No inventory found.</p>;
  }

  // OPEN EDIT MODAL
  const handleEdit = (item) => {
    setSelectedItem(item);
    setEditOpen(true);
  };

  // DELETE
  const handleDelete = async (item) => {
    if (!window.confirm("Are you sure you want to delete this inventory item?"))
      return;

    try {
      const result = await apiDelete(`/it-inventory/${item._id}`);

      if (result?.success) {
        alert("Inventory deleted successfully");
        refreshData && refreshData();
      } else {
        alert("Delete failed");
      }
    } catch (err) {
      console.error(err);
      alert("Something went wrong");
    }
  };

  return (
    <>
      <div className="space-y-4">
        {data.map((item, idx) => (
          <InventoryCard
            key={item._id || idx}
            inventory={item}
            user_type={user_type}
            onEdit={() => handleEdit(item)}
            onDelete={() => handleDelete(item)}
          />
        ))}
      </div>
      <EditInventoryModal
        open={editOpen}
        item={selectedItem}
        onClose={() => {
          setEditOpen(false);
          refreshData && refreshData();
        }}
      />
    </>
  );
};

export default InventoryList;
