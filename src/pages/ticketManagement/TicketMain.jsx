import React, { useContext, useEffect, useState } from "react";
import Sidebar from "./TicketSidebar/TicketSideBar"; 
import LoadingSpinner from "../../Component/CustomLoader";
import { DataContext } from "../../context";
import TicketDetailsScreen from "./TicketDetails/TicketDetails";
import { FaSearch } from "react-icons/fa";
import SelfModal from "../../Component/SelfModal/SelfModal";
import TicketFilterForm from "./TicketFilter/TicketFilterForm";

const TicketMain = () => {
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [showTicketFilterForm, setShowTicketFilterForm] = useState(false);
  
  const { apiGet } = useContext(DataContext);
  useEffect(() => {
    apiGet('/get-ticket-status/', {}, setSelectedTicket);
  }, []);

  if (!selectedTicket) {
    return <LoadingSpinner />
  }

  return (
    <>
      <div className="flex">
        <div className="h-[86vh] overflow-y-auto relative">
          <div className="sticky top-0 z-10 bg-white dark:bg-neutral-900 px-2 py-2 border-b border-gray-200 dark:border-neutral-700">
            <div className="w-full   flex items-center justify-between">
              <div className="relative w-full ">
                <input
                  type="text"
                  placeholder="Search Tickets By Location,Name & Status "
                  readOnly
                  onClick={() => {
                    setShowTicketFilterForm(true);
                  }}
                  className="w-full py-3 pl-14 pr-4 rounded text-sm bg-gray-100 dark:bg-neutral-800 border border-gray-300 dark:border-gray-600 text-gray-800 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer transition-all ease-in-out"
                />
                <FaSearch className="absolute left-5 top-1/2 transform -translate-y-1/2 text-gray-400 group-hover:text-blue-600 transition" />
              </div>
            </div>
          </div>
          <Sidebar ticketArr={selectedTicket.data} />
        </div>
        <div className="flex-1">
          {selectedTicket ? (
            <>
              <TicketDetailsScreen />
              {/* //   <TicketDetails ticket={selectedTicket} /> */}
            </>
          ) : (
            <div className="text-center text-gray-500">Select a ticket to view details</div>
          )}
        </div>
      </div>

      <SelfModal
        ModuleCompItem={TicketFilterForm}
        isItemOpen={showTicketFilterForm}
        setIsItemOpen={setShowTicketFilterForm}
        data={selectedTicket}
        setData={setSelectedTicket}
      />
    </>
  );
};

export default TicketMain;
