import React, { useContext } from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import { ToastContainer, toast } from 'react-toastify';
import { FaSpinner } from 'react-icons/fa';
import Select from 'react-select';
import 'react-toastify/dist/ReactToastify.css';

import genrateInitalValues from '../generateInitialValues';
import generateValidationSchema from '../generateValidationSchema';
import axios from 'axios';
import { DataContext } from '../../context';

const DynamicForm = ({
  fields,
  heading,
  buttonTitle,
  postUrl,
  setIsItemOpen,
  theme = 'light',
  logo,
  handleSubmit,
  getData = async () => { },
  errorMessages = {},
  gradientColors = "linear-gradient(to right, #ee7724, #d8363a, #dd3675, #b44593)"
}) => {

  const initialValues = genrateInitalValues(fields);
  const validationSchema = generateValidationSchema(fields);
  const { apiPost } = useContext(DataContext);

  return (
    <div className="rounded-lg mx-auto max-w-5xl">
      <div className="px-10 py-8">
        <div className="text-center mb-4">
          {logo && <img className="mx-auto w-40 sm:w-48 mb-4" src={logo} alt="logo" />}
          <h4 className="text-lg font-semibold text-gray-800 tracking-wide">
            {heading}
          </h4>
        </div>
        <Formik
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={async (values, { setSubmitting, resetForm, setFieldError }) => {
            try {
              setSubmitting(true);

              if (handleSubmit) {
                await handleSubmit(values, { setSubmitting, resetForm, setFieldError });
                getData();
              } else {
                await apiPost(postUrl, values, setSubmitting, () => {
                  toast.success("Form submitted successfully!");
                  getData();
                  resetForm();
                  setIsItemOpen(false);
                });
              }
            } catch (error) {
              console.log(error);
              toast.error(errorMessages.submitFailed || "Submission failed.");
            } finally {
              setSubmitting(false);
            }
          }}
        >

          {({ isSubmitting, setFieldValue, values }) => (
            <Form>
              <div className="space-y-5">

                {fields.map(({ name, label, type, placeholder, options = [], icon: Icon, onChange }) => {

                  const safeValue = values[name] ?? ""; 

                  return (
                    <div key={name} className="relative">
                      <label
                        htmlFor={name}
                        className="block mb-1 text-sm font-medium text-gray-700"
                      >
                        {label || placeholder || name}
                      </label>
                      {type === "select" ? (
                        <Select
                          key={name}
                          name={name}
                          options={options.map(opt =>
                            typeof opt === "object"
                              ? { value: opt.value, label: opt.label }
                              : { value: opt, label: opt }
                          )}
                          value={
                            options
                              .map(opt =>
                                typeof opt === "object"
                                  ? { value: opt.value, label: opt.label }
                                  : { value: opt, label: opt }
                              )
                              .find(opt => opt.value === safeValue) || null
                          }
                          onChange={(option) => {
                            setFieldValue(name, option?.value || "");
                            onChange && onChange(option?.value, setFieldValue);
                          }}
                          placeholder={placeholder || label || name}
                          styles={{
                            control: (base, state) => ({
                              ...base,
                              borderColor: state.isFocused ? "#f97316" : "#d1d5db",
                              boxShadow: state.isFocused
                                ? "0 0 0 1px #f97316"
                                : "",
                              fontSize: "0.875rem",
                              borderRadius: 8,
                            }),
                            menu: base => ({
                              ...base,
                              zIndex: 1000,
                            }),
                          }}
                        />
                      ) : (
                        <div className="relative">
                          {Icon && (
                            <Icon
                              size={20}
                              className="absolute top-2.5 left-2.5 text-gray-400"
                            />
                          )}

                          <input
                            id={name}
                            name={name}
                            type={type || "text"}
                            value={safeValue}             
                            onChange={(e) =>
                              setFieldValue(name, e.target.value)
                            }
                            placeholder={placeholder}
                            className={`w-full rounded border border-gray-300 bg-transparent ${Icon ? "pl-10" : "pl-3"
                              } py-2 focus:border-orange-600 focus:outline-none`}
                          />
                        </div>
                      )}

                      <ErrorMessage
                        name={name}
                        component="div"
                        className="text-red-500 text-sm mt-1"
                      />
                    </div>
                  );
                })}
              </div>
              <div className="mt-6 text-center">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  style={{ background: gradientColors }}
                  className="w-full rounded px-6 py-2.5 font-semibold uppercase text-white shadow-md transition hover:shadow-lg disabled:opacity-70"
                >
                  {isSubmitting ? (
                    <FaSpinner size={23} className="animate-spin mx-auto" />
                  ) : (
                    buttonTitle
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

export default DynamicForm;
