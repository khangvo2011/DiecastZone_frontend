import { getProducts } from "../services/catalogApi.js";
import useCatalogRequest from "./useCatalogRequest.js";

function useProducts() {
  return useCatalogRequest(getProducts);
}

export default useProducts;
