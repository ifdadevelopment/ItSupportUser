import React, { useState, useEffect, useContext } from "react";
import { FaChartBar } from "react-icons/fa";

import { DataContext } from "../../../context";
import SummaryCard from "../../../Component/Cards/SummryCard";
import TicketCard from "../../../Component/Cards/TicketCards";
import UserInfoCard from "../../../Component/Cards/UserInfoCard";
import FeedbackTable from "../../../Component/FeedbackTable";

const AdminHomePage = ({ data, setData }) => {
  const [activeTab, setActiveTab] = useState("tickets");
  const [feedbackType, setFeedbackType] = useState("All");
  const [feedbackList, setFeedbackList] = useState([]);

  const { apiGet } = useContext(DataContext);

  const { summary = {}, tickets = [], users = [] } = data;
  useEffect(() => {
    if (data?.refreshFeedback) {
      fetchFeedback();
    }
  }, [data?.refreshFeedback]);
  const fetchFeedback = () => {
    const typeParam = feedbackType === "All" ? "" : `?type=${feedbackType}`;
    apiGet(`/get-feedback${typeParam}`, {}, (res) => {
      setFeedbackList(res.data || []);
    });
  };

  useEffect(() => {
    if (activeTab === "feedback") {
      fetchFeedback();
    }
  }, [activeTab, feedbackType]);

  const refreshDashboard = () => {
    apiGet("/home-page/", {}, (res) => {
      setData(res);
    });
  };

  return (
    <div className="p-6  space-y-10 bg-gray-50 min-h-screen">
      <div className="flex items-center gap-3 mb-6">
        <FaChartBar className="text-blue-600 text-3xl" />
        <h2 className="text-3xl font-bold text-gray-800">Dashboard</h2>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-gray-300 mb-8">
        {[
          { id: "tickets", label: "Recent Tickets" },
          { id: "users", label: "Top Active Users" },
          { id: "feedback", label: "Feedback" },
        ].map(({ id, label }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`relative px-4 py-2 text-sm font-medium transition-all
              ${activeTab === id
                ? "text-blue-600 after:absolute after:-bottom-0.5 after:left-0 after:right-0 after:h-0.5 after:bg-blue-600"
                : "text-gray-500 hover:text-blue-600"
              }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-4">
        {activeTab === "tickets" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-x-4">
            {tickets.length > 0 ? (
              tickets.map((ticket) => (
                <TicketCard key={ticket._id} item={ticket} refresh={refreshDashboard} />
              ))
            ) : (
              <p className="text-gray-500 text-sm col-span-full">No tickets available.</p>
            )}
          </div>
        )}

        {activeTab === "users" && (
          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-6">
            {users.length > 0 ? (
              users.map((user) => <UserInfoCard key={user._id} user={user} setData={setData} />)
            ) : (
              <p className="text-gray-500 text-sm col-span-full">No users available.</p>
            )}
          </div>
        )}

        {activeTab === "feedback" && (
          <div className="space-y-6">
            <div className="flex justify-end mb-4">
              <select
                className="p-2 border rounded-md text-gray-700 bg-white shadow-sm"
                value={feedbackType}
                onChange={(e) => setFeedbackType(e.target.value)}
              >
                <option value="All">All Feedback</option>
                <option value="General">General</option>
                <option value="Bug">Bug Report</option>
                <option value="Suggestion">Suggestion</option>
                <option value="Feature">Feature Request</option>
              </select>
            </div>

            <FeedbackTable feedbackList={feedbackList} refresh={fetchFeedback} />
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminHomePage;
