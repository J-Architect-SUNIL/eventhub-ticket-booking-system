import { API_URL, http } from "./httpClient.js";
import { MOCK_CATEGORY_DTOS } from "./mockData.js";

const mockRequest = (value) => new Promise((resolve) => setTimeout(() => resolve(value), 200));

export const categoriesApi = {
  fetchCategories: ({ token } = {}) => API_URL
    ? http("/api/categories", { token })
    : mockRequest(MOCK_CATEGORY_DTOS.map((category) => ({ ...category }))),
};
