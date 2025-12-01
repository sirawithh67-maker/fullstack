"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function ProductsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [error, setError] = useState("");

  // state สำหรับฟอร์ม
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [editingId, setEditingId] = useState(null); // ถ้ามีค่า = โหมดแก้ไข

  // กันหน้า: ต้องล็อกอินก่อน
  useEffect(() => {
    if (status === "loading") return;
    if (!session) {
      router.push("/login");
    }
  }, [status, session, router]);

  // ดึง products หลังจากที่รู้แล้วว่ามี session
  useEffect(() => {
    async function fetchProducts() {
      try {
        setLoadingProducts(true);
        const res = await fetch("/api/products");
        if (!res.ok) {
          throw new Error("Failed to fetch products");
        }
        const data = await res.json();
        setProducts(data);
      } catch (e) {
        setError(e.message);
      } finally {
        setLoadingProducts(false);
      }
    }

    if (session) {
      fetchProducts();
    }
  }, [session]);

  if (status === "loading" || (!session && status !== "loading")) {
    return <div style={{ padding: "2rem" }}>Loading...</div>;
  }

  // ------------ สร้าง / แก้ไข ------------
  async function handleSubmit(e) {
    e.preventDefault();

    const payload = {
      name,
      price: Number(price),
    };

    try {
      setError("");

      if (!editingId) {
        // CREATE
        const res = await fetch("/api/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        if (!res.ok) {
          throw new Error("Create product failed");
        }
      } else {
        // UPDATE
        const res = await fetch(`/api/products/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        if (!res.ok) {
          throw new Error("Update product failed");
        }
      }

      // reset form
      setName("");
      setPrice("");
      setEditingId(null);

      // reload products
      const res = await fetch("/api/products");
      const data = await res.json();
      setProducts(data);
    } catch (e) {
      setError(e.message);
    }
  }

  function startEdit(p) {
    setEditingId(p.id);
    setName(p.name);
    setPrice(p.price.toString());
  }

  function cancelEdit() {
    setEditingId(null);
    setName("");
    setPrice("");
  }

  // ------------ ลบ ------------
  async function handleDelete(id) {
    if (!confirm("Delete this product?")) return;
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        throw new Error("Delete product failed");
      }

      // reload
      const res2 = await fetch("/api/products");
      const data = await res2.json();
      setProducts(data);
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <div style={{ padding: "2rem", color: "white" }}>
      <h1>Products</h1>
      <p>Logged in as: {session?.user?.email}</p>

      {/* ฟอร์มเพิ่ม/แก้ไข product */}
      <div
        style={{
          border: "1px solid #444",
          padding: "1rem",
          borderRadius: "8px",
          marginBottom: "1.5rem",
        }}
      >
        <h2>{editingId ? "Edit Product" : "Create New Product"}</h2>
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: "0.5rem" }}>
            <label>Name</label>
            <input
              style={{ width: "100%", padding: "0.4rem" }}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div style={{ marginBottom: "0.5rem" }}>
            <label>Price</label>
            <input
              type="number"
              step="0.01"
              style={{ width: "100%", padding: "0.4rem" }}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
          </div>
          <button type="submit">
            {editingId ? "Save changes" : "Create"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={cancelEdit}
              style={{ marginLeft: "0.5rem" }}
            >
              Cancel
            </button>
          )}
        </form>
      </div>

      {loadingProducts && <p>Loading products...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}
      {!loadingProducts && products.length === 0 && <p>No products found.</p>}

      {/* ตารางสินค้า */}
      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
        }}
      >
        <thead>
          <tr>
            <th style={{ borderBottom: "1px solid #444", padding: "0.5rem" }}>
              ID
            </th>
            <th style={{ borderBottom: "1px solid #444", padding: "0.5rem" }}>
              Name
            </th>
            <th style={{ borderBottom: "1px solid #444", padding: "0.5rem" }}>
              Price
            </th>
            <th style={{ borderBottom: "1px solid #444", padding: "0.5rem" }}>
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id}>
              <td
                style={{
                  borderBottom: "1px solid #333",
                  padding: "0.5rem",
                }}
              >
                {p.id}
              </td>
              <td
                style={{
                  borderBottom: "1px solid #333",
                  padding: "0.5rem",
                }}
              >
                {p.name}
              </td>
              <td
                style={{
                  borderBottom: "1px solid #333",
                  padding: "0.5rem",
                }}
              >
                {p.price}
              </td>
              <td
                style={{
                  borderBottom: "1px solid #333",
                  padding: "0.5rem",
                }}
              >
                <button onClick={() => startEdit(p)}>Edit</button>
                <button
                  onClick={() => handleDelete(p.id)}
                  style={{ marginLeft: "0.5rem" }}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
