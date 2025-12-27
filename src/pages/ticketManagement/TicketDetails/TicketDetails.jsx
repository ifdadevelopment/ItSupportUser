import React, { useContext, useEffect, useRef, useState } from "react";
import {
  IoSend,
  IoPersonCircleOutline,
  IoDocumentTextOutline,
  IoTimeOutline,
  IoAlertCircleOutline,
  IoFolderOutline,
  IoCalendarOutline,
  IoLocationOutline,
  IoPeopleOutline,
} from "react-icons/io5";
import Modal from "react-modal";
import { DataContext } from "../../../context";
import { useParams } from "react-router-dom";
import SelfModal from "../../../Component/SelfModal/SelfModal";
import TicketAssignForm from "../TicketAssignForm/TicketAssignForm";
import { BiLaptop } from "react-icons/bi";
import AssignToSystem from "../AssignToSystem/AssignToSystem";

const TicketDetailsScreen = () => {
  const { apiGet, apiPost, socket, user } = useContext(DataContext);
  const { id } = useParams();
  const [ticket, setTicket] = useState(null);
  const [newComment, setNewComment] = useState("");
  const [isAssignForm, setIsAssignForm] = useState(false);
  const [addItemToSystemForm, setAddItemToSystemForm] = useState(false);

  const fetchTicket = async () => {
    try {
      if (!id) return;
      await apiGet(`/get-ticket/${id}/`, {}, setTicket);
    } catch (error) {
      console.error(error);
    }
  };
  useEffect(() => {
    if (!socket) return;

    const handleUpdateTicketStatus = () => {
      fetchTicket();
    };

    socket.off("update_ticket_status", handleUpdateTicketStatus);
    socket.on("update_ticket_status", handleUpdateTicketStatus);

    return () => {
      socket.off("update_ticket_status", handleUpdateTicketStatus);
    };
  }, [socket]);
  const addComment = async () => {
    if (!newComment.trim()) return;
    try {
      await apiPost(`/add-comment/${id}/`, { content: newComment, isInternal: false });
      setNewComment("");
      fetchTicket();
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchTicket();
  }, [id]);

  useEffect(() => {
    if (!socket) return;
    const refreshTicket = () => fetchTicket();
    socket.on("add_comment", refreshTicket);
    socket.on("update_ticket_status", refreshTicket);
    return () => {
      socket.off("add_comment", refreshTicket);
      socket.off("update_ticket_status", refreshTicket);
    };
  }, [socket]);

  if (!id && id == undefined) {
    return (
      <div className="flex justify-center items-center h-[85vh]">
        <p className="text-blue-800 text-lg font-medium">Ticket Console: No ID Provided</p>
      </div>
    );
  }

  if ((!ticket) && (id != undefined)) {
    return (
      <div className="flex justify-center items-center h-[85vh]">
        <p className="text-blue-800 text-lg font-medium">Loading...</p>
      </div>
    );
  }

  const { data } = ticket;
  const statusButtons = [
    {
      text: "Ticket Resolved",
      status: "resolved",
      color: "#BBDEFB",
      textColor: "#0D47A1",
    },
    {
      text: "In Progress",
      status: "in-progress",
      color: "#C8E6C9",
      textColor: "#1B5E20",
    },
    {
      text: "Close Ticket",
      status: "closed",
      color: "#FFCCBC",
      textColor: "#BF360C",
    },
  ];
  const role = user?.user_type?.toLowerCase() || "";
  const isTechOrAdmin = role === "technician" || role === "admin";

  return (
    <>
      <div className="bg-gray-100 h-[85vh] overflow-y-auto px-6 pt-6 relative">
        <div className="bg-white rounded-xl shadow p-5 mb-6">
          <div className="flex items-center gap-4">
            <IoDocumentTextOutline className="text-blue-800 text-3xl" />
            <div>
              <p className="text-sm text-gray-500">{data.ticketId}</p>
              <h1 className="text-xl font-semibold text-gray-800">{data.title}</h1>
              <div className="flex gap-4 text-sm text-gray-600 mt-1 items-center">
                <div className="flex items-center gap-1">
                  <IoTimeOutline />
                  <span>{data.status}</span>
                </div>
                <div className="flex items-center gap-1">
                  <IoAlertCircleOutline />
                  <span>{data.priority}</span>
                </div>
                <div className="flex items-center gap-1">
                  <IoFolderOutline />
                  <span>{data.category}</span>
                </div>
              </div>
            </div>

            {data?.pc && (
              <div className="flex items-center gap-4 p-4 bg-white shadow-sm rounded-xl ml-auto w-[300px]">
                <BiLaptop className="text-gray-500 text-3xl transform transition-all duration-200 hover:text-blue-600 hover:scale-105" />
                <div className="flex flex-col flex-grow">
                  <p className="text-xs text-gray-500 uppercase">Related Inventory</p>
                  <p className="text-lg font-semibold text-gray-800">
                    {data.pc?.tagNoCpu || <span className="text-gray-400 italic">Not assigned</span>}
                  </p>
                </div>
                {isTechOrAdmin && (
                  <button
                    className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-full hover:bg-blue-700 transition duration-200"
                    onClick={() => setAddItemToSystemForm(true)}
                  >
                    Add Item
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow p-5 mb-6 space-y-4">
          <div className="flex gap-3">
            <IoDocumentTextOutline className="text-blue-600 text-2xl" />
            <div>
              <p className="text-sm text-gray-500">Description</p>
              <p className="text-gray-800">{data.description}</p>
            </div>
          </div>

          {data.location && (
            <div className="flex gap-3">
              <IoLocationOutline className="text-red-600 text-2xl" />
              <div>
                <p className="text-sm text-gray-500">Location</p>
                <p className="text-gray-800">{data.location}</p>
              </div>
            </div>
          )}

          <div className="flex gap-3">
            <IoCalendarOutline className="text-yellow-600 text-2xl" />
            <div>
              <p className="text-sm text-gray-500">Created At</p>
              <p className="text-gray-800">{new Date(data.createdAt).toLocaleString()}</p>
            </div>
          </div>

          <div className="flex gap-3">
            <IoPersonCircleOutline className="text-green-600 text-2xl" />
            <div>
              <p className="text-sm text-gray-500">Requested By</p>
              <p className="text-gray-800">{data.requestedBy?.name}</p>
              <p className="text-sm text-gray-500">{data.requestedBy?.email}</p>
            </div>
          </div>

          <div className="flex gap-3">
            <IoPeopleOutline className="text-gray-500 text-2xl" />
            <div>
              <p className="text-sm text-gray-500">Assigned To</p>
              <p className="text-gray-800">{data.assignedTo?.name || "Not assigned"}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-t-xl  shadow p-5">
          <h2 className="text-lg font-semibold mb-4">Comments</h2>
          {data.comments.length === 0 ? (
            <p className="text-gray-500">No comments yet.</p>
          ) : (
            data.comments.map((c, idx) => (
              <div key={idx} className="flex gap-3 items-start mb-3 bg-gray-100 p-3 rounded">
                <IoPersonCircleOutline className="text-blue-600 text-2xl" />
                <div>
                  <p className="text-xs text-gray-500">
                    {c.author?.name || "User"} • {new Date(c.createdAt).toLocaleString()}
                  </p>
                  <p className="text-gray-800">{c.content}</p>
                </div>
              </div>
            ))
          )}
        </div>
        {/* COMMENT + STATUS SECTION */}
        <div className="sticky bottom-0 left-0 right-0 bg-white border-t border-gray-300 px-4 py-3 shadow-md">

          {/* --- SHOW 3 BUTTONS ON LARGE SCREENS ABOVE COMMENT BAR --- */}
          {isTechOrAdmin && (
            <div className="hidden lg:flex justify-between items-center mb-4">
              <div className="flex gap-3">
                {statusButtons
                  .filter((btn) => btn.status !== data.status)
                  .map((btn, idx) => (
                    <button
                      key={idx}
                      onClick={() =>
                        apiPost(`/update-ticket-status/${id}/`, { status: btn.status })
                          .then(fetchTicket)
                      }
                      className="px-4 py-2 rounded-lg font-medium text-sm shadow whitespace-nowrap hover:scale-105"
                      style={{
                        backgroundColor: btn.color,
                        color: btn.textColor,
                      }}
                    >
                      {btn.text}
                    </button>
                  ))}
              </div>

              <button
                onClick={() => setIsAssignForm(true)}
                className="px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 hover:bg-gray-100 text-sm"
              >
                Assign Ticket
              </button>
            </div>
          )}

          {/* --- COMMENT + BUTTONS (MOBILE/TABLET) --- */}
          <div className="flex flex-col md:flex-row gap-3 items-center justify-between">

            {/* COMMENT INPUT */}
            <div className="flex flex-grow items-center w-full gap-3">
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Write a comment..."
                className="flex-grow p-3 border border-gray-300 rounded w-full text-sm"
                rows={2}
              />
              <button
                onClick={addComment}
                className="bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-full"
              >
                <IoSend />
              </button>
            </div>

            {/* MOBILE STATUS BUTTONS */}
            {isTechOrAdmin && (
              <div className="flex lg:hidden flex-col w-full bg-white p-4 rounded-xl shadow space-y-3">

                <div className="flex gap-3 overflow-x-auto no-scrollbar">
                  {statusButtons
                    .filter((btn) => btn.status !== data.status)
                    .map((btn, idx) => (
                      <button
                        key={idx}
                        onClick={() =>
                          apiPost(`/update-ticket-status/${id}/`, { status: btn.status })
                            .then(fetchTicket)
                        }
                        className="px-4 py-2 rounded-lg font-medium text-sm shadow whitespace-nowrap"
                        style={{
                          backgroundColor: btn.color,
                          color: btn.textColor,
                        }}
                      >
                        {btn.text}
                      </button>
                    ))}
                </div>
                <button
                  onClick={() => setIsAssignForm(true)}
                  className="w-full py-2 border border-gray-300 rounded-lg bg-gray-50 hover:bg-gray-100 text-sm"
                >
                  Assign Ticket
                </button>

              </div>
            )}
          </div>

        </div>

      </div>
      <SelfModal
        ModuleCompItem={TicketAssignForm}
        getData={fetchTicket}
        isItemOpen={isAssignForm}
        setIsItemOpen={setIsAssignForm}
        data={ticket}
      />
      <SelfModal
        ModuleCompItem={AssignToSystem}
        getData={fetchTicket}
        isItemOpen={addItemToSystemForm}
        setIsItemOpen={setAddItemToSystemForm}
        data={ticket}
      />
    </>
  );
};

export default TicketDetailsScreen;