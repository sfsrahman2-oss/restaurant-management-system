import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import FoodCard from "../components/FoodCard";
import { useAuth } from "../context/AuthContext";

export default function Home() {
  const { user } = useAuth();
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    api.get("/foods/").then((r) => setFoods(r.data.slice(0, 6))).catch(() => {});
    api.get("/categories/").then((r) => setCategories(r.data)).catch(() => {});
  }, []);

  return (
    <>
      <section className="hero p-4 p-md-5 mb-5 shadow">
        <h1 className="display-5 fw-bold">Good food, served fast.</h1>
        <p className="lead mb-4">Browse our menu, order from your table and pay your bill in a few taps.</p>
        <Link to="/menu" className="btn btn-light btn-lg me-2">View Menu</Link>
        {!user && <Link to="/register" className="btn btn-outline-light btn-lg">Create Account</Link>}
        {user?.role === "admin" && <Link to="/admin" className="btn btn-outline-light btn-lg">Admin Dashboard</Link>}
      </section>

      {categories.length > 0 && (
        <section className="mb-5">
          <h3 className="mb-3">Categories</h3>
          <div className="d-flex flex-wrap gap-2">
            {categories.map((c) => (
              <Link key={c.id} to={`/menu?category=${c.id}`} className="btn btn-outline-dark">
                {c.name} <span className="badge bg-secondary">{c.food_count}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h3 className="mb-0">Popular Dishes</h3>
          <Link to="/menu">See all <i className="bi bi-arrow-right" /></Link>
        </div>
        <div className="row g-4">
          {foods.map((f) => (
            <div className="col-12 col-sm-6 col-lg-4" key={f.id}><FoodCard food={f} /></div>
          ))}
          {foods.length === 0 && <p className="text-muted">No dishes yet.</p>}
        </div>
      </section>
    </>
  );
}
