import React, { useEffect, useState } from "react";
import dayjs from "dayjs";
import {
  IoDocumentTextOutline,
  IoAlbumsOutline,
  IoCheckmarkDoneOutline,
  IoTimeOutline,
  IoPricetagOutline,
  IoLocationOutline,
  IoClose,
  IoAddCircleOutline
} from "react-icons/io5";
import TicketRaiseModal from "../../../Component/TicketRaiseModal.jsx";
import { useContext } from "react";
import { DataContext } from "../../../context.jsx";
import TicketCard from "../../../Component/Cards/TicketCards.jsx";

const getFileType = (url = "") => {
  const ext = url.split(".").pop()?.toLowerCase();
  if (["jpg", "jpeg", "png", "webp", "gif"].includes(ext)) return "image";
  if (ext === "pdf") return "pdf";
  if (["doc", "docx"].includes(ext)) return "doc";
  if (["xls", "xlsx", "csv"].includes(ext)) return "xls";
  return "file";
};

const UserHome = ({ data, refresh }) => {
  const [openRaiseModal, setOpenRaiseModal] = useState(false);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);
  const { ticketSummary, tickets, } = data;
  const { socket, getDataFunc } = useContext(DataContext);
  useEffect(() => {
    if (!socket) return;
    const refresh = () => getDataFunc();
    socket.on("inventory_update", refresh);
    socket.on("update_ticket_status", refresh);
    return () => {
      socket.off("inventory_update", refresh);
      socket.off("update_ticket_status", refresh);
    };
  }, [socket, getDataFunc]);

  const handleOpenAttachment = (file, type) => {
    if (type === "image") {
      setPreviewImage(file.url);
      setPreviewVisible(true);
      return;
    }
    window.open(file.url, "_blank");
  };

  const submitNewTicket = async (formData) => {
    const res = await fetch("/raise-ticket", {
      method: "POST",
      body: formData
    });
    const json = await res.json();

    if (json.success) {
      alert("Ticket Created Successfully!");
      setOpenRaiseModal(false);
      getDataFunc();
    } else {
      alert(json.message || "Error");
    }
  };

  const renderTicketCard = (item) => (
    <div
      key={item._id}
      className="bg-white rounded-xl shadow-sm px-4 py-3 mb-4 hover:shadow-md transition cursor-pointer"
    >
      <div className="flex items-center mb-2">
        <IoDocumentTextOutline className="text-[22px] text-indigo-900" />
        <span className="ml-2 font-semibold text-slate-900">{item.title}</span>
      </div>

      <div className="mb-2">
        <div className="flex items-center mb-1">
          <IoPricetagOutline className="text-gray-500" />
          <span className="ml-1 text-sm">{item.ticketId}</span>
        </div>
        <div className="flex items-center mb-1">
          <IoLocationOutline className="text-gray-500" />
          <span className="ml-1 text-sm">{item.location}</span>
        </div>
        <p className="text-xs ml-5 text-gray-500">
          {item.resolvedDate
            ? `Resolved at ${dayjs(item.resolvedDate).format("DD MMM YYYY, hh:mm A")}`
            : "Not resolved yet"}
        </p>
      </div>

      {item.attachments?.length > 0 && (
        <div className="mt-2">
          <p className="font-semibold text-sm mb-2">Attachments</p>
          <div className="flex flex-wrap gap-2">
            {item.attachments.map((fileObj, idx) => {
              const type = getFileType(fileObj.url);
              return (
                <button
                  key={idx}
                  onClick={() => handleOpenAttachment(fileObj, type)}
                  className="bg-indigo-50 flex items-center px-2 py-1 rounded-lg hover:bg-indigo-100"
                >
                  {type === "image" ? (
                    <img src={fileObj.url} className="w-10 h-10 rounded-md mr-2 object-cover" />
                  ) : (
                    <IoDocumentTextOutline className="text-indigo-900 text-xl mr-2" />
                  )}
                  <span className="text-xs truncate max-w-[150px]">
                    {fileObj.originalName || "File"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-slate-200">
        <div className="
      max-w-6xl mx-auto 
      px-4 md:px-6 
      py-3 md:py-4 
      flex flex-col md:flex-row 
      justify-between 
      items-start md:items-center 
      gap-3 md:gap-0
    "
        >
          {/* Title */}
          <h1 className="text-xl md:text-2xl font-bold text-slate-900 tracking-tight">
            User Dashboard
          </h1>

          {/* Button */}
          <button
            className="
        flex items-center gap-2 
        bg-black text-white 
        px-4 py-2 md:px-5 md:py-2.5 
        rounded-full 
        hover:bg-gray-900 
        transition
        w-full md:w-auto 
        justify-center
      "
            onClick={() => setOpenRaiseModal(true)}
          >
            <IoAddCircleOutline size={20} className="md:size-[22px]" />
            <span className="font-medium text-sm md:text-base">Raise Ticket</span>
          </button>
        </div>
      </header>


      {/* Main */}
      <main className="max-w-6xl mx-auto px-6 py-6">
        {/* Overview Section */}
        <h2 className="text-xl font-bold text-slate-800 mb-4">Overview</h2>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          <div className="bg-blue-50 p-5 rounded-xl shadow-sm border border-blue-100 text-center">
            <IoAlbumsOutline className="text-blue-600 text-4xl mx-auto mb-1" />
            <p className="text-2xl font-bold">{ticketSummary?.total}</p>
            <p className="text-sm text-slate-600">Total Tickets</p>
          </div>

          <div className="bg-green-50 p-5 rounded-xl shadow-sm border border-green-100 text-center">
            <IoCheckmarkDoneOutline className="text-green-600 text-4xl mx-auto mb-1" />
            <p className="text-2xl font-bold">{ticketSummary?.solved}</p>
            <p className="text-sm text-slate-600">Solved</p>
          </div>

          <div className="bg-yellow-50 p-5 rounded-xl shadow-sm border border-yellow-100 text-center">
            <IoTimeOutline className="text-yellow-600 text-4xl mx-auto mb-1" />
            <p className="text-2xl font-bold">{ticketSummary?.pending}</p>
            <p className="text-sm text-slate-600">Pending</p>
          </div>

          <div className="bg-orange-50 p-5 rounded-xl shadow-sm border border-orange-100 text-center">
            <IoTimeOutline className="text-orange-600 text-4xl mx-auto mb-1" />
            <p className="text-2xl font-bold">{ticketSummary?.inProgress}</p>
            <p className="text-sm text-slate-600">In Progress</p>
          </div>
        </div>

        {/* Last Tickets */}
        <div className="mt-10">
          <h2 className="text-xl font-bold text-slate-800 mb-4">
            My Recent Tickets
          </h2>

          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {tickets.map((element) => (
                <TicketCard key={element._id} item={element} />
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* Fullscreen Preview */}
      {previewVisible && (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-50">
          <button
            className="absolute top-5 right-5 text-white hover:text-gray-300 transition"
            onClick={() => setPreviewVisible(false)}
          >
            <IoClose size={34} />
          </button>

          <img
            src={previewImage}
            className="max-w-full max-h-[85vh] object-contain rounded-lg shadow-lg"
          />
        </div>
      )}

      {/* Raise Ticket Modal */}
      <TicketRaiseModal
        open={openRaiseModal}
        onClose={() => setOpenRaiseModal(false)}
        onSubmit={submitNewTicket}
      />
    </div>

  );
};

export default UserHome;
