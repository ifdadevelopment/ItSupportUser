import React, { useContext, useEffect, useState, useCallback } from "react";
import { DataContext } from "../../context";
import { Formik } from "formik";
import * as Yup from "yup";

import {
  IoChatbubblesOutline,
  IoStar,
  IoStarOutline,
  IoClose,
} from "react-icons/io5";

import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import LoadingSpinner from "../../Component/CustomLoader";
import AdminHomePage from "./HomeSupport/AdminHome";
import UserHome from "./HomeSupport/UserHome";
import TechnicianHomePage from "../../Component/TechnicianHomePage";

/* ------------------ Validation Schema ------------------ */
const feedbackSchema = Yup.object().shape({
  name: Yup.string().required("Required"),
  email: Yup.string().email("Invalid email").required("Required"),
  phone: Yup.string().required("Required"),
  message: Yup.string().required("Required"),
});

const HomePage = () => {
  const { user, apiGet, apiPostForm } = useContext(DataContext);

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const [modalVisible, setModalVisible] = useState(false);
  const [filePreview, setFilePreview] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);

  /* ------------------ Load Home Data ------------------ */
  const loadHomeData = useCallback(() => {
    apiGet("/home-page/", {}, (res) => {
      setData(res);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    loadHomeData();
  }, [loadHomeData]);

  /* ------------------ File Handler ------------------ */
  const handleFileChange = (e, setFieldValue) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedFile(file);
    setFieldValue("file", file);

    if (file.type.startsWith("image/")) {
      setFilePreview(URL.createObjectURL(file));
    } else {
      setFilePreview(null);
    }
  };

  /* ------------------ Submit Feedback ------------------ */
  const submitFeedback = async (values, { resetForm }) => {
    try {
      const formData = new FormData();

      // append fields
      formData.append("name", values.name);
      formData.append("email", values.email);
      formData.append("phone", values.phone);
      formData.append("message", values.message);
      formData.append("type", values.type);
      formData.append("rating", values.rating);

      // append file (react-web style)
      if (selectedFile) {
        formData.append("attachments", selectedFile);
      }

      const res = await apiPostForm("/submit-feedback", formData, () => {});

      if (res?.success) {
        toast.success("Thank you! Your feedback has been submitted.");

        resetForm();
        setSelectedFile(null);
        setFilePreview(null);
        setModalVisible(false);
        setData(prev => ({ ...prev, refreshFeedback: Date.now() }));
      } else {
        toast.error("Unable to send feedback. Try again.");
      }
    } catch (error) {
      console.error("FEEDBACK SUBMIT ERROR:", error);
      toast.error("Something went wrong.");
    }
  };

  if (loading) return <LoadingSpinner />;

  /* ------------------ Render Screen Based on Role ------------------ */
  const renderHomeScreen = () => {
    if (user?.user_type === "admin")
      return <AdminHomePage data={data} setData={setData} />;

    if (user?.user_type === "technician")
      return <TechnicianHomePage data={data} setData={setData} />;

    return <UserHome data={data} setData={setData} />;
  };

  return (
    <div className="relative min-h-screen bg-gray-50">
      {renderHomeScreen()}

      {/* Floating Button */}
      <button
        onClick={() => setModalVisible(true)}
        className="fixed bottom-6 right-6 bg-blue-600 hover:bg-blue-700 
          text-white p-4 rounded-full shadow-lg hover:scale-110 transition-transform"
      >
        <IoChatbubblesOutline className="w-6 h-6" />
      </button>

      {/* Feedback Modal */}
      {modalVisible && (
        <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50 px-4">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl max-h-[85vh] flex flex-col overflow-hidden">

            {/* Header */}
            <div className="flex justify-between items-center px-5 py-4 border-b">
              <h2 className="text-lg font-semibold">Feedback Form</h2>
              <button
                onClick={() => setModalVisible(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <IoClose className="w-6 h-6" />
              </button>
            </div>

            {/* Body */}
            <div className="px-5 py-4 overflow-y-auto">
              <Formik
                initialValues={{
                  name: "",
                  email: "",
                  phone: "",
                  message: "",
                  type: "General",
                  rating: 0,
                  file: null,
                }}
                validationSchema={feedbackSchema}
                onSubmit={submitFeedback}
              >
                {({
                  handleChange,
                  handleSubmit,
                  values,
                  errors,
                  touched,
                  setFieldValue,
                }) => (
                  <form onSubmit={handleSubmit} className="space-y-4">

                    {/* Type */}
                    <div>
                      <label className="text-sm font-medium">Feedback Type</label>
                      <select
                        value={values.type}
                        onChange={(e) => setFieldValue("type", e.target.value)}
                        className="w-full border border-gray-300 px-3 py-2 rounded-md text-sm"
                      >
                        <option value="General">General Feedback</option>
                        <option value="Bug">Bug Report</option>
                        <option value="Suggestion">Suggestion</option>
                        <option value="Feature">Feature Request</option>
                      </select>
                    </div>

                    {/* Rating */}
                    <div>
                      <label className="text-sm font-medium">Rating</label>
                      <div className="flex space-x-1 mt-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            type="button"
                            key={star}
                            onClick={() => setFieldValue("rating", star)}
                          >
                            {values.rating >= star ? (
                              <IoStar className="w-7 h-7 text-yellow-400" />
                            ) : (
                              <IoStarOutline className="w-7 h-7 text-yellow-400" />
                            )}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Name */}
                    <input
                      type="text"
                      placeholder="Name"
                      value={values.name}
                      onChange={handleChange("name")}
                      className="w-full border px-3 py-2 rounded-md"
                    />
                    {touched.name && errors.name && (
                      <p className="text-red-500 text-xs">{errors.name}</p>
                    )}

                    {/* Email */}
                    <input
                      type="email"
                      placeholder="Email"
                      value={values.email}
                      onChange={handleChange("email")}
                      className="w-full border px-3 py-2 rounded-md"
                    />
                    {touched.email && errors.email && (
                      <p className="text-red-500 text-xs">{errors.email}</p>
                    )}

                    {/* Phone */}
                    <input
                      type="tel"
                      maxLength={10}
                      placeholder="Phone"
                      value={values.phone}
                      onChange={handleChange("phone")}
                      className="w-full border px-3 py-2 rounded-md"
                    />
                    {touched.phone && errors.phone && (
                      <p className="text-red-500 text-xs">{errors.phone}</p>
                    )}

                    {/* Message */}
                    <textarea
                      placeholder="Message"
                      rows={4}
                      value={values.message}
                      onChange={handleChange("message")}
                      className="w-full border px-3 py-2 rounded-md"
                    />
                    {touched.message && errors.message && (
                      <p className="text-red-500 text-xs">{errors.message}</p>
                    )}

                    {/* File Upload */}
                    <div>
                      <label className="text-sm font-medium">Attachment (optional)</label>
                      <input
                        type="file"
                        onChange={(e) => handleFileChange(e, setFieldValue)}
                        className="w-full mt-1 text-sm"
                      />
                      {filePreview && (
                        <img
                          src={filePreview}
                          className="w-full h-32 object-cover rounded-md mt-2"
                          alt="Preview"
                        />
                      )}
                    </div>

                    {/* Submit */}
                    <button
                      type="submit"
                      className="w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded-md"
                    >
                      Submit Feedback
                    </button>
                  </form>
                )}
              </Formik>
            </div>

            {/* Footer */}
            <div className="px-5 pb-4 border-t">
              <button
                onClick={() => setModalVisible(false)}
                className="w-full bg-gray-100 hover:bg-gray-200 py-2 rounded-md"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};

export default HomePage;
