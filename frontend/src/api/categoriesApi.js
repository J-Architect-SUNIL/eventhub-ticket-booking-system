import { API_URL, http } from "./httpClient.js";
import { MOCK_CATEGORY_DTOS } from "./mockData.js";

const mockRequest = (value) => new Promise((resolve) => setTimeout(() => resolve(value), 200));

export const categoriesApi = {
  fetchCategories: () => API_URL
    ? http("/api/categories")
    : mockRequest(MOCK_CATEGORY_DTOS.map((category) => ({ ...category }))),
};
