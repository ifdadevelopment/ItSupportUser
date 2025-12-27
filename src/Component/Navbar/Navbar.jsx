import React, { useState, useRef, useEffect, useContext } from "react";
import { NavLink } from "react-router-dom";
import logo from "../../pages/auth/LoginPage/logo.png";
import SelfModal from "../SelfModal/SelfModal";
import RegisterPage from "../../pages/auth/RegisterPage/RegisterUser";
import ChangePasswordForm from "../../pages/auth/ChangePasswordForm/ChangePasswordForm";
import { CiPower } from "react-icons/ci";
import { RiShutDownFill } from "react-icons/ri";
import { BsPower } from "react-icons/bs";
import LoadingSpinner from "../CustomLoader";
import { FaSpinner } from "react-icons/fa";
import { DataContext } from "../../context";

const Navbar = ({ user }) => {
  const [showCreateUser, setShowCreateUser] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [changePasswordForm, setChangePasswordForm] = useState(false);
  const [logoutBtn, setLogoutBtn] = useState(false);
  const dropdownRef = useRef(null);

  const commonBtnClass =
    "px-4 py-2 text-sm font-medium rounded hover:bg-gray-100 transition w-full text-left";

  const { logoutFunc } = useContext(DataContext);
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const navItems = [
  { name: "Home", label: "Home", route: "/home", user: ["admin", "user", "technician"] },
  { name: "TicketConsole", label: "Ticket's Console", route: "/ticket-management", user: ["admin", "technician"] },
  { name: "LabPCs", label: "Lab & Office PCs", route: "/inventory/search", user: ["admin", "technician"] },
  { name: "PurchaseItem", label: "Purchase Items", route: "/purchase-inventory-details", user: ["admin", "technician"] },

    {
      label: (
        <div
          className="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-semibold cursor-pointer"
        >
          {user?.name?.charAt(0).toUpperCase() || 'U'}
        </div>
      ),
      user: ["user", 'admin', 'technician'],
      type: "button",
      options: [
        {
          name: "RegisterUser",
          label: "Add User",
          user: "admin",
          className: `${commonBtnClass} hover:text-blue-600`,
          handleClick: () => {
            setShowCreateUser(true);
            setIsDropdownOpen(false);
          },
        },
        {
          name: "ChangePassword",
          label: "Change Password",
          user: "all",
          className: `${commonBtnClass} hover:text-blue-600`,
          handleClick: () => {
            setChangePasswordForm(true);
            setIsDropdownOpen(false);
          },
        },
        {
          name: "Logout",
          label: logoutBtn ? <FaSpinner className="animate-spin text-blue-600" /> : <div className="flex">{<BsPower size={19} />} Logout </div>,
          user: "all",
          className: `${commonBtnClass} bg-red-500 text-white hover:bg-red-600`,
          handleClick: () => {
            setLogoutBtn(true);
            logoutFunc(() => {
              setIsDropdownOpen(false);
              setLogoutBtn(false);
            })
            // setIsDropdownOpen(false);
          },
        },
      ],

    },
  ];

  return (
    <>
      <header className="fixed top-0 left-0 right-0 h-20 bg-white shadow-md z-50">
        <nav className="flex items-center justify-between h-full px-6 md:px-12">

          <NavLink to="/home">
            <img src={logo} alt="App Logo" className="h-10 cursor-pointer" />
          </NavLink>

          {/* Desktop Menu */}
          <div className="hidden md:flex gap-4 items-center">
            {navItems
              .filter(item => item.user.includes(user.user_type)).map((item, index) =>
                item.options ? (
                  <div key={index} className="relative" ref={dropdownRef}>
                    <div onClick={() => setIsDropdownOpen(prev => !prev)}>
                      {item.label}
                    </div>

                    {/* Dropdown */}
                    {isDropdownOpen && (
                      <div className="absolute right-0 top-12 w-60 p-4 bg-white rounded-xl shadow-xl border border-gray-200 z-50 py-2 flex flex-col items-center text-center gap-2">
                        {item.options
                          .filter(opt => {
                            if (opt.user === "admin") return user.user_type === "admin";
                            if (opt.user === "all") return true;
                            return false;
                          })
                          .map((opt, i) => (
                            <button
                              key={i}
                              onClick={opt.handleClick}
                              className={`${opt.className} text-center w-full`}
                            >
                              {opt.label}
                            </button>
                          ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <NavLink
                    key={index}
                    to={item.route}
                    className={({ isActive }) =>
                      `text-[15px] font-medium px-3 py-2 rounded transition ${isActive ? "text-blue-600 bg-blue-100" : "text-gray-700 hover:bg-gray-100"
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                )
              )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            className="md:hidden text-2xl"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? "✖" : "☰"}
          </button>
        </nav>
      </header>

      {/* Add User Modal */}
      <SelfModal
        ModuleCompItem={RegisterPage}
        isItemOpen={showCreateUser}
        setIsItemOpen={setShowCreateUser}
      />
      <SelfModal
        ModuleCompItem={ChangePasswordForm}
        isItemOpen={changePasswordForm}
        setIsItemOpen={setChangePasswordForm}
      />
    </>
  );
};

export default Navbar;
