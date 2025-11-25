import axios from 'axios';

const API_BASE_URL = 'http://localhost:5001/api/news';

export const fetchClusters = async (category = 'general') => {
    try {
        const response = await axios.get(`${API_BASE_URL}/clusters`, {
            params: { category }
        });
        return response.data;
    } catch (error) {
        console.error("Error fetching clusters:", error);
        throw error;
    }
};

export const getClusterById = async (id) => {
    const response = await axios.get(`${API_BASE_URL}/clusters/${id}`);
    return response.data;
};
