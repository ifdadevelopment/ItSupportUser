import React, { useContext } from "react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import Select from "react-select";
import genrateInitalValues from "../generateInitialValues";
import generateValidationSchema from "../generateValidationSchema";
import { FaSearch, FaSpinner } from "react-icons/fa";
import logo from '../../assets/img/logo.png';
import { DataContext } from "../../context";

const SearchForm = ({
    fields = [],
    heading = "Search Filters",
    onSearch,
    submitButtonText = "Search",
    route,
    setData,
    setShowModal,
    gradientColors = "linear-gradient(to right, #ee7724, #d8363a, #dd3675, #b44593)"
}) => {
    const initialValues = genrateInitalValues(fields);
    const validationSchema = generateValidationSchema(fields);
    const { apiGet } = useContext(DataContext);
    const selectStyles = {
        control: (base, state) => ({
            ...base,
            borderColor: state.isFocused ? "#2563EB" : "#D1D5DB",
            boxShadow: state.isFocused ? "0 0 0 2px rgba(37,99,235,0.3)" : "none",
            "&:hover": { borderColor: "#2563EB" },
            minHeight: "44px",
            borderRadius: "6px",
            paddingLeft: "2.2rem", // space for icon
            fontSize: "0.875rem",
        }),
        valueContainer: (base) => ({
            ...base,
            paddingLeft: "0", // aligns with icon
        }),
        placeholder: (base) => ({
            ...base,
            color: "#6B7280",
            fontWeight: 500,
        }),
        singleValue: (base) => ({
            ...base,
            color: "#111827",
        }),
        indicatorsContainer: (base) => ({
            ...base,
            paddingRight: "0.5rem",
        }),
    };

    return (
        <div className="rounded-lg w-full bg-white shadow-md h-full">
            <div className="px-4 sm:px-6 md:px-10 py-8 sm:py-10">
                {/* Heading */}
                <div className="text-center mb-8">
                    {logo && (
                        <img className="mx-auto w-40 sm:w-48 mb-4" src={logo} alt="logo" />
                    )}
                    <h4 className="text-base sm:text-lg font-medium text-gray-800 tracking-wide">
                        {heading}
                    </h4>

                </div>

                <Formik
                    initialValues={initialValues}
                    validationSchema={validationSchema}
                    onSubmit={(values, { setSubmitting }) => {
                        if (onSearch) {
                            onSearch(values, { setSubmitting });
                        }
                        else {
                            Object.keys(values).forEach(key => {
                                if (values[key] === null || values[key] === undefined || values[key] === "") {
                                    delete values[key];
                                }
                            });
                            apiGet(route, values, setData, () => {
                                console.log(setShowModal);
                                setShowModal(false)
                            });
                        }
                    }}
                >
                    {({ isSubmitting, setFieldValue, values }) => (
                        <Form>
                            <div className="grid gap-6">
                                {fields.map(
                                    ({
                                        name,
                                        type = "text",
                                        placeholder,
                                        options = [],
                                        icon: Icon,
                                        component,
                                        onChange,
                                    }) => (
                                        <div className="relative" key={name}>
                                            {/* 🔁 Select Field */}
                                            {type === "select" ? (
                                                <>
                                                    <Select
                                                        name={name}
                                                        options={options}
                                                        placeholder={placeholder || `Select ${name}`}
                                                        styles={selectStyles}
                                                        className="text-sm"
                                                        value={
                                                            options.find(
                                                                (opt) => opt.value === values[name]
                                                            ) || null
                                                        }
                                                        onChange={(selected) => {
                                                            const value = selected?.value || "";
                                                            setFieldValue(name, value);
                                                            if (onChange)
                                                                onChange(value, setFieldValue, values);
                                                        }}
                                                        isClearable
                                                    />
                                                    {Icon && (
                                                        <Icon className="absolute top-3 left-3 text-gray-500" size={18} />
                                                    )}
                                                </>
                                            ) : component ? (
                                                component
                                            ) : (
                                                <>
                                                    <Field
                                                        type={type}
                                                        name={name}
                                                        placeholder={placeholder}
                                                        onChange={(e) => {
                                                            const value = e.target.value;
                                                            setFieldValue(name, value);
                                                            if (onChange)
                                                                onChange(value, setFieldValue, values);
                                                        }}
                                                        className="w-full text-sm pl-10 py-2.5 rounded border border-gray-300 bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                                    />
                                                    {Icon && (
                                                        <Icon className="absolute top-3 left-3 text-gray-500" size={18} />
                                                    )}
                                                </>
                                            )}

                                            <ErrorMessage
                                                name={name}
                                                component="div"
                                                className="text-red-500 text-sm mt-1"
                                            />
                                        </div>
                                    )
                                )}
                            </div>
                            <div className="mt-8 text-center">
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    style={{ background: gradientColors }}
                                    className="text-center w-full rounded px-6 py-2.5 font-semibold uppercase text-white shadow-md transition hover:shadow-lg disabled:opacity-70"
                                >
                                    {isSubmitting ? (
                                        <FaSpinner className="animate-spin mx-auto" size={24} />
                                    ) : (
                                        <>
                                            <span>{submitButtonText}</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </Form>
                    )}
                </Formik>
            </div>
        </div>
    );
};

export default SearchForm;
