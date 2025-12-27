import React, { useEffect } from 'react'
import DynamicForm from '../../../Component/ComonForm/CommonForm'
import logo from "../../../assets/img/logo.png";

const RaiseTicketForm = ({  }) => {

    useEffect(()=>{
        
    },[]);
    return (
        <>
            <DynamicForm
                buttonTitle={"Raise Ticket"}
                fields={[]}
                heading={"Raise Ticket"}
                logo={logo}
                // setIsItemOpen={setIsItemOpen}
                // getData={getData}
                postUrl={'/raise-ticket/'}
            />
        </>
    )
}

export default RaiseTicketForm  