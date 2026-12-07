import axios from "axios";

const API = "http://127.0.0.1:8001";

export const createChart = async (user_id: string, query: string) => {
  const res = await axios.post(`${API}/chat/entry`, {
    user_id,
    query
  });
  return res.data;
};

export const getChartMessages = async (chart_id: string) => {
  const res = await axios.get(`${API}/messages/${chart_id}`);
  return res.data;
};

export const saveMessage = async (payload: any) => {
  const res = await axios.post(`${API}/messages/`, payload);
  return res.data;
};
