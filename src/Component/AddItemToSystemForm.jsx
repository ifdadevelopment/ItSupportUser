import React, { useEffect, useState, useContext } from "react";
import { DataContext } from "../context";
import { Formik } from "formik";
import * as Yup from "yup";
import {
  IoChevronDown,
  IoClose,
  IoAddCircleOutline,
} from "react-icons/io5";
const validationSchema = Yup.object().shape({
  itemId: Yup.string().required("Item is required"),
  quantity: Yup.number()
    .typeError("Quantity must be a number")
    .positive("Must be positive")
    .required("Quantity is required"),
});

const AddItemToSystemForm = ({ systemId, onBack }) => {
  const { apiGet, apiPut } = useContext(DataContext);

  const [itemsData, setItemsData] = useState(null);
  const [itemSearch, setItemSearch] = useState("");
  const [systemSearch, setSystemSearch] = useState("");

  const [itemModal, setItemModal] = useState(false);
  const [systemModal, setSystemModal] = useState(false);

  useEffect(() => {
    apiGet("/add-inventory-items/", {}, setItemsData);
  }, []);

  if (!itemsData)
    return (
      <div className="flex justify-center items-center h-screen text-blue-600 text-xl">
        Loading…
      </div>
    );
  const filteredItems = itemsData?.data?.items?.filter((it) =>
    it.key.toLowerCase().includes(itemSearch.toLowerCase())
  );

  const filteredSystems = itemsData?.data?.systems?.filter((sys) =>
    (sys.displayTag || sys.name || "")
      .toLowerCase()
      .includes(systemSearch.toLowerCase())
  );

  return (
    <>
      <button
        onClick={onBack}
        className="px-4 py-2 bg-gray-200 rounded-lg mb-4"
      >
        ← Back
      </button>

      <Formik
        initialValues={{ itemId: "", systemId, quantity: "" }}
        validationSchema={validationSchema}
        onSubmit={(values, { setSubmitting, setErrors }) => {
          const selectedItem = filteredItems.find(
            (i) => i._id === values.itemId
          );
          const qty = Number(values.quantity);
          if (selectedItem && qty > selectedItem.quantity) {
            setErrors({
              quantity: `Only ${selectedItem.quantity} items available`,
            });
            setSubmitting(false);
            return;
          }

          apiPut("/add-items-history/", values, setSubmitting);
        }}
      >
        {({
          handleChange,
          handleSubmit,
          setFieldValue,
          values,
          errors,
          touched,
          isSubmitting,
        }) => (
          <div className="max-w-xl bg-white shadow-lg p-6 rounded-xl mx-auto">

            {/* ITEM SELECT */}
            <label className="text-gray-700 font-semibold">Select Item</label>
            <button
              onClick={() => setItemModal(true)}
              className="w-full mt-2 border px-4 py-3 rounded-lg flex justify-between items-center bg-white"
            >
              <span className="text-gray-700">
                {values.itemId
                  ? filteredItems.find((i) => i._id === values.itemId)?.key
                  : "Choose an item"}
              </span>
              <IoChevronDown size={20} className="text-gray-500" />
            </button>
            {touched.itemId && errors.itemId && (
              <p className="text-red-500 text-sm mt-1">{errors.itemId}</p>
            )}

            {/* QUANTITY */}
            <label className="text-gray-700 font-semibold mt-6 block">
              Quantity
            </label>
            <input
              type="number"
              placeholder="Enter quantity"
              className="border mt-2 px-4 py-3 rounded-lg w-full bg-white"
              value={values.quantity}
              onChange={handleChange("quantity")}
            />
            {touched.quantity && errors.quantity && (
              <p className="text-red-500 text-sm mt-1">{errors.quantity}</p>
            )}

            {/* SUBMIT */}
            <button
              onClick={handleSubmit}
              className="mt-6 w-full bg-blue-600 text-white py-3 rounded-lg flex items-center justify-center gap-2"
            >
              <IoAddCircleOutline size={22} />
              {isSubmitting ? "Adding…" : "Add to System"}
            </button>

            {/* ITEM PICKER MODAL */}
            {itemModal && (
              <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
                <div className="bg-white w-[380px] rounded-xl shadow-xl p-5">
                  <div className="flex justify-between items-center">
                    <h2 className="text-lg font-semibold">Select Item</h2>
                    <button onClick={() => setItemModal(false)}>
                      <IoClose size={24} />
                    </button>
                  </div>

                  <input
                    type="text"
                    className="border px-3 py-2 rounded-lg w-full mt-3"
                    placeholder="Search items..."
                    value={itemSearch}
                    onChange={(e) => setItemSearch(e.target.value)}
                  />

                  <div className="mt-3 max-h-56 overflow-y-auto space-y-2">
                    {filteredItems.length === 0 && (
                      <p className="text-gray-500 text-center py-4">
                        No items found
                      </p>
                    )}

                    {filteredItems.map((it) => (
                      <button
                        key={it._id}
                        disabled={it.quantity === 0}
                        className={`w-full text-left border p-3 rounded-lg ${
                          it.quantity === 0
                            ? "bg-red-100 text-red-600 cursor-not-allowed"
                            : "hover:bg-gray-100"
                        }`}
                        onClick={() => {
                          if (it.quantity > 0) {
                            setFieldValue("itemId", it._id);
                            setItemModal(false);
                          }
                        }}
                      >
                        {it.key} (Stock: {it.quantity})
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* SYSTEM PICKER MODAL */}
            {systemModal && (
              <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
                <div className="bg-white w-[380px] rounded-xl shadow-xl p-5">
                  <div className="flex justify-between items-center">
                    <h2 className="text-lg font-semibold">Select System</h2>
                    <button onClick={() => setSystemModal(false)}>
                      <IoClose size={24} />
                    </button>
                  </div>

                  <input
                    type="text"
                    className="border px-3 py-2 rounded-lg w-full mt-3"
                    placeholder="Search systems..."
                    value={systemSearch}
                    onChange={(e) => setSystemSearch(e.target.value)}
                  />

                  <div className="mt-3 max-h-56 overflow-y-auto space-y-2">
                    {filteredSystems.length === 0 && (
                      <p className="text-gray-500 text-center py-4">
                        No systems found
                      </p>
                    )}

                    {filteredSystems.map((s) => (
                      <button
                        key={s._id}
                        className="w-full text-left border p-3 rounded-lg hover:bg-gray-100"
                        onClick={() => {
                          setFieldValue("systemId", s._id);
                          setSystemModal(false);
                        }}
                      >
                        {s.displayTag || s.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </Formik>
    </>
  );
};

export default AddItemToSystemForm;
