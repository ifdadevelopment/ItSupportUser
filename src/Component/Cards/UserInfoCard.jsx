import React, { useContext, useState } from "react";
import {
  FaUser,
  FaTicketAlt,
  FaSpinner,
  FaCheckCircle,
  FaTimesCircle,
  FaClock,
} from "react-icons/fa";
import Modal from "react-modal";
import { DataContext } from "../../context";

const UserInfoCard = ({ user, setData }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [button, setButton] = useState(false);
  const { apiPost, apiGet } = useContext(DataContext);

  const isActive = user?.active;

  const statusIcon = isActive ? (
    <FaCheckCircle className="text-green-600" />
  ) : (
    <FaTimesCircle className="text-red-500" />
  );

  const openModal = () => setIsModalOpen(true);
  const closeModal = () => setIsModalOpen(false);

  const formatDate = (d) =>
    new Date(d).toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    });

  /* ----------------- Deactivate User ----------------- */
  const confirmDeactivation = async () => {
    setButton(true);
    await apiPost(
      `/update-user/${user?._id}/`,
      { active: false },
      () => {},
      async () => {
        await apiGet("/home-page/", {}, setData);
        closeModal();
      }
    );
    setButton(false);
  };

  /* ----------------- Activate User (No modal) ----------------- */
  const handleActivate = async () => {
    setButton(true);
    await apiPost(
      `/update-user/${user?._id}/`,
      { active: true },
      () => {},
      async () => {
        await apiGet("/home-page/", {}, setData);
      }
    );
    setButton(false);
  };

  /* ----------------- User initials ----------------- */
  const initials = user?.name
    ? user.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()
    : "U";

  return (
    <div className="p-5 bg-white border border-gray-100 rounded-xl shadow-sm hover:shadow-lg hover:scale-[1.01] transition-all duration-200 w-full">

      {/* Header Section */}
      <div className="flex items-center gap-4 mb-4">
        <div className="w-12 h-12 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center text-lg font-bold">
          {initials}
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-800">
            {user?.name || "Unnamed"}
          </h3>
          <p className="text-sm text-gray-500">{user?.email}</p>

          <p className="text-xs text-gray-400 mt-1">
            Role: <span className="font-semibold">{user?.user_type?.toUpperCase()}</span>
          </p>

          <p className="text-xs text-gray-400">
            <FaClock className="inline mr-1" />
            Joined: {formatDate(user?.createdAt)}
          </p>
        </div>
      </div>

      {/* Status Row */}
      <div className="flex justify-between items-center mb-4 text-sm text-gray-600">
        <span className="flex items-center gap-1 bg-gray-100 border border-gray-200 px-2.5 py-1 rounded-md text-xs font-medium">
          {statusIcon}
          {isActive ? "Active" : "Inactive"}
        </span>

        <span className="flex items-center gap-2 text-sm">
          <FaTicketAlt className="text-gray-500" />
          {user?.ticketsRaised || 0} tickets
        </span>
      </div>

      {/* 🔥 Toggle Switch for Activation / Deactivation */}
      <div className="flex justify-between items-center mb-4">
        <span className="text-sm font-medium text-gray-700">Account Status</span>

        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            className="sr-only peer"
            checked={isActive}
            disabled={button}
            onChange={() => {
              if (isActive) openModal(); // deactivate → show modal
              else handleActivate();     // activate instantly
            }}
          />
          <div className="w-11 h-6 bg-gray-300 peer-focus:ring-2 peer-focus:ring-blue-500 rounded-full peer peer-checked:bg-green-500 transition"></div>
          <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full peer-checked:translate-x-5 transition"></div>
        </label>
      </div>

      {/* Old Deactivate Button (kept) */}
      <button
        onClick={openModal}
        disabled={!isActive}
        className={`w-full py-2.5 rounded-lg text-sm font-medium transition ${
          isActive
            ? "bg-red-600 text-white hover:bg-red-700 shadow-md"
            : "bg-gray-300 text-gray-500 cursor-not-allowed"
        }`}
      >
        {isActive ? "Deactivate User" : "User Inactive"}
      </button>

      {/* Confirmation Modal */}
      <Modal
        isOpen={isModalOpen}
        onRequestClose={closeModal}
        className="bg-white rounded-xl p-6 w-full sm:w-[380px] shadow-xl"
        overlayClassName="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center"
      >
        <h2 className="text-xl font-bold text-gray-800 text-center mb-2">
          Deactivate User?
        </h2>
        <p className="text-sm text-gray-600 text-center mb-6">
          You can reactivate this user later.
        </p>

        <div className="flex gap-3 justify-center">
          <button
            onClick={confirmDeactivation}
            className="w-36 py-2 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition"
          >
            {button ? (
              <FaSpinner className="animate-spin mx-auto" size={18} />
            ) : (
              "Yes, Deactivate"
            )}
          </button>

          <button
            onClick={closeModal}
            className="w-28 py-2 bg-gray-200 text-gray-800 font-medium rounded-lg hover:bg-gray-300 transition"
          >
            Cancel
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default UserInfoCard;
