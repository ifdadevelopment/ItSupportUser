// const API_BASE_URL = "https://inventory.ifda.in";
// const API_ROUTE_URL = "https://inventory.ifda.in";
const API_BASE_URL = "http://192.168.29.228:9000";
const API_ROUTE_URL = "http://192.168.29.228:9000";
const IMAGE_ROUTE_URL = 'http://192.168.3.127:8000';

export const locationData = [
    {
        key: "Kalkaji G33",
        label: "Kalkaji G33",
        icon: "location-outline",
        subLocations: [
            { key: "Lab 1", label: "Lab 1", icon: "business-outline", },
            { key: "Lab 2", label: "Lab 2", icon: "business-outline" },
            { key: "Lab 3", label: "Lab 3", icon: "business-outline" },
            { key: "Counseling Cabin", label: "Counseling Cabin", icon: "people-outline" },
            { key: "Backend", label: "Backend", icon: "server-outline" },
        ],
    },
    {
        key: "Kalkaji H18",
        label: "Kalkaji H18",
        icon: "location-outline",
        subLocations: [
            { key: "Lab 1", label: "Lab 1", icon: "business-outline" },
            { key: "Lab 2", label: "Lab 2", icon: "business-outline" },
            { key: "Lab 3", label: "Lab 3", icon: "business-outline" },
        ],
    },
    {
        key: "Badarpur",
        label: "Badarpur",
        icon: "location-outline",
        subLocations: [
            { key: "Lab 1", label: "Lab 1", icon: "business-outline" },
            { key: "Lab 2", label: "Lab 2", icon: "business-outline" },
            { key: "Lab 3", label: "Lab 3", icon: "business-outline" },
            { key: "Lab 4", label: "Lab 4", icon: "business-outline" },
            { key: "Theory", label: "Theory", icon: "school-outline" },
            { key: "Ground Floor", label: "Ground Floor", icon: "home-outline" },
        ],
    },
];

export {
    API_BASE_URL,
    API_ROUTE_URL,
    IMAGE_ROUTE_URL
};