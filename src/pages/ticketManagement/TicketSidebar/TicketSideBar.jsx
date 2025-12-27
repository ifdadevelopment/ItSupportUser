import React from 'react';
import TicketCard from '../../../Component/Cards/TicketCards'; 

const TicketSideBar = ({ ticketArr }) => {
  console.log(ticketArr);
  return (
    <div className="p-6 bg-gray-100 rounded-xl shadow-lg flex flex-col md:w-[33vw]">  
      {ticketArr && ticketArr.length > 0 ? (
        <div className="w-full">
          {ticketArr.map((ticket) => (
            <TicketCard key={ticket._id} item={ticket} />
          ))}
        </div>
      ) : (
        <div className="w-full p-6 bg-gray-100 rounded-xl shadow-lg flex flex-col h-[60vh] justify-center items-center">
          <h1 className="text-center text-gray-500">No tickets available</h1>
        </div>
      )}
    </div>
  );
};

export default TicketSideBar;