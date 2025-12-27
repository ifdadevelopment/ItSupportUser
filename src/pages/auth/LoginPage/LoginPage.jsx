import React, { useContext, useEffect } from "react";
import DynamicForm from "../../../Component/ComonForm/CommonForm";
import { MdEmail, MdLock } from 'react-icons/md';
import logo from "./logo.png";
import { DataContext } from "../../../context";
import { useNavigate, useNavigation } from "react-router-dom";
import axios from "axios";
import { API_BASE_URL } from "../../../config";

const LoginPage = () => {
  const navigate = useNavigate();

  const { user, checkSession } = useContext(DataContext);

  const loginFields = [
    { name: 'email', type: 'email', label: 'Email Address', placeholder: 'Enter your email', required: true, icon: MdEmail },
    { name: 'password', type: 'password', label: 'Password', placeholder: 'Enter your password', required: true, icon: MdLock }
  ];
  
  const getUserInfo = async () => {
    await checkSession();
    if (user?.user_type == 'admin') {
      navigate("/home/")
    }
  }

  useEffect(() => {
    getUserInfo();
  }, []);

  const { setToken, setUser } = useContext(DataContext);

  const handleSubmit = async (values, { setSubmitting, resetForm }) => {
    setSubmitting(true);
    const res = await axios.post(`${API_BASE_URL}/login/`, values);
    localStorage.setItem("refreshToken", res?.data?.refreshToken);
    setToken(res.data?.accessToken);
    setUser(res?.data?.my_user);
    setSubmitting(false);
    resetForm();
    navigate("/home");
  }

  return <>
    <section className="gradient-form  min-h-screen bg-neutral-200 dark:bg-neutral-700 flex items-center justify-center py-6">
      <div className=" max-w-2xl bg-white rounded-xl px-4 sm:px-6">
        <DynamicForm
          fields={loginFields}
          heading="Login to Your Account"
          buttonTitle="Login"
          postUrl="/login/"
          theme="light"
          logo={logo}
          handleSubmit={handleSubmit}
        />
      </div>
    </section>
  </>
}

export default LoginPage;