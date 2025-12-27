import React, { useEffect, useState, useContext } from "react";
import {
  IoCloseCircle,
  IoDocumentTextOutline,
  IoLocationOutline,
  IoTimeOutline,
  IoConstructOutline,
  IoCheckmarkDoneOutline,
  IoGridOutline,
  IoVideocamOutline,
  IoDocumentOutline,
} from "react-icons/io5";
import { BiFolderOpen } from "react-icons/bi";
import { FaFileAlt, FaUser, FaClock, FaSync, FaExclamationTriangle, FaFlag, FaHourglassHalf, FaCheckCircle } from "react-icons/fa";
import dayjs from "dayjs";
import { DataContext } from "../context";
import { useNavigate } from "react-router-dom";
const fileType = (url = "") => {
  const ext = url.split(".").pop()?.toLowerCase();
  if (["jpg", "jpeg", "png", "webp", "gif"].includes(ext)) return "image";
  if (ext === "pdf") return "pdf";
  if (["doc", "docx"].includes(ext)) return "doc";
  if (["xls", "xlsx", "csv"].includes(ext)) return "xls";
  if (["mp4", "mov"].includes(ext)) return "video";
  return "file";
};

const getFileType = fileType;

const TechnicianHomePage = ({ data, getDataFunc }) => {
  const { socket, user } = useContext(DataContext);
  const navigate = useNavigate();

  const [previewVisible, setPreviewVisible] = useState(false);
  const [previewImage, setPreviewImage] = useState("");

  if (!data) return null;

  const { summary, tickets } = data;
  const handleNavigate = (heading, filter) => {
    navigate("/ticket-status", {
      state: { params: { heading, filter } },
    });
  };
  useEffect(() => {
    if (!socket) return;
    const refresh = () => getDataFunc();

    socket.on("ticket_raised", refresh);
    socket.on("update_ticket_status", refresh);

    return () => {
      socket.off("ticket_raised", refresh);
      socket.off("update_ticket_status", refresh);
    };
  }, [socket]);
  const SummaryCard = ({ label, value, icon, bg, color, onClick }) => (
    <div
      onClick={onClick}
      className="w-full cursor-pointer p-6 rounded-xl bg-white shadow-sm hover:shadow-md hover:-translate-y-1 transition flex flex-col items-center text-center"
      style={{ backgroundColor: bg }}
    >
      <div className="text-4xl" style={{ color }}>{icon}</div>
      <p className="text-2xl font-bold text-gray-900 mt-2">{value || 0}</p>
      <p className="text-sm text-gray-600">{label}</p>
    </div>
  );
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
      "in-progress": <FaSync className="text-yellow-600" size={14} />,
      resolved: <FaCheckCircle className="text-emerald-600" size={14} />,
    };
    return icons[status.toLowerCase()] || icons.open;
  };

  const SoftBadge = ({ icon, label }) => (
    <span className="flex items-center gap-1 text-[11px] font-medium text-gray-700 bg-gray-100 px-2.5 py-1 rounded-md border border-gray-200">
      {icon}
      {label}
    </span>
  );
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
  const getFileType = (url = "") => {
    const ext = url.split(".").pop()?.toLowerCase();
    if (["jpg", "jpeg", "png", "webp", "gif"].includes(ext)) return "image";
    return "file";
  };
  const TicketCard = ({ item }) => {
    const navigate = useNavigate();
    const handleClick = () => navigate(`/ticket-management/${item._id}`);

    const handleAttachmentClick = (file) => {
      if (getFileType(file.url) === "image") {
        setPreviewImage(file.url);
        setPreviewVisible(true);
      } else {
        window.open(file.url, "_blank");
      }
    };

    return (
      <>
        <div
          onClick={handleClick}
          className="relative bg-white border border-gray-300 my-2 hover:border-gray-200 
        hover:shadow-lg hover:scale-[1.01] transition-all cursor-pointer rounded-xl p-5 space-y-4"
        >
          {/* Header */}
          <div className="flex justify-between items-center pr-6">
            <h3 className="text-base sm:text-lg font-semibold text-gray-800 leading-tight line-clamp-2">
              {item.title || "Untitled Ticket"}
            </h3>
            <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-md font-mono">
              #{item._id?.slice(-6)}
            </span>
          </div>

          {/* Meta */}
          <div className="flex gap-2 flex-wrap">
            <SoftBadge
              icon={getPriorityIcon(item.priority)}
              label={item.priority?.toUpperCase() || "LOW"}
            />

            <SoftBadge
              icon={getStatusIcon(item.status)}
              label={item.status?.toUpperCase() || "OPEN"}
            />

            {item.category && (
              <span className="flex items-center gap-1 text-[11px] font-medium text-gray-600 bg-gray-50 px-2.5 py-1 rounded-md border border-gray-200">
                <BiFolderOpen className="text-yellow-500" size={14} />
                {item.category}
              </span>
            )}
          </div>

          {/* User Info */}
          <div className="grid sm:grid-cols-2 gap-2 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <FaUser className="text-gray-400" />
              <span className="truncate">By: {item.requestedBy?.name || "Unknown"}</span>
            </div>
            <div className="flex items-center gap-2">
              <FaUser className="text-gray-400" />
              <span className="truncate">Assigned: {item.assignedTo?.name || "Unassigned"}</span>
            </div>
          </div>

          {/* Dates */}
          <div className="grid sm:grid-cols-2 gap-2 text-xs text-gray-500">
            <div className="flex items-center gap-2">
              <FaClock className="text-gray-400" />
              Created: {formatDate(item.createdAt)}
            </div>
            <div className="flex items-center gap-2">
              <FaSync className="text-gray-400" />
              Updated: {formatDate(item.updatedAt)}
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
                      <img
                        src={file.url}
                        className="w-5 h-5 rounded-md object-cover mr-2"
                      />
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
              ✕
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

  return (
    <div className="px-4 sm:px-6 lg:px-12 py-8 bg-gray-50 min-h-screen">
      <h2 className="text-3xl font-bold mb-6">Technician Overview</h2>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5 mb-10">
        <SummaryCard
          label="Total Tickets"
          value={summary?.totalTicket}
          icon={<IoDocumentTextOutline />}
          bg="#E3F2FD"
          color="#2563EB"
          onClick={() => handleNavigate("Total Tickets", {})}
        />

        <SummaryCard
          label="Assigned Tickets"
          value={summary?.totalAssigned}
          icon={<IoDocumentTextOutline />}
          bg="#E3F2FD"
          color="#2563EB"
          onClick={() =>
            handleNavigate("Assigned Tickets", { assignedTo: user?._id })
          }
        />

        <SummaryCard
          label="Pending"
          value={summary?.pendingAssigned}
          icon={<IoTimeOutline />}
          bg="#FFF3E0"
          color="#F59E0B"
          onClick={() => handleNavigate("Pending Tickets", { status: "pending" })}
        />

        <SummaryCard
          label="In Progress"
          value={summary?.inProgress}
          icon={<IoConstructOutline />}
          bg="#DBEAFE"
          color="#3B82F6"
          onClick={() =>
            handleNavigate("In Progress Tickets", { status: "in-progress" })
          }
        />

        <SummaryCard
          label="Resolved"
          value={summary?.resolvedByTech}
          icon={<IoCheckmarkDoneOutline />}
          bg="#E8F5E9"
          color="#16A34A"
          onClick={() =>
            handleNavigate("Resolved Tickets", { status: "resolved" })
          }
        />
      </div>

      {/* Latest Tickets */}
      <h3 className="text-xl font-semibold mb-4">Recent Raised Tickets</h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {tickets.length > 0 ? (
          tickets.map((ticket) => <TicketCard key={ticket._id} item={ticket} />)
        ) : (
          <p className="text-gray-500 text-sm col-span-full">No tickets available.</p>
        )}
      </div>
    </div>
  );
};

export default TechnicianHomePage;
