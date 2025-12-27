import React, { useContext } from "react";
import DynamicForm from "../../../Component/ComonForm/CommonForm";
import { MdEmail, MdLock, MdVerifiedUser } from 'react-icons/md';
import logo from "../../../assets/img/logo.png"
import { DataContext } from "../../../context";
import { useNavigate, useNavigation } from "react-router-dom";
import axios from "axios";
import { API_BASE_URL } from "../../../config";
import { BiUser } from "react-icons/bi";

const RegisterPage = ({ setIsItemOpen }) => {
  const navigate = useNavigate();
  
  const userTypes = ["admin", "manager", "technician", "user"];
  const registerFields = [
    { name: 'email', type: 'email', label: 'Email Address', placeholder: 'Enter your email', required: true, icon: MdEmail },
    { name: 'name', type: 'text', label: 'Name', placeholder: 'Enter your Name', required: true, icon: MdVerifiedUser },
    { name: 'user_type', type: 'select', label: 'User Type', placeholder: 'Select User Role', required: true, icon: BiUser,
options: userTypes.map((type) => ({
      label: type.charAt(0).toUpperCase() + type.slice(1),
      value: type
    }))
     },
    { name: 'password', type: 'password', label: 'Password', placeholder: 'Enter your password', required: true, icon: MdLock }
  ];

  const { setToken, setUser } = useContext(DataContext);

//   const handleSubmit = async (values, { setSubmitting, resetForm }) => {
//     setSubmitting(true);
//   }

  return <>
        <DynamicForm
          fields={registerFields}
          heading="Create New User"
          buttonTitle="Create New User"
          postUrl="/register/"
          theme="light"
          setIsItemOpen={setIsItemOpen}
          logo={logo}
        />
  </>
}

export default RegisterPage;