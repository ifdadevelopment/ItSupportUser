import React from "react";

const AssignUserModal = ({ isOpen, onClose, users = [], onAssign }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
      <div className="bg-white w-[350px] rounded-xl p-6 shadow-xl">
        <h2 className="text-xl font-semibold mb-4 text-center">Assign Ticket</h2>

        <div className="space-y-3 max-h-[250px] overflow-y-auto">
          {users?.map((u) => (
            <button
              key={u._id}
              onClick={() => onAssign(u._id)}
              className="w-full text-left px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg"
            >
              {u.name}
            </button>
          ))}
        </div>

        <button
          onClick={onClose}
          className="w-full mt-5 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};

export default AssignUserModal;
