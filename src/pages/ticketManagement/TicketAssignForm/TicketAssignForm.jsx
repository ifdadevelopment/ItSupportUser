import React, { useContext } from 'react'
import DynamicForm from '../../../Component/ComonForm/CommonForm';
import logo from "../../../assets/img/logo.png";
import { DataContext } from '../../../context';
import { useParams } from 'react-router-dom';
import { FaUsers } from 'react-icons/fa';

const TicketAssignForm = ({ setIsItemOpen, getData, data }) => {
    const { id } = useParams();
    const fields = [
        {
            name: "assignedTo", type: "select", label: "Assign To", placeholder: "Select user", icon: FaUsers, required: true,
            options: data.user.map((element) => ({
                value: element._id,  // Use the user's _id as the value
                label: element.name   // Use the user's name as the label
            }))
        }
    ];

    const onSubmit = async (values, { setSubmitting, resetForm }) => {
        console.log(data?.data._id)
        await apiPost(`/update-ticket-status/${data?.data?._id}/`, values, setSubmitting, () => { getData(), setIsItemOpen(false) });

    }

    const { apiPost } = useContext(DataContext);

    return (
        <DynamicForm
            buttonTitle={"Assign Ticket"}
            fields={fields}
            postUrl={''}
            handleSubmit={onSubmit}
            heading={"Assign This Ticket"}
            logo={logo}
            setIsItemOpen={setIsItemOpen}
            getData={getData}
        />
    )
}

export default TicketAssignForm;