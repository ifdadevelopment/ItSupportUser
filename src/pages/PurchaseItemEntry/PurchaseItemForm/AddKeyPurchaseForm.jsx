import React from "react";
import DynamicForm from "../../../Component/ComonForm/CommonForm";
import logo from "../../../assets/img/logo.png";
import { BsKey } from "react-icons/bs";
import { BiCopy } from "react-icons/bi";

const AddPurchaseKeyForm = ({ setIsItemOpen, getData }) => {
  const arrFields = [
    {
      name: "name",
      type: "text",
      label: "Add Key",
      placeholder: "Enter Purchase Key",
      required: true,
      icon: BsKey,
    },
    {
      name: "description",
      type: "textarea",
      label: "Add Key",
      placeholder: "Enter Description Of Key",
      required: true,
      icon: BiCopy,
    },
  ];

  return (
   <section className="mx-auto">
      <div className=" max-w-5xl">
      <DynamicForm
        fields={arrFields}
        heading="Add Purchase Key"
        buttonTitle="Add"
        getData={getData}
        postUrl="/create-key-controler/"
        theme="light"
        setIsItemOpen={setIsItemOpen}
        logo={logo}
      />
    </div>
    </section>
  );
};

export default AddPurchaseKeyForm;
