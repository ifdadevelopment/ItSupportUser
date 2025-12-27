import React, { useEffect, useRef, useState, useContext } from "react";
import {
  IoChevronDown,
  IoClose,
  IoCloudUploadOutline,
  IoPersonCircleOutline,
  IoDesktopOutline,
} from "react-icons/io5";
import { DataContext } from "../context";


export default function TicketEntryForm({ onClose }) {
  const { apiGet, apiPostForm } = useContext(DataContext);

  const [step, setStep] = useState(1);

  // FINAL FORM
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

  // Upload file
  const [file, setFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);

  // MASTER DATA
  const [categoryList, setCategoryList] = useState([]);
  const [priorityList, setPriorityList] = useState([]);
  const [locationList, setLocationList] = useState([]);

  // Picker states
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerField, setPickerField] = useState("");
  const [pickerOptions, setPickerOptions] = useState([]);

  // PC search
  const pcSkip = useRef(0);
  const pcSearch = useRef("");
  const [pcHasMore, setPcHasMore] = useState(true);

  // Load all master data
  const loadMeta = async () => {
    try {
      const res = await apiGet("/get-ticket-master-data");

      setCategoryList(res.category || []);
      setPriorityList(res.priority || []);
      setLocationList(res.location || []);

      setForm((prev) => ({
        ...prev,
        category: res.category?.[0] || "",
        priority: res.priority?.[0] || "",
        location: res.location?.[0]?.label || "",
      }));
    } catch (err) {
      console.log("Meta error:", err);
    }
  };

  useEffect(() => {
    loadMeta();
  }, []);

  // Fetch Assigned Users
  const fetchUsers = async () => {
    try {
      const { user } = await apiGet("/get-all-user-for-ticket");
      return user || [];
    } catch {
      return [];
    }
  };

  // Fetch PC
  const fetchPcOptions = async (reset = false) => {
    const limit = 10;

    if (reset) pcSkip.current = 0;

    const res = await apiGet(
      `/get-pc-options?limit=${limit}&skip=${pcSkip.current}&search=${pcSearch.current}`
    );

    const list = res?.data || [];

    let formatted = list.map((pc) => ({
      label: pc.displayName,
      value: pc._id,
      icon: <IoDesktopOutline size={22} className="text-blue-600" />,
    }));

    if (reset) {
      setPickerOptions(formatted);
    } else {
      setPickerOptions((prev) => [...prev, ...formatted]);
    }

    pcSkip.current += list.length;
    setPcHasMore(list.length === limit);
  };

  // ---- OPEN PICKER ----
  const openPicker = async (field) => {
    setPickerField(field);

    if (field === "category") {
      setPickerOptions(
        categoryList.map((c) => ({ label: c, value: c, icon: <IoChevronDown /> }))
      );
    }

    if (field === "priority") {
      setPickerOptions(
        priorityList.map((p) => ({ label: p, value: p, icon: <IoChevronDown /> }))
      );
    }

    if (field === "location") {
      setPickerOptions(
        locationList.map((loc) => ({
          label: loc.label,
          value: loc.label,
          icon: <IoChevronDown />,
        }))
      );
    }

    if (field === "sublocation") {
      let loc = locationList.find((l) => l.label === form.location);
      setPickerOptions(
        (loc?.sublocations || []).map((s) => ({
          label: s,
          value: s,
          icon: <IoChevronDown />,
        }))
      );
    }

    if (field === "assignedTo") {
      let users = await fetchUsers();
      setPickerOptions(
        users.map((u) => ({
          label: u.name,
          value: u._id,
          icon: <IoPersonCircleOutline size={24} className="text-blue-600" />,
        }))
      );
    }

    if (field === "pc") {
      pcSearch.current = "";
      await fetchPcOptions(true);
    }

    setPickerOpen(true);
  };

  // Pick value
  const handlePick = (item) => {
    setForm((prev) => ({ ...prev, [pickerField]: item.value }));
    setPickerOpen(false);
  };

  // PC search
  const handlePcSearch = async (val) => {
    pcSearch.current = val;
    await fetchPcOptions(true);
  };

  // Upload file
  const handleFileUpload = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    setFile(f);
    setFilePreview(URL.createObjectURL(f));
  };

  // Submit
  const handleSubmit = async () => {
    try {
      const fd = new FormData();
      Object.keys(form).forEach((k) => fd.append(k, form[k]));
      if (file) fd.append("attachments", file);

      const res = await apiPostForm("/raise-ticket", fd);

      if (res.success) {
        alert("Ticket Submitted!");
        onClose();
      } else {
        alert(res.message || "Error submitting ticket");
      }
    } catch (err) {
      console.log(err);
      alert("Submit failed");
    }
  };

  // ------ UI COMPONENT ------
  const DropdownBox = ({ label, field, value }) => (
    <div>
      <label className="block font-semibold mb-1">{label}</label>
      <div
        className="border rounded-lg p-3 flex justify-between bg-gray-50 cursor-pointer"
        onClick={() => openPicker(field)}
      >
        <span>{value || "Select"}</span>
        <IoChevronDown className="text-gray-500" />
      </div>
    </div>
  );

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
        <div className="bg-white w-[95%] max-w-xl rounded-2xl shadow-xl overflow-hidden">

          {/* Header */}
          <div className="flex justify-between items-center p-4 border-b">
            <h2 className="text-xl font-bold">Raise Ticket</h2>
            <IoClose
              size={30}
              className="cursor-pointer"
              onClick={onClose}
            />
          </div>

          {/* Body */}
          <div className="p-5 max-h-[70vh] overflow-y-auto space-y-5">

            {step === 1 && (
              <>
                <input
                  type="text"
                  placeholder="Title"
                  value={form.title}
                  onChange={(e) =>
                    setForm({ ...form, title: e.target.value })
                  }
                  className="w-full border p-3 rounded-lg"
                />

                <DropdownBox label="Category" field="category" value={form.category} />
                <DropdownBox label="Priority" field="priority" value={form.priority} />

                <div>
                  <label className="font-semibold">Attachment</label>
                  <label className="border p-3 rounded-lg cursor-pointer flex items-center gap-3 bg-gray-50 mt-1">
                    <IoCloudUploadOutline size={22} />
                    <span>{file?.name || "Upload File"}</span>
                    <input type="file" hidden onChange={handleFileUpload} />
                  </label>

                  {filePreview && (
                    <img
                      src={filePreview}
                      alt=""
                      className="w-20 h-20 rounded-lg border object-cover mt-2"
                    />
                  )}
                </div>

                <button
                  className="w-full bg-black text-white py-3 rounded-lg font-semibold"
                  onClick={() => setStep(2)}
                >
                  Continue
                </button>
              </>
            )}

            {step === 2 && (
              <>
                <DropdownBox label="Location" field="location" value={form.location} />
                <DropdownBox label="Sub Location" field="sublocation" value={form.sublocation} />
                <DropdownBox label="Assign To" field="assignedTo" value={form.assignedTo} />
                <DropdownBox label="PC" field="pc" value={form.pc} />

                {pickerField === "pc" && (
                  <input
                    type="text"
                    placeholder="Search PC"
                    className="border p-2 rounded-lg w-full"
                    onChange={(e) => handlePcSearch(e.target.value)}
                  />
                )}

                <textarea
                  placeholder="Description"
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className="w-full border p-3 rounded-lg h-24"
                ></textarea>

                <div className="flex gap-3">
                  <button
                    className="w-1/2 bg-gray-200 py-3 rounded-lg"
                    onClick={() => setStep(1)}
                  >
                    Back
                  </button>

                  <button
                    className="w-1/2 bg-black text-white py-3 rounded-lg"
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

      {/* Bottom sheet */}
      {pickerOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-end z-[999]">
          <div className="bg-white w-full max-w-xl mx-auto rounded-t-2xl p-5 max-h-[60vh] overflow-y-auto">
            <h3 className="text-lg font-bold mb-3">Select {pickerField}</h3>

            {pickerOptions.map((item, idx) => (
              <div
                key={idx}
                className="py-3 border-b cursor-pointer flex items-center gap-3 hover:bg-gray-100"
                onClick={() => handlePick(item)}
              >
                {item.icon}
                <span>{item.label}</span>
              </div>
            ))}

            {pickerField === "pc" && pcHasMore && (
              <button
                className="w-full bg-gray-200 py-2 rounded-lg mt-3"
                onClick={() => fetchPcOptions(false)}
              >
                Load More
              </button>
            )}

            <button
              className="w-full mt-4 bg-gray-200 py-3 rounded-lg"
              onClick={() => setPickerOpen(false)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
}
