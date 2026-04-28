import { useEffect, useState } from "react";
import PRODUCT_API from "../../services/productApi";
import { motion } from "framer-motion";

const ProductDashboard = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(false);

  // ---------------- FILTERS ----------------
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("");

  // ---------------- PRODUCT FORM ----------------
  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    stock: "",
    category_id: "",
    image: null, // ✅ ADDED
  });

  const [editId, setEditId] = useState(null);

  // ---------------- CATEGORY FORM ----------------
  const [categoryForm, setCategoryForm] = useState({
    name: "",
  });

  // ---------------- PAGINATION ----------------
  const [page, setPage] = useState(1);
  const itemsPerPage = 5;

  // ---------------- FETCH DATA ----------------
  const loadData = async () => {
    setLoading(true);
    try {
      const [pRes, cRes] = await Promise.all([
        PRODUCT_API.get("/products/"),
        PRODUCT_API.get("/categories/"),
      ]);

      setProducts(pRes.data);
      setCategories(cRes.data);
    } catch (err) {
      console.log("LOAD ERROR:", err.response?.data || err.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  // ---------------- INPUT ----------------
  const handleProductChange = (e) => {
    const { name, value, files, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]:
        type === "checkbox"
          ? checked
          : files
          ? files[0]
          : value,
    }));
  };

  const handleCategoryChange = (e) => {
    setCategoryForm({ name: e.target.value });
  };

  // ---------------- CREATE / UPDATE ----------------
  const handleProductSubmit = async (e) => {
    e.preventDefault();

    try {
      const formData = new FormData();

      formData.append("name", form.name);
      formData.append("description", form.description);
      formData.append("price", form.price);
      formData.append("stock", form.stock);
      formData.append("category_id", form.category_id);

      if (form.image) {
        formData.append("image", form.image);
      }

      if (editId) {
        await PRODUCT_API.put(`/products/${editId}/`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      } else {
        await PRODUCT_API.post("/products/", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      setForm({
        name: "",
        description: "",
        price: "",
        stock: "",
        category_id: "",
        image: null,
      });

      setEditId(null);
      loadData();
    } catch (err) {
      console.log("PRODUCT SAVE ERROR:", err.response?.data || err.message);
    }
  };

  // ---------------- DELETE PRODUCT ----------------
  const handleDeleteProduct = async (id) => {
    await PRODUCT_API.delete(`/products/${id}/`);
    loadData();
  };

  // ---------------- CATEGORY ----------------
  const handleCategorySubmit = async () => {
    await PRODUCT_API.post("/categories/", {
      name: categoryForm.name.trim(),
    });

    setCategoryForm({ name: "" });
    loadData();
  };

  const handleDeleteCategory = async (id) => {
    await PRODUCT_API.delete(`/categories/${id}/`);
    loadData();
  };

  // ---------------- EDIT ----------------
  const handleEditProduct = (p) => {
    setForm({
      name: p.name || "",
      description: p.description || "",
      price: p.price || "",
      stock: p.stock || "",
      category_id: p.category?.id || "",
      image: null,
    });

    setEditId(p.id);
  };

  // ---------------- FILTER ----------------
  const filteredProducts = products
    .filter((p) => p.name.toLowerCase().includes(search.toLowerCase()))
    .filter((p) =>
      filterCategory ? p.category?.id === Number(filterCategory) : true
    );

  const paginated = filteredProducts;

  return (
    <div className="min-h-screen bg-[#0b0f19] text-white flex">

      {/* SIDEBAR */}
      <div className="w-64 bg-white/5 backdrop-blur-xl border-r border-white/10 p-6">
        <h1 className="text-xl font-bold text-yellow-400 mb-8">
          PRODUCT PANEL
        </h1>
      </div>

      {/* MAIN */}
      <div className="flex-1 p-10 flex flex-col gap-6">

        {/* FILTERS */}
        <div className="flex gap-3">
          <input
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="p-2 bg-black/30 rounded flex-1"
          />

          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="p-2 bg-black/30 rounded"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* CATEGORY */}
        <div className="bg-white/5 p-4 rounded-xl">
          <h2 className="font-bold mb-2">Categories</h2>

          <div className="flex gap-2">
            <input
              value={categoryForm.name}
              onChange={handleCategoryChange}
              placeholder="New category"
              className="p-2 bg-black/30 rounded flex-1"
            />

            <button
              onClick={handleCategorySubmit}
              className="bg-green-500 text-black px-4 rounded"
            >
              Add
            </button>
          </div>

          <div className="flex gap-2 mt-3 flex-wrap">
            {categories.map((c) => (
              <span key={c.id} className="bg-black/40 px-3 py-1 rounded flex gap-2">
                {c.name}
                <button onClick={() => handleDeleteCategory(c.id)}>✕</button>
              </span>
            ))}
          </div>
        </div>

        {/* PRODUCT FORM */}
        <div className="bg-white/5 p-4 rounded-xl">
          <h2 className="font-bold mb-3">
            {editId ? "Edit Product" : "Add Product"}
          </h2>

          <div className="grid grid-cols-2 gap-3">

            <input name="name" value={form.name} onChange={handleProductChange}
              className="p-2 bg-black/30 rounded" placeholder="Name" />

            <input name="price" value={form.price} onChange={handleProductChange}
              className="p-2 bg-black/30 rounded" placeholder="Price" />

            <input name="stock" value={form.stock} onChange={handleProductChange}
              className="p-2 bg-black/30 rounded" placeholder="Stock" />


            <select name="category_id" value={form.category_id}
              onChange={handleProductChange}
              className="p-2 bg-black/30 rounded">

              <option value="">Category</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>


            {/* IMAGE INPUT */}
            <input
              type="file"
              name="image"
              onChange={handleProductChange}
              className="col-span-2 p-2 bg-black/30 rounded"
            />

            <textarea name="description" value={form.description}
              onChange={handleProductChange}
              className="col-span-2 p-2 bg-black/30 rounded"
              placeholder="Description"
            />
          </div>

          <button
            onClick={handleProductSubmit}
            className="mt-3 bg-yellow-500 text-black px-6 py-2 rounded"
          >
            {editId ? "Update" : "Add"}
          </button>
        </div>

        {/* PRODUCTS TABLE */}
        <div className="bg-white/5 p-4 rounded-xl overflow-x-auto">

          <h2 className="font-bold mb-3">Products</h2>

          {loading ? (
            <p>Loading...</p>
          ) : (
            <table className="w-full text-sm">

              <thead>
                <tr className="text-yellow-400 border-b">
                  <th>Image</th>
                  <th>Name</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th>Category</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {paginated.map((p) => (
                  <tr key={p.id} className="border-b border-white/10">

                    {/* IMAGE */}
                    <td>
                      {p.image ? (
                        <img
                          src={p.image}
                          className="w-10 h-10 object-cover rounded"
                        />
                      ) : "—"}
                    </td>

                    <td>{p.name}</td>
                    <td>${p.price}</td>

                    <td className={p.stock < 5 ? "text-red-400" : ""}>
                      {p.stock}
                    </td>

                    <td>
                      {p.active ? "Active" : "Inactive"}
                    </td>

                    <td>{p.category?.name}</td>

                    <td className="flex gap-2">
                      <button onClick={() => handleEditProduct(p)}
                        className="bg-yellow-500 text-black px-2 rounded">
                        Edit
                      </button>

                      <button onClick={() => handleDeleteProduct(p.id)}
                        className="bg-red-500 px-2 rounded">
                        Delete
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>
          )}
        </div>

      </div>
    </div>
  );
};

export default ProductDashboard;