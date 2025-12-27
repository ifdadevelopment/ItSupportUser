// SummaryCard.jsx
import React from "react";

const SummaryCard = ({ icon: Icon, label, value, bg = "bg-white" }) => (
  <div className={`rounded-xl shadow-sm p-5 transition hover:shadow-md border bg-white`}>
    <div className="flex items-center gap-4 mb-3">
      <div className={`p-3 rounded-full ${bg}`}>
        <Icon className="text-xl text-gray-700" />
      </div>
      <div>
        <h3 className="text-2xl font-bold text-gray-800">{value ?? 0}</h3>
        <p className="text-sm text-gray-500">{label}</p>
      </div>
    </div>
  </div>
);

export default SummaryCard;
