import React, { useContext, useEffect, useRef, useState } from "react";
import {
  IoDocumentTextOutline,
  IoPricetagOutline,
  IoLocationOutline,
  IoDesktopOutline,
  IoTimeOutline,
  IoAlertCircleOutline,
  IoFolderOutline,
  IoPersonCircleOutline,
  IoPeopleOutline,
  IoCalendarOutline,
  IoSend,
} from "react-icons/io5";
import dayjs from "dayjs";
import { DataContext } from "../context";
import AssignUserModal from "./AssignUserModal";

const TicketDetailsScreens = ({ ticketId, onBack }) => {
  const { apiGet, apiPost, socket, user } = useContext(DataContext);
  const [ticket, setTicket] = useState(null);
  const [newComment, setNewComment] = useState("");
  const [assignOpen, setAssignOpen] = useState(false);

  const fetchTicket = async () => {
    try {
      await apiGet(`/get-ticket/${ticketId}/`, {}, setTicket);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchTicket();
  }, [ticketId]);

  useEffect(() => {
    if (!socket) return;

    socket.on("add_comment", fetchTicket);
    socket.on("update_ticket_status", fetchTicket);

    return () => {
      socket.off("add_comment", fetchTicket);
      socket.off("update_ticket_status", fetchTicket);
    };
  }, [socket]);

  const handleAddComment = async () => {
    if (!newComment.trim()) return;
    await apiPost(`/add-comment/${ticketId}/`, {
      content: newComment,
      isInternal: false,
    });
    setNewComment("");
  };

  const handleStatusChange = async (status) => {
    await apiPost(`/update-ticket-status/${ticketId}/`, { status });
    fetchTicket();
  };

  if (!ticket)
    return (
      <div className="flex justify-center items-center h-screen text-blue-600 text-xl">
        Loading…
      </div>
    );

  const data = ticket.data;
  const technicians = ticket?.user?.filter((u) => u.user_type !== "user");

  const STATUS_BUTTONS = [
    { text: "Ticket Resolved", status: "resolved", bg: "#BBDEFB", textColor: "#0D47A1" },
    { text: "In Progress", status: "in-progress", bg: "#C8E6C9", textColor: "#1B5E20" },
    { text: "Close Ticket", status: "closed", bg: "#FFCCBC", textColor: "#BF360C" },
  ];

  return (
    <>
      <div className="bg-gray-100 min-h-screen p-6">
        {/* HEADER */}
        <button
          onClick={onBack}
          className="mb-4 px-4 py-2 bg-gray-200 rounded-lg"
        >
          ← Back
        </button>

        <div className="bg-white rounded-xl shadow p-6 mb-6 flex gap-4">
          <IoDocumentTextOutline className="text-blue-600 text-4xl" />

          <div className="flex-1">
            <p className="text-sm text-gray-500">{data.ticketId}</p>
            <h1 className="text-2xl font-semibold text-gray-900">{data.title}</h1>

            <div className="flex flex-wrap gap-5 text-sm text-gray-700 mt-2">
              <span className="flex items-center gap-1">
                <IoTimeOutline /> {data.status}
              </span>

              <span className="flex items-center gap-1">
                <IoAlertCircleOutline /> {data.priority}
              </span>

              <span className="flex items-center gap-1">
                <IoFolderOutline /> {data.category}
              </span>
            </div>
          </div>

          {data.pc && (
            <div className="bg-gray-50 border rounded-xl p-4 min-w-[250px] flex items-center gap-3">
              <IoDesktopOutline className="text-gray-600 text-3xl" />
              <div>
                <p className="text-xs text-gray-500 uppercase">Related PC</p>
                <p className="font-semibold">{data.pc?.tagNoCpu}</p>
              </div>
            </div>
          )}
        </div>

        {/* DETAILS */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* LEFT BLOCK */}
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl shadow space-y-6">

              <div className="flex gap-3">
                <IoDocumentTextOutline className="text-blue-600 text-2xl" />
                <div>
                  <p className="text-xs text-gray-500">Description</p>
                  <p className="text-gray-800">{data.description}</p>
                </div>
              </div>

              {data.location && (
                <div className="flex gap-3">
                  <IoLocationOutline className="text-red-600 text-2xl" />
                  <div>
                    <p className="text-xs text-gray-500">Location</p>
                    <p>{data.location}</p>
                  </div>
                </div>
              )}

              <div className="flex gap-3">
                <IoCalendarOutline className="text-yellow-600 text-2xl" />
                <div>
                  <p className="text-xs text-gray-500">Created At</p>
                  <p>{new Date(data.createdAt).toLocaleString()}</p>
                </div>
              </div>

              <div className="flex gap-3">
                <IoPersonCircleOutline className="text-green-600 text-2xl" />
                <div>
                  <p className="text-xs text-gray-500">Requested By</p>
                  <p className="font-medium">{data.requestedBy?.name}</p>
                  <p className="text-xs text-gray-500">{data.requestedBy?.email}</p>
                </div>
              </div>

              <div className="flex gap-3">
                <IoPeopleOutline className="text-gray-700 text-2xl" />
                <div>
                  <p className="text-xs text-gray-500">Assigned To</p>
                  <p>{data.assignedTo?.name || "Not assigned"}</p>
                </div>
              </div>

              <div className="flex gap-3">
                <IoDesktopOutline className="text-gray-700 text-2xl" />
                <div>
                  <p className="text-xs text-gray-500">PC Serial Number</p>
                  <p>{data.pc?.tagNoCpu || "No PC Assigned"}</p>
                </div>
              </div>
            </div>
            {user.user_type !== "user" && (
              <div className="space-y-3 bg-white shadow p-5 rounded-xl">
                {STATUS_BUTTONS.filter((btn) => btn.status !== data.status).map((btn, i) => (
                  <button
                    key={i}
                    onClick={() => handleStatusChange(btn.status)}
                    className="px-4 py-2 rounded-lg font-medium shadow"
                    style={{ backgroundColor: btn.bg, color: btn.textColor }}
                  >
                    {btn.text}
                  </button>
                ))}

                <button
                  onClick={() => setAssignOpen(true)}
                  className="w-full py-3 mt-2 border rounded-lg bg-gray-50 hover:bg-gray-100 text-gray-700"
                >
                  Assign Ticket
                </button>
              </div>
            )}
          </div>
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl shadow max-h-[60vh] overflow-y-auto">
              <h2 className="text-lg font-semibold mb-3">Comments</h2>

              {data.comments?.length === 0 && (
                <p className="text-gray-500">No comments yet.</p>
              )}

              {data.comments?.map((c, i) => (
                <div key={i} className="flex gap-3 bg-gray-50 p-3 rounded-lg mb-3">
                  <IoPersonCircleOutline className="text-blue-600 text-2xl" />
                  <div>
                    <p className="text-xs text-gray-500">
                      {c.author?.name} • {new Date(c.createdAt).toLocaleString()}
                    </p>
                    <p className="text-sm">{c.content}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* COMMENT INPUT */}
            <div className="bg-white p-4 rounded-xl shadow space-y-3">
              <div className="flex items-center gap-3">
                <textarea
                  rows={2}
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="flex-1 border border-gray-300 rounded-lg p-3 text-sm"
                  placeholder="Write a comment…"
                ></textarea>

                <button
                  onClick={handleAddComment}
                  className="bg-blue-600 text-white p-3 rounded-full"
                >
                  <IoSend size={18} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <AssignUserModal
        isOpen={assignOpen}
        onClose={() => setAssignOpen(false)}
        users={technicians}
        onAssign={async (uid) => {
          await apiPost(`/assign-ticket/${ticketId}/`, { assignedTo: uid });
          fetchTicket();
          setAssignOpen(false);
        }}
      />
    </>
  );
};

export default TicketDetailsScreens;
