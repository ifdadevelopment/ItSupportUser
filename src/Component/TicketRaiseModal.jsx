import React, { useState, useContext, useRef } from "react";
import {
  IoClose,
  IoChevronDown,
  IoCloudUploadOutline,
  IoPersonCircleOutline,
  IoDesktopOutline,
} from "react-icons/io5";
import { DataContext } from "../context";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

// ------------------------------------------------------
// Same config as your React Native TicketRaiseArr
// ------------------------------------------------------
const subLocationMapping = {
  "Kalkaji G33": [
    { key: "lab1", label: "Lab 1", icon: "business-outline" },
    { key: "lab2", label: "Lab 2", icon: "business-outline" },
    { key: "lab3", label: "Lab 3", icon: "business-outline" },
    { key: "counseling", label: "Counseling Cabin", icon: "people-outline" },
    { key: "backend", label: "Backend", icon: "server-outline" },
  ],
  "Kalkaji H18": [
    { key: "lab1", label: "Lab 1", icon: "business-outline" },
    { key: "lab2", label: "Lab 2", icon: "business-outline" },
    { key: "lab3", label: "Lab 3", icon: "business-outline" },
  ],
  Badarpur: [
    { key: "lab1", label: "Lab 1", icon: "business-outline" },
    { key: "lab2", label: "Lab 2", icon: "business-outline" },
    { key: "lab3", label: "Lab 3", icon: "business-outline" },
    { key: "lab4", label: "Lab 4", icon: "business-outline" },
    { key: "theory", label: "Theory", icon: "school-outline" },
    { key: "ground", label: "Ground Floor", icon: "home-outline" },
  ],
};

const categoryOptions = [
  { label: "Hardware Issue" },
  { label: "Software Issue" },
  { label: "Network Issue" },
  { label: "Printer Issue" },
  { label: "Email Issue" },
  { label: "Password Reset" },
  { label: "New Equipment Request" },
  { label: "Software Installation" },
  { label: "Other" },
];

const priorityOptions = [
  { label: "Low" },
  { label: "Medium" },
  { label: "High" },
  { label: "Urgent" },
];

const locationOptions = [
  { key: "Kalkaji G33", label: "Kalkaji G33" },
  { key: "Kalkaji H18", label: "Kalkaji H18" },
  { key: "Badarpur", label: "Badarpur" },
];

// ------------------------------------------------------
// Component
// ------------------------------------------------------
export default function TicketRaiseModal({ open, onClose,onSubmit  }) {
  const { apiGet, apiPostForm } = useContext(DataContext);

  // --------- FORM STATE ----------
  const [step, setStep] = useState(0); // 0 = basic, 1 = details
  const [form, setForm] = useState({
    title: "",
    category: "",
    priority: "",
    location: "",
    sublocation: "",
    assignedTo: "",
    pc: "",
    description: "",
  });

  // --------- DROPDOWN DATA ----------
  const [assignedToList, setAssignedToList] = useState([]);
  const [pcOptions, setPcOptions] = useState([]);
  const [pcLoading, setPcLoading] = useState(false);
  const [pcHasMore, setPcHasMore] = useState(true);
  const navigate = useNavigate();
  const pcSkip = useRef(0);
  const pcSearch = useRef("");

  // --------- PICKER MODAL ----------
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerField, setPickerField] = useState("");
  const [pickerOptions, setPickerOptions] = useState([]);
  const [pickerSearch, setPickerSearch] = useState("");
  const [file, setFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const safeApiGet = async (endpoint, params = {}) => {
    const res = await apiGet(endpoint, params, () => {});
    return res; 
  };
  const fetchUsers = async () => {
    try {
      const data = await safeApiGet("/get-all-user-for-ticket/");
      const list = data?.user || [];
      setAssignedToList(list);

      return list;
    } catch (err) {
      console.error("fetchUsers error", err);
      setAssignedToList([]);
      return [];
    }
  };
  const fetchPcOptions = async (reset = false) => {
    try {
      setPcLoading(true);
      const limit = 5;
      const skip = reset ? 0 : pcSkip.current;
      const search = pcSearch.current || "";

      const data = await safeApiGet(
        `/get-pc-options?limit=${limit}&skip=${skip}&search=${encodeURIComponent(
          search
        )}`
      );
      console.log(data);

      const fetched = data?.data || [];

      if (reset) {
        setPcOptions(fetched);
        pcSkip.current = fetched.length;
        setPcHasMore(fetched.length === limit);
      } else {
        setPcOptions((prev) => {
          const merged = [...prev, ...fetched];
          pcSkip.current = merged.length;
          return merged;
        });
        setPcHasMore(fetched.length === limit);
      }

      return fetched;
    } catch (err) {
      console.error("fetchPcOptions error", err);
      if (reset) {
        setPcOptions([]);
        pcSkip.current = 0;
        setPcHasMore(false);
      }
      return [];
    } finally {
      setPcLoading(false);
    }
  };
  const openPicker = async (fieldKey) => {
    setPickerField(fieldKey);
    setPickerSearch("");

    if (fieldKey === "category") {
      setPickerOptions(
        categoryOptions.map((c) => ({
          label: c.label,
          value: c.label,
          icon: null,
        }))
      );
      setPickerOpen(true);
      return;
    }

    if (fieldKey === "priority") {
      setPickerOptions(
        priorityOptions.map((p) => ({
          label: p.label,
          value: p.label,

          icon: null,
        }))
      );
      setPickerOpen(true);
      return;
    }

    if (fieldKey === "location") {
      setPickerOptions(
        locationOptions.map((loc) => ({
          label: loc.label,
          value: loc.key,
          icon: null,
        }))
      );
      setPickerOpen(true);
      return;
    }

    if (fieldKey === "sublocation") {
      const subs = subLocationMapping[form.location] || [];
      setPickerOptions(
        subs.map((s) => ({
          label: s.label,
          value: s.label,
          icon: null,
        }))
      );
      setPickerOpen(true);
      return;
    }

    if (fieldKey === "assignedTo") {
      const list = await fetchUsers();
      setPickerOptions(
        list.map((u) => ({
          label: u.name,
          value: u._id,
          icon: <IoPersonCircleOutline size={22} className="text-blue-600" />,
        }))
      );
      setPickerOpen(true);
      return;
    }

    if (fieldKey === "pc") {
      pcSkip.current = 0;
      const fetched = await fetchPcOptions(true);

      setPickerOptions(
        fetched.map((pc) => ({
          label: pc.displayName,
          value: pc._id,
          disabled: pc.disabled,
          icon: <IoDesktopOutline size={22} className="text-blue-600" />,
        }))
      );
      console.log(pickerOptions);
      setPickerOpen(true);
      return;
    }
  };
  const handlePick = (item) => {
    setForm((prev) => ({ ...prev, [pickerField]: item.value }));
    setPickerOpen(false);
  };
  const handleFileUpload = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setFilePreview(URL.createObjectURL(f));
  };
  // const handleSubmit = async () => {
  //   try {
  //     const formData = new FormData();

  //     formData.append("title", form.title.trim());
  //     formData.append("description", form.description.trim());
  //     formData.append("category", form.category);
  //     formData.append("priority", form.priority);
  //     formData.append("location", form.location);
  //     formData.append("sublocation", form.sublocation);

  //     if (form.pc) formData.append("pc", form.pc);
  //     if (form.assignedTo) formData.append("assignedTo", form.assignedTo);
  //     if (file) formData.append("attachments", file);

  //     const result = await apiPostForm("/raise-ticket", formData, () => {});

  //     if (result?.success) {
  //       alert("Ticket submitted successfully!");
  //       handleClose();
  //       navigate("/home");
  //       return;
  //     }

  //     alert(result?.message || "Failed to submit ticket");
  //   } catch (error) {
  //     console.error("Ticket Submit Error:", error);
  //     alert("Something went wrong while submitting.");
  //   }
  // };
const handleSubmit = async () => {
  try {
    const formData = new FormData();

    formData.append("title", form.title.trim());
    formData.append("description", form.description.trim());
    formData.append("category", form.category);
    formData.append("priority", form.priority);
    formData.append("location", form.location);
    formData.append("sublocation", form.sublocation);

    if (form.pc) formData.append("pc", form.pc);
    if (form.assignedTo) formData.append("assignedTo", form.assignedTo);
    if (file) formData.append("attachments", file);

    const result = await apiPostForm("/raise-ticket", formData, () => {});

    if (result?.success) {
      toast.success("Ticket submitted successfully!");
      handleClose();
      navigate("/home");
      return;
    }

    toast.error(result?.message || "Failed to submit ticket");
  } catch (error) {
    console.error("Ticket Submit Error:", error);
    toast.error("Something went wrong while submitting.");
  }
};
  const handleClose = () => {
    setForm({
      title: "",
      category: "",
      priority: "",
      location: "",
      sublocation: "",
      assignedTo: "",
      pc: "",
      description: "",
    });
    setFile(null);
    setFilePreview(null);
    setStep(0);
    setPickerOpen(false);
    setPickerOptions([]);
    onClose?.();
  };

  if (!open) return null;

  // ---------------------------------------------
  // Reusable dropdown field
  // ---------------------------------------------
  const Dropdown = ({ label, value, onClick }) => (
    <div>
      <label className="block mb-1 font-semibold">{label}</label>
      <div
        className="w-full bg-gray-50 border rounded-lg px-4 py-3 flex items-center justify-between cursor-pointer hover:bg-gray-100"
        onClick={onClick}
      >
        <span className="truncate">{value || "Select"}</span>
        <IoChevronDown size={18} className="text-gray-600 flex-shrink-0" />
      </div>
    </div>
  );

  // For showing selected values nicely
  const selectedAssignedName =
    assignedToList.find((u) => u._id === form.assignedTo)?.name || "";
  const selectedPcName =
    pcOptions.find((p) => p._id === form.pc)?.displayName || "";

  return (
    <>
      {/* MAIN OVERLAY MODAL */}
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
        <div className="bg-white w-[95%] max-w-xl rounded-2xl shadow-xl max-h-[90vh] overflow-hidden flex flex-col">
          {/* Header */}
          <div className="px-6 py-4 border-b flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Raise Ticket</h2>
              <p className="text-xs text-gray-500 mt-1">Step {step + 1} of 2</p>
            </div>
            <button
              onClick={handleClose}
              className="text-gray-500 hover:text-black"
            >
              <IoClose size={26} />
            </button>
          </div>

          {/* Body */}
          <div className="px-6 py-5 overflow-y-auto space-y-6">
            {/* STEP 0 — Title + Category + Priority + File */}
            {step === 0 && (
              <>
                {/* Title */}
                <div>
                  <label className="block mb-1 font-semibold">
                    Ticket Title
                  </label>
                  <input
                    className="w-full border rounded-lg p-3 bg-gray-50 text-sm"
                    placeholder="Enter ticket title (e.g. Keyboard not working)"
                    value={form.title}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, title: e.target.value }))
                    }
                  />
                </div>

                {/* Category */}
                <Dropdown
                  label="Category"
                  value={form.category}
                  onClick={() => openPicker("category")}
                />

                {/* Priority */}
                <Dropdown
                  label="Priority"
                  value={form.priority}
                  onClick={() => openPicker("priority")}
                />

                {/* File Upload */}
                <div>
                  <label className="block mb-1 font-semibold">Attachment</label>
                  <label className="w-full border rounded-lg px-4 py-3 flex items-center gap-3 cursor-pointer bg-gray-50 hover:bg-gray-100">
                    <IoCloudUploadOutline size={20} />
                    <span className="text-sm truncate">
                      {file?.name || "Upload file (image/pdf/doc/etc.)"}
                    </span>
                    <input type="file" hidden onChange={handleFileUpload} />
                  </label>

                  {filePreview && (
                    <img
                      src={filePreview}
                      alt="preview"
                      className="w-20 h-20 mt-3 rounded-lg border object-cover"
                    />
                  )}
                </div>

                <button
                  className="w-full bg-black text-white py-3 rounded-lg font-semibold text-sm"
                  onClick={() => setStep(1)}
                >
                  Continue
                </button>
              </>
            )}

            {/* STEP 1 — Location / Sub Location / Assign To / PC / Description */}
            {step === 1 && (
              <>
                {/* Location */}
                <Dropdown
                  label="Location"
                  value={form.location}
                  onClick={() => openPicker("location")}
                />

                {/* Sub Location */}
                <Dropdown
                  label="Sub Location"
                  value={form.sublocation}
                  onClick={() => openPicker("sublocation")}
                />

                {/* Assign To */}
                <Dropdown
                  label="Assign User"
                  value={selectedAssignedName}
                  onClick={() => openPicker("assignedTo")}
                />

                {/* PC */}
                <Dropdown
                  label="Select PC"
                  value={selectedPcName}
                  onClick={() => openPicker("pc")}
                />

                {/* Description */}
                <div>
                  <label className="block mb-1 font-semibold">
                    Description
                  </label>
                  <textarea
                    className="w-full border rounded-lg p-3 bg-gray-50 text-sm h-15 resize-none"
                    placeholder="Explain your issue..."
                    value={form.description}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                  />
                </div>

                <div className="flex gap-3">
                  <button
                    className="w-1/2 bg-gray-200 py-3 rounded-lg font-semibold text-sm"
                    onClick={() => setStep(0)}
                  >
                    Back
                  </button>
                  <button
                    className="w-1/2 bg-black text-white py-3 rounded-lg font-semibold text-sm"
                    onClick={handleSubmit}
                  >
                    Submit
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* PICKER BOTTOM SHEET */}
      {pickerOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-end z-[60]">
          <div className="bg-white w-full max-w-xl mx-auto rounded-t-2xl p-5 max-h-[70vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-bold">
                Select {pickerField === "pc" ? "PC" : pickerField}
              </h3>
              <button
                className="text-sm text-gray-500 hover:text-black"
                onClick={() => setPickerOpen(false)}
              >
                Close
              </button>
            </div>

            {/* Search for PC / Users */}
            {(pickerField === "pc" || pickerField === "assignedTo") && (
              <input
                className="w-full border rounded-lg px-3 py-2 mb-3 text-sm"
                placeholder={
                  pickerField === "pc"
                    ? "Search PC by name..."
                    : "Search user..."
                }
                value={pickerSearch}
                onChange={async (e) => {
                  const value = e.target.value;
                  setPickerSearch(value);

                  if (pickerField === "pc") {
                    pcSearch.current = value;
                    const fetched = await fetchPcOptions(true);

                    setPickerOptions(
                      fetched.map((pc) => ({
                        label: pc.displayName,
                        value: pc._id,
                        icon: (
                          <IoDesktopOutline
                            size={22}
                            className="text-blue-600"
                          />
                        ),
                      }))
                    );
                  }

                  if (pickerField === "assignedTo") {
                    // Simple client-side filter on assignedToList
                    const base = assignedToList;
                    const filtered = base.filter((u) =>
                      u.name.toLowerCase().includes(value.toLowerCase())
                    );
                    setPickerOptions(
                      filtered.map((u) => ({
                        label: u.name,
                        value: u._id,
                        icon: (
                          <IoPersonCircleOutline
                            size={22}
                            className="text-blue-600"
                          />
                        ),
                      }))
                    );
                  }
                }}
              />
            )}

            {pickerOptions.map((item, idx) => (
              <button
                key={idx}
                disabled={item.disabled}
                className={
                  "w-full flex items-center gap-3 py-3 border-b text-left " +
                  (item.disabled
                    ? "opacity-40 cursor-not-allowed"
                    : "hover:bg-gray-100 cursor-pointer")
                }
                onClick={() => !item.disabled && handlePick(item)}
              >
                {item.icon}
                <span className="text-sm">{item.label}</span>
              </button>
            ))}

            {/* Load more PC */}
            {pickerField === "pc" && pcHasMore && (
              <button
                className="mt-3 w-full bg-gray-200 py-2 rounded-lg text-sm font-semibold flex items-center justify-center gap-2"
                onClick={async () => {
                  const more = await fetchPcOptions(false);
                  setPickerOptions((prev) => [
                    ...prev,
                    ...more.map((pc) => ({
                      label: pc.displayName,
                      value: pc._id,
                      icon: (
                        <IoDesktopOutline size={22} className="text-blue-600" />
                      ),
                    })),
                  ]);
                }}
                disabled={pcLoading}
              >
                {pcLoading ? "Loading..." : "Load more"}
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}
