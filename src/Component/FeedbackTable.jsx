import React, { useState, useContext } from "react";
import { FaStar, FaFileAlt, FaTrashAlt } from "react-icons/fa";
import { DataContext } from "../context";

const FeedbackTable = ({ feedbackList, refresh }) => {
  const [previewImage, setPreviewImage] = useState(null);
  const { apiDelete } = useContext(DataContext);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this feedback?")) return;

    try {
      const res = await apiDelete(`/delete-feedback/${id}`);

      if (res?.success) {
        alert("Feedback deleted successfully.");
        if (typeof refresh === "function") {
          setTimeout(() => {
            refresh();
          }, 200); 
        }
      } else {
        alert("Failed to delete feedback.");
      }
    } catch (err) {
      console.log("DELETE FEEDBACK ERROR:", err);
      alert("Something went wrong while deleting feedback.");
    }
  };

  return (
    <>
      {previewImage && (
        <div
          className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 cursor-pointer"
          onClick={() => setPreviewImage(null)}
        >
          <img
            src={previewImage}
            alt="Preview"
            className="max-w-[90%] max-h-[90%] rounded-lg shadow-xl"
          />
        </div>
      )}

      <div className="overflow-x-auto bg-white rounded-xl shadow-md border border-gray-200">
        <table className="min-w-full text-sm text-left">
          <thead className="bg-gray-100 border-b">
            <tr>
              <th className="p-3 font-semibold text-gray-700">Name</th>
              <th className="p-3 font-semibold text-gray-700">Email</th>
              <th className="p-3 font-semibold text-gray-700">Phone</th>
              <th className="p-3 font-semibold text-gray-700">Type</th>
              <th className="p-3 font-semibold text-gray-700">Rating</th>
              <th className="p-3 font-semibold text-gray-700 w-[35%]">Message</th>
              <th className="p-3 font-semibold text-gray-700">Attachment</th>
              <th className="p-3 font-semibold text-gray-700">Date</th>
              <th className="p-3 font-semibold text-gray-700 text-center">Action</th>
            </tr>
          </thead>

          <tbody>
            {feedbackList.length > 0 ? (
              feedbackList.map((fb) => (
                <tr key={fb._id} className="border-b hover:bg-gray-50">
                  <td className="p-3">{fb.name}</td>
                  <td className="p-3">{fb.email}</td>
                  <td className="p-3">{fb.phone || "--"}</td>

                  <td className="p-3">
                    <span className="px-3 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                      {fb.type || "General"}
                    </span>
                  </td>

                  <td className="p-3">
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <FaStar
                          key={star}
                          size={14}
                          className={`mr-1 ${
                            fb.rating >= star ? "text-yellow-500" : "text-gray-300"
                          }`}
                        />
                      ))}
                    </div>
                  </td>

                  <td className="p-3 max-w-[400px] whitespace-normal leading-5">
                    {fb.message.length > 140
                      ? fb.message.slice(0, 140) + "..."
                      : fb.message}
                  </td>

                  <td className="p-3">
                    {fb.attachments?.length > 0 ? (
                      /\.(jpg|jpeg|png|webp)$/i.test(fb.attachments[0].url) ? (
                        <img
                          src={fb.attachments[0].url}
                          alt="attachment"
                          className="w-12 h-12 rounded object-cover border cursor-pointer"
                          onClick={() => setPreviewImage(fb.attachments[0].url)}
                        />
                      ) : (
                        <a
                          href={fb.attachments[0].url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 text-blue-600 hover:text-blue-800"
                        >
                          <FaFileAlt /> View File
                        </a>
                      )
                    ) : (
                      <span className="text-gray-400 italic">None</span>
                    )}
                  </td>

                  <td className="p-3 text-gray-500">
                    {new Date(fb.createdAt).toLocaleDateString()}
                  </td>

                  <td className="p-3 text-center">
                    <button
                      onClick={() => handleDelete(fb._id)}
                      className="text-red-600 hover:text-red-800 transition"
                    >
                      <FaTrashAlt size={16} />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td className="p-4 text-center text-gray-500" colSpan="9">
                  No feedback available.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
};

export default FeedbackTable;
