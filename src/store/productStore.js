import { create } from "zustand";
import { fetchJson, getFriendlyError } from "../utils/api.js";
import { env } from "../config/env.js";

export const API_URL = env.productsApiUrl;
export const PRODUCTS_PER_PAGE = 8;

export const useProductStore = create((set) => ({
  products: [],
  totalProducts: 0,
  categories: [],
  loading: true, 
  error: "",

  fetchProducts: async ({ search = "", category = "", sortBy = "", order = "asc", page = 1 }) => {
    set({ loading: true, error: "" });

    const skip = (page - 1) * PRODUCTS_PER_PAGE;
    let url = API_URL + "/products?";
    if (search) url = API_URL + "/products/search?q=" + encodeURIComponent(search) + "&";
    else if (category) url = API_URL + "/products/category/" + category + "?";

    url += "limit=" + PRODUCTS_PER_PAGE + "&skip=" + skip;
    if (sortBy) url += "&sortBy=" + sortBy + "&order=" + order;

    try {
      const data = await fetchJson(url);
      set({ products: data.products, totalProducts: data.total, loading: false });
    } catch (error) {
      set({ loading: false, error: getFriendlyError(error) });
    }
  },

  fetchCategories: async () => {
    try {
      const list = await fetchJson(API_URL + "/products/category-list");
      set({ categories: list });
    } catch {
    }
  },
}));
