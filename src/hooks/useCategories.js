import { getCategories } from "../services/catalogApi.js";
import useCatalogRequest from "./useCatalogRequest.js";

function useCategories() {
  return useCatalogRequest(getCategories);
}

export default useCategories;
