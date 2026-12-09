import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api, { getErrorMessage } from "../../api/axios";
import ErrorMessage from "../../components/ErrorMessage";
import FoodCard from "../../components/FoodCard";
import Loader from "../../components/Loader";

export default function Menu() {
  const [params, setParams] = useSearchParams();
  const category = params.get("category") || "";
  const [search, setSearch] = useState("");
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/categories/").then((r) => setCategories(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => {
      const query = {};
      if (category) query.category = category;
      if (search) query.search = search;
      api.get("/foods/", { params: query })
        .then((r) => { setFoods(r.data); setError(""); })
        .catch((e) => setError(getErrorMessage(e)))
        .finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(t);
  }, [category, search]);

  return (
    <>
      <h2 className="mb-3">Our Menu</h2>
      <div className="row g-2 mb-4">
        <div className="col-12 col-md-8">
          <input className="form-control" placeholder="Search food..." value={search}
                 onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="col-12 col-md-4">
          <select className="form-select" value={category}
                  onChange={(e) => setParams(e.target.value ? { category: e.target.value } : {})}>
            <option value="">All categories</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
      </div>
      <ErrorMessage message={error} />
      {loading ? (
        <Loader />
      ) : foods.length === 0 ? (
        <p className="text-muted text-center py-5">No food items found.</p>
      ) : (
        <div className="row g-4">
          {foods.map((f) => (
            <div className="col-12 col-sm-6 col-lg-4 col-xl-3" key={f.id}><FoodCard food={f} /></div>
          ))}
        </div>
      )}
    </>
  );
}
