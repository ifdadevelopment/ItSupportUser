import React, { useState, useContext } from "react";
import { BiFolderOpen } from "react-icons/bi";
import {
  FaUser,
  FaSync,
  FaClock,
  FaFlag,
  FaCheckCircle,
  FaHourglassHalf,
  FaExclamationTriangle,
  FaFileAlt,
  FaTrashAlt,
} from "react-icons/fa";
import { IoClose } from "react-icons/io5";
import { useNavigate } from "react-router-dom";
import { DataContext } from "../../context";

const formatDate = (date) => {
  try {
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    });
  } catch {
    return "—";
  }
};

const getPriorityIcon = (priority = "low") => {
  const icons = {
    high: <FaExclamationTriangle className="text-red-600" size={14} />,
    medium: <FaFlag className="text-yellow-600" size={14} />,
    low: <FaCheckCircle className="text-green-600" size={14} />,
  };
  return icons[priority.toLowerCase()] || icons.low;
};

const getStatusIcon = (status = "open") => {
  const icons = {
    open: <FaFlag className="text-blue-600" size={14} />,
    pending: <FaHourglassHalf className="text-orange-500" size={14} />,
    solved: <FaCheckCircle className="text-emerald-600" size={14} />,
  };
  return icons[status.toLowerCase()] || icons.open;
};

const getFileType = (url = "") => {
  const ext = url.split(".").pop()?.toLowerCase();
  if (["jpg", "jpeg", "png", "webp", "gif"].includes(ext)) return "image";
  return "file";
};

const SoftBadge = ({ icon, label }) => (
  <span className="flex items-center gap-1 text-[11px] font-medium text-gray-700 bg-gray-100 px-2.5 py-1 rounded-md border border-gray-200">
    {icon}
    {label}
  </span>
);

const TicketCard = ({ item, refresh }) => {
  const navigate = useNavigate();
  const { apiDelete, user } = useContext(DataContext);

  const [previewVisible, setPreviewVisible] = useState(false);
  const [previewImage, setPreviewImage] = useState("");

  const { _id, title, priority, status, category, requestedBy, assignedTo, createdAt, updatedAt } =
    item || {};

  const handleClick = () => _id && navigate(`/ticket-management/${_id}`);

  const handleAttachmentClick = (file) => {
    const type = getFileType(file.url);
    if (type === "image") {
      setPreviewImage(file.url);
      setPreviewVisible(true);
      return;
    }
    window.open(file.url, "_blank");
  };

  const handleDelete = async (e) => {
    e.stopPropagation();

    if (!window.confirm("Are you sure you want to delete this ticket?")) return;

    try {
      const res = await apiDelete(`/delete-ticket/${_id}`);

      if (res?.success) {
        // alert("Ticket deleted successfully");
        refresh && refresh();
      } else {
        alert(res?.message || "Failed to delete ticket");
      }
    } catch (err) {
      console.log("DELETE ERROR:", err);
      alert("Something went wrong while deleting ticket.");
    }
  };

  const isAdmin = user?.user_type === "admin" || user?.user_type === "superadmin";

  return (
    <>
      <div
        onClick={handleClick}
        className="relative bg-white border border-gray-300 my-2 hover:border-gray-200 hover:shadow-lg hover:scale-[1.01] transition-all cursor-pointer rounded-xl p-5 space-y-4"
      >
        {isAdmin && (
          <button
            onClick={handleDelete}
            className="absolute top-3 right-3 text-red-600 hover:text-red-800 p-1 rounded"
          >
            <FaTrashAlt size={16} />
          </button>
        )}

        {/* Header */}
        <div className="flex justify-between items-center pr-6">
          <h3 className="text-base sm:text-lg font-semibold text-gray-800 leading-tight line-clamp-2">
            {title || "Untitled Ticket"}
          </h3>
          <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-md font-mono">
            #{_id?.slice(-6)}
          </span>
        </div>

        {/* Meta */}
        <div className="flex gap-2 flex-wrap">
          <SoftBadge icon={getPriorityIcon(priority)} label={priority?.toUpperCase() || "LOW"} />
          <SoftBadge icon={getStatusIcon(status)} label={status?.toUpperCase() || "OPEN"} />

          {category && (
            <span className="flex items-center gap-1 text-[11px] font-medium text-gray-600 bg-gray-50 px-2.5 py-1 rounded-md border border-gray-200">
              <BiFolderOpen className="text-yellow-500" size={14} /> {category}
            </span>
          )}
        </div>

        {/* User Info */}
        <div className="grid sm:grid-cols-2 gap-2 text-sm text-gray-600">
          <div className="flex items-center gap-2">
            <FaUser className="text-gray-400" />
            <span className="truncate">By: {requestedBy?.name || "Unknown"}</span>
          </div>
          <div className="flex items-center gap-2">
            <FaUser className="text-gray-400" />
            <span className="truncate">Assigned: {assignedTo?.name || "Unassigned"}</span>
          </div>
        </div>

        {/* Dates */}
        <div className="grid sm:grid-cols-2 gap-2 text-xs text-gray-500">
          <div className="flex items-center gap-2">
            <FaClock className="text-gray-400" />
            Created: {formatDate(createdAt)}
          </div>
          <div className="flex items-center gap-2">
            <FaSync className="text-gray-400" />
            Updated: {formatDate(updatedAt)}
          </div>
        </div>

        {/* Attachments */}
        {item.attachments?.length > 0 && (
          <div>
            <p className="font-semibold text-sm mb-1">Attachments</p>

            <div className="flex flex-wrap gap-2">
              {item.attachments.map((file, idx) => (
                <button
                  key={idx}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleAttachmentClick(file);
                  }}
                  className="flex items-center bg-indigo-50 px-2 py-1 rounded-lg hover:bg-indigo-100"
                >
                  {getFileType(file.url) === "image" ? (
                    <img src={file.url} className="w-5 h-5 rounded-md object-cover mr-2" />
                  ) : (
                    <FaFileAlt className="text-indigo-800 text-xl mr-2" />
                  )}

                  <span className="text-xs truncate max-w-[120px]">
                    {file.originalName || `${idx + 1}`}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Image Preview */}
      {previewVisible && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50">
          <button
            className="absolute top-5 right-5 text-white text-3xl"
            onClick={() => setPreviewVisible(false)}
          >
            <IoClose />
          </button>

          <img
            src={previewImage}
            className="max-w-full max-h-[80vh] object-contain rounded-lg shadow-2xl"
          />
        </div>
      )}
    </>
  );
};

export default TicketCard;
