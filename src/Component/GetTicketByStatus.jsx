import React, { useContext, useEffect, useState } from "react";
import {
  IoDocumentTextOutline,
  IoPricetagOutline,
  IoLocationOutline,
  IoTimeOutline,
  IoAlertCircleOutline,
  IoCheckmarkCircleOutline,
} from "react-icons/io5";
import { DataContext } from "../context";
import { useNavigate, useLocation } from "react-router-dom";

const GetTicketByStatus = () => {
  const [data, setData] = useState(null);
  const { apiGet, socket } = useContext(DataContext);
  const navigate = useNavigate();
  const { state } = useLocation(); 

  const heading = state?.params?.heading || "Tickets";
  const filter = state?.params?.filter || {}; 

  const getDataFunc = () => {
  apiGet("/get-ticket-status", filter ?? {}, setData);
  };

  useEffect(() => {
    getDataFunc();
  }, []);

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

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "open":
        return "bg-amber-500";
      case "in-progress":
        return "bg-blue-500";
      case "resolved":
        return "bg-green-500";
      case "closed":
        return "bg-gray-500";
      default:
        return "bg-gray-400";
    }
  };

  if (!data)
    return (
      <div className="flex justify-center items-center h-screen text-xl font-semibold text-blue-600">
        Loading...
      </div>
    );

  const items = Array.isArray(data?.data) ? data.data : []; 

  return (
    <div className="min-h-screen bg-gray-100 px-5 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">{heading}</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {items.length > 0 ? (
          items.map((item) => (
            <div
              key={item._id}
              onClick={() => navigate(`/ticket-management/${item._id}`)}
              className="bg-white p-5 rounded-xl shadow hover:shadow-lg transition cursor-pointer"
            >
              <div className="flex items-center gap-2 mb-3">
                <IoDocumentTextOutline size={22} className="text-blue-700" />
                <p className="text-lg font-semibold text-gray-800 truncate">
                  {item.title}
                </p>
              </div>

              <div className="space-y-2 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <IoPricetagOutline />
                  <span>{item.ticketId}</span>
                </div>

                <div className="flex items-center gap-2">
                  <IoLocationOutline />
                  <span>{item?.pc?.tagNoCpu || "No PC Assigned"}</span>
                </div>

                <div className="flex items-center gap-1">
                  <span className="font-medium">Raised By:</span>
                  <span>{item?.requestedBy?.name}</span>
                </div>

                <div className="flex items-center gap-2">
                  <IoLocationOutline />
                  <span>{item.sublocation || "—"}</span>
                </div>

                <div className="flex items-center gap-2">
                  <IoLocationOutline />
                  <span>{item.location}</span>
                </div>
              </div>

              {/* Footer */}
              <div className="flex justify-between items-center mt-4">
                <div
                  className={`flex items-center px-3 py-1 rounded-full text-white text-xs font-semibold ${getStatusColor(
                    item.status
                  )}`}
                >
                  {item.status === "resolved" ? (
                    <IoCheckmarkCircleOutline className="mr-1" />
                  ) : (
                    <IoTimeOutline className="mr-1" />
                  )}
                  {item.status}
                </div>

                <div className="flex items-center px-3 py-1 rounded-full bg-amber-500 text-white text-xs font-semibold">
                  <IoAlertCircleOutline className="mr-1" />
                  {item.priority}
                </div>
              </div>
            </div>
          ))
        ) : (
          <p className="text-gray-500">No tickets found for this filter.</p>
        )}
      </div>
    </div>
  );
};

export default GetTicketByStatus;
