import { useState, useEffect } from "react";
import { fetchJson, getFriendlyError, prettyCategory } from "../utils/api.js";
import { API_URL } from "../store/productStore.js";
import { useToast } from "../context/ToastContext.jsx";
import { useForm } from "../hooks/useForm.js";
import { useActivityStore } from "../store/activityStore.js";
import { validateProduct } from "../utils/validators.js";
import { filterProducts, sortProducts, productSortOptions, getProductStats } from "../utils/products.js";
import { formatPrice } from "../utils/cart.js";
import { SkeletonRows } from "./ui/Skeleton.jsx";
import Field from "./ui/Field.jsx";
import Modal from "./ui/Modal.jsx";
import { ErrorMessage, EmptyMessage } from "./ui/StatusMessage.jsx";

const jsonHeaders = { "Content-Type": "application/json" };

function ProductForm({ product, isSaving, onSave, onCancel }) {
  const start = product
    ? { title: product.title, category: product.category, price: String(product.price), stock: String(product.stock) }
    : { title: "", category: "", price: "", stock: "" };

  const form = useForm(start, validateProduct);

  function save(v) {
    onSave({ title: v.title.trim(), category: v.category.trim(), price: Number(v.price), stock: Number(v.stock) });
  }

  return (
    <form onSubmit={form.handleSubmit(save)} noValidate className="form-grid">
      <Field label="Title" {...form.fieldProps("title")} />
      <Field label="Category" {...form.fieldProps("category")} />
      <Field label="Price ($)" type="number" step="0.01" {...form.fieldProps("price")} />
      <Field label="Stock" type="number" {...form.fieldProps("stock")} />
      <div className="row">
        <button type="submit" className="btn btn--primary" disabled={isSaving}>
          {isSaving ? "Saving..." : "Save"}
        </button>
        <button type="button" className="btn" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

function ProductRow({ product, onEdit, onDelete }) {
  return (
    <tr>
      <td>{product.id}</td>
      <td>{product.title}</td>
      <td>{prettyCategory(product.category)}</td>
      <td>{formatPrice(product.price)}</td>
      <td>{product.stock}</td>
      <td>
        <div className="row">
          <button type="button" className="btn btn--sm" aria-label={"Edit " + product.title} onClick={() => onEdit(product)}>
            Edit
          </button>
          <button
            type="button"
            className="btn btn--sm btn--danger"
            aria-label={"Delete " + product.title}
            onClick={() => onDelete(product)}
          >
            Delete
          </button>
        </div>
      </td>
    </tr>
  );
}

function logChange(text) {
  useActivityStore.getState().logActivity(text, "product");
}

export default function ProductManager() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filterText, setFilterText] = useState("");
  const [sortKey, setSortKey] = useState("id");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editing, setEditing] = useState(null); 
  const [deleting, setDeleting] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const { showToast } = useToast();

  function loadProducts() {
    setLoading(true);
    setError("");
    fetchJson(API_URL + "/products?limit=10&select=title,price,category,stock")
      .then((data) => setProducts(data.products))
      .catch((err) => setError(getFriendlyError(err)))
      .finally(() => setLoading(false));
  }

  useEffect(loadProducts, []);

  async function runRequest(url, options, onDone, successText) {
    setIsSaving(true);
    try {
      const answer = await fetchJson(url, options);
      onDone(answer);
      showToast(successText, "success");
    } catch (err) {
      showToast(getFriendlyError(err), "error");
    } finally {
      setIsSaving(false);
    }
  }

  function saveProduct(values) {
    const body = JSON.stringify(values);

    if (editing === null) {
      runRequest(
        API_URL + "/products/add",
        { method: "POST", headers: jsonHeaders, body },
        () => {
          setProducts((old) => [{ ...values, id: Math.max(0, ...old.map((p) => Number(p.id))) + 1, isNew: true }, ...old]);
          setIsFormOpen(false);
          logChange('Added product "' + values.title + '"');
        },
        "Product added"
      );
      return;
    }

    function updateList() {
      setProducts((old) => old.map((p) => (p.id === editing.id ? { ...p, ...values } : p)));
      setIsFormOpen(false);
      logChange('Updated product "' + values.title + '"');
    }

    if (editing.isNew) {
      updateList();
      showToast("Product updated", "success");
    } else {
      runRequest(API_URL + "/products/" + editing.id, { method: "PUT", headers: jsonHeaders, body }, updateList, "Product updated");
    }
  }

  function deleteProduct() {
    function removeFromList() {
      setProducts((old) => old.filter((p) => p.id !== deleting.id));
      logChange('Deleted product "' + deleting.title + '"');
      setDeleting(null);
    }

    if (deleting.isNew) {
      removeFromList();
      showToast("Product deleted", "success");
    } else {
      runRequest(API_URL + "/products/" + deleting.id, { method: "DELETE" }, removeFromList, "Product deleted");
    }
  }

  function startEdit(product) {
    setEditing(product);
    setIsFormOpen(true);
  }

  const visibleProducts = sortProducts(filterProducts(products, filterText), sortKey);
  const stats = getProductStats(products);

  return (
    <div>
      <div className="toolbar">
        <div className="field toolbar__grow">
          <label htmlFor="manager-filter">Filter the table</label>
          <input
            id="manager-filter"
            type="search"
            className="input"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="manager-sort">Sort by</label>
          <select id="manager-sort" className="input" value={sortKey} onChange={(e) => setSortKey(e.target.value)}>
            {productSortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        <button
          type="button"
          className="btn btn--primary"
          onClick={() => {
            setEditing(null);
            setIsFormOpen(true);
          }}
        >
          + Add product
        </button>
      </div>

      {!loading && !error && products.length > 0 && (
        <p className="hint" data-testid="product-stats">
          {stats.count} products &middot; {stats.totalStock} units in stock &middot; inventory value {formatPrice(stats.inventoryValue)}
        </p>
      )}

      {loading && <SkeletonRows count={6} label="Loading products..." />}
      {error && <ErrorMessage message={error} onRetry={loadProducts} />}
      {!loading && !error && visibleProducts.length === 0 && (
        <EmptyMessage text="No products to show." hint={filterText ? "Try a different filter." : undefined} />
      )}

      {!loading && visibleProducts.length > 0 && (
        <div className="table-wrap">
          <table className="table">
            <caption className="sr-only">Products</caption>
            <thead>
              <tr>
                <th scope="col">ID</th>
                <th scope="col">Title</th>
                <th scope="col">Category</th>
                <th scope="col">Price</th>
                <th scope="col">Stock</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleProducts.map((product) => (
                <ProductRow key={product.id} product={product} onEdit={startEdit} onDelete={setDeleting} />
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal title={editing ? "Edit product" : "Add product"} isOpen={isFormOpen} onClose={() => setIsFormOpen(false)}>
        <ProductForm product={editing} isSaving={isSaving} onSave={saveProduct} onCancel={() => setIsFormOpen(false)} />
      </Modal>

      <Modal title="Delete product?" isOpen={deleting !== null} onClose={() => setDeleting(null)}>
        {deleting && (
          <div>
            <p>
              Delete <strong>{deleting.title}</strong>?
            </p>
            <div className="row">
              <button type="button" className="btn btn--danger" disabled={isSaving} onClick={deleteProduct}>
                Yes, delete
              </button>
              <button type="button" className="btn" onClick={() => setDeleting(null)}>
                Cancel
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
