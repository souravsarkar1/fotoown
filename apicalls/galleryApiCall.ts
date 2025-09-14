import { axiosInstance } from "./commonApiCalls";

export const getAllPhoto = async (page?: number, pageSize?: number) => {
    try {
       const res = await axiosInstance.get(`/image-list?event_id=154770&page=${page}&page_size=${pageSize}&key=4030&order_by=2&order_asc=true`);
        return res.data;
    } catch (error) {
        console.log(error);
       throw error; 
    }
}