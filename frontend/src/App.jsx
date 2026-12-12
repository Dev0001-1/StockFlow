import React, { useCallback, useEffect, useMemo, useState } from "react";
import "./App.css";

const API_URL = "http://localhost:8082/api/stocks";
const TRANSACTION_URL = "http://localhost:8082/api/transactions";
const ITEMS_PER_PAGE = 5;

const emptyForm = {
    productName: "",
    sku: "",
    warehouseName: "",
    quantity: "",
    minimumQuantity: "",
    unitPrice: ""
};

function App() {
    // Main data
    const [stocks, setStocks] = useState([]);
    const [transactions, setTransactions] = useState([]);

    // Loading and messages
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [transactionsLoading, setTransactionsLoading] = useState(false);
    const [transactionsError, setTransactionsError] = useState("");

    // Navigation
    const [activeView, setActiveView] = useState("dashboard");

    // Inventory filters
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedWarehouse, setSelectedWarehouse] = useState("All");
    const [selectedStatus, setSelectedStatus] = useState("All");
    const [currentPage, setCurrentPage] = useState(1);

    // Transaction filters
    const [transactionSearch, setTransactionSearch] = useState("");
    const [transactionFilter, setTransactionFilter] = useState("All");

    // Modals
    const [showAddModal, setShowAddModal] = useState(false);
    const [editingStock, setEditingStock] = useState(null);
    const [deletingStock, setDeletingStock] = useState(null);
    const [transactionStock, setTransactionStock] = useState(null);

    // Forms
    const [formData, setFormData] = useState(emptyForm);
    const [editFormData, setEditFormData] = useState(emptyForm);

    const [transactionType, setTransactionType] = useState("IN");
    const [transactionQuantity, setTransactionQuantity] = useState("");
    const [transactionNote, setTransactionNote] = useState("");

    // Action states
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [transactionSaving, setTransactionSaving] = useState(false);

    // Helpers
    const getStockId = (stock) => stock.id || stock._id;

    const showSuccess = (message) => {
        setSuccess(message);
        window.setTimeout(() => setSuccess(""), 3000);
    };

    // Fetch inventory
    const fetchStocks = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const response = await fetch(API_URL);

            if (!response.ok) {
                throw new Error("Failed to fetch inventory.");
            }

            const data = await response.json();
            setStocks(Array.isArray(data) ? data : []);
        } catch (err) {
            setError(err.message || "Unable to load inventory.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchStocks();
    }, [fetchStocks]);

    // Fetch transaction history
    const fetchTransactions = useCallback(async () => {
        setTransactionsLoading(true);
        setTransactionsError("");

        try {
            const response = await fetch(TRANSACTION_URL);

            if (!response.ok) {
                throw new Error("Failed to fetch transaction history.");
            }

            const data = await response.json();
            setTransactions(Array.isArray(data) ? data : []);
        } catch (err) {
            setTransactionsError(err.message || "Unable to load transactions.");
        } finally {
            setTransactionsLoading(false);
        }
    }, []);

    // Load transactions when opening the page
    useEffect(() => {
        if (activeView === "transactions") {
            fetchTransactions();
        }
    }, [activeView, fetchTransactions]);

    // Warehouses
    const warehouses = useMemo(() => {
        const names = stocks
            .map((stock) => stock.warehouseName)
            .filter(Boolean);

        return ["All", ...Array.from(new Set(names)).sort()];
    }, [stocks]);

    // Warehouse summaries
    const warehouseSummary = useMemo(() => {
        return warehouses
            .filter((name) => name !== "All")
            .map((warehouseName) => {
                const items = stocks.filter(
                    (stock) => stock.warehouseName === warehouseName
                );

                return {
                    warehouseName,
                    totalProducts: items.length,

                    totalQuantity: items.reduce(
                        (sum, stock) => sum + Number(stock.quantity || 0),
                        0
                    ),

                    totalValue: items.reduce(
                        (sum, stock) =>
                            sum +
                            Number(stock.quantity || 0) *
                            Number(stock.unitPrice || 0),
                        0
                    ),

                    lowStockItems: items.filter(
                        (stock) =>
                            Number(stock.quantity || 0) <=
                            Number(stock.minimumQuantity || 0)
                    ).length
                };
            });
    }, [stocks, warehouses]);

    // Inventory filtering
    const filteredStocks = useMemo(() => {
        const search = searchTerm.trim().toLowerCase();

        return stocks.filter((stock) => {
            const matchesSearch =
                (stock.productName || "").toLowerCase().includes(search) ||
                (stock.sku || "").toLowerCase().includes(search);

            const matchesWarehouse =
                selectedWarehouse === "All" ||
                stock.warehouseName === selectedWarehouse;

            const isLowStock =
                Number(stock.quantity || 0) <=
                Number(stock.minimumQuantity || 0);

            const matchesStatus =
                selectedStatus === "All" ||
                (selectedStatus === "Low Stock" && isLowStock) ||
                (selectedStatus === "In Stock" && !isLowStock);

            return matchesSearch && matchesWarehouse && matchesStatus;
        });
    }, [stocks, searchTerm, selectedWarehouse, selectedStatus]);

    // Pagination
    const totalPages = Math.ceil(filteredStocks.length / ITEMS_PER_PAGE);
    const safePage = Math.min(currentPage, Math.max(totalPages, 1));
    const startIndex = (safePage - 1) * ITEMS_PER_PAGE;

    const currentStocks = filteredStocks.slice(
        startIndex,
        startIndex + ITEMS_PER_PAGE
    );

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, selectedWarehouse, selectedStatus]);

    useEffect(() => {
        if (currentPage > Math.max(totalPages, 1)) {
            setCurrentPage(Math.max(totalPages, 1));
        }
    }, [currentPage, totalPages]);

    // Dashboard calculations
    const totalQuantity = stocks.reduce(
        (sum, stock) => sum + Number(stock.quantity || 0),
        0
    );

    const lowStockCount = stocks.filter(
        (stock) =>
            Number(stock.quantity || 0) <=
            Number(stock.minimumQuantity || 0)
    ).length;

    const inventoryValue = stocks.reduce(
        (sum, stock) =>
            sum +
            Number(stock.quantity || 0) *
            Number(stock.unitPrice || 0),
        0
    );

    // Transaction calculations
    const stockInCount = transactions.filter(
        (item) => item.transactionType === "IN"
    ).length;

    const stockOutCount = transactions.filter(
        (item) => item.transactionType === "OUT"
    ).length;

    const filteredTransactions = useMemo(() => {
        const search = transactionSearch.trim().toLowerCase();

        return transactions.filter((transaction) => {
            const matchesSearch =
                (transaction.productName || "").toLowerCase().includes(search) ||
                (transaction.sku || "").toLowerCase().includes(search);

            const matchesType =
                transactionFilter === "All" ||
                transaction.transactionType === transactionFilter;

            return matchesSearch && matchesType;
        });
    }, [transactions, transactionSearch, transactionFilter]);

    // Form handling
    const handleFormChange = (event, isEdit = false) => {
        const { name, value } = event.target;

        if (isEdit) {
            setEditFormData((previous) => ({
                ...previous,
                [name]: value
            }));
        } else {
            setFormData((previous) => ({
                ...previous,
                [name]: value
            }));
        }
    };

    const buildStockPayload = (data, quantity) => ({
        productName: data.productName.trim(),
        sku: data.sku.trim(),
        warehouseName: data.warehouseName.trim(),
        quantity: Number(quantity),
        minimumQuantity: Number(data.minimumQuantity),
        unitPrice: Number(data.unitPrice)
    });

    const isValidStock = (data, rawData) => {
        return (
            Boolean(data.productName && data.sku && data.warehouseName) &&
            rawData.quantity !== "" &&
            rawData.minimumQuantity !== "" &&
            rawData.unitPrice !== "" &&
            Number.isInteger(data.quantity) &&
            Number.isInteger(data.minimumQuantity) &&
            Number.isFinite(data.unitPrice) &&
            data.quantity >= 0 &&
            data.minimumQuantity >= 0 &&
            data.unitPrice >= 0
        );
    };

    // Add product
    const handleAddStock = async (event) => {
        event.preventDefault();

        const payload = buildStockPayload(formData, formData.quantity);

        if (!isValidStock(payload, formData)) {
            window.alert("Please enter valid product details.");
            return;
        }

        setSaving(true);

        try {
            const response = await fetch(API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                const message = await response.text();
                throw new Error(message || "Unable to add product.");
            }

            await fetchStocks();

            setShowAddModal(false);
            setFormData(emptyForm);

            showSuccess("Product added successfully!");
        } catch (err) {
            window.alert(err.message);
        } finally {
            setSaving(false);
        }
    };

    // Open edit modal
    const openEditModal = (stock) => {
        setEditingStock(stock);

        setEditFormData({
            productName: stock.productName || "",
            sku: stock.sku || "",
            warehouseName: stock.warehouseName || "",
            quantity: String(stock.quantity ?? 0),
            minimumQuantity: String(stock.minimumQuantity ?? ""),
            unitPrice: String(stock.unitPrice ?? "")
        });
    };

    // Update product
    const handleUpdateStock = async (event) => {
        event.preventDefault();

        if (!editingStock) return;

        const stockId = getStockId(editingStock);

        // Keep existing quantity unchanged during product editing.
        const payload = buildStockPayload(
            editFormData,
            editingStock.quantity ?? 0
        );

        if (!isValidStock(payload, {
            ...editFormData,
            quantity: String(editingStock.quantity ?? 0)
        })) {
            window.alert("Please enter valid product details.");
            return;
        }

        setSaving(true);

        try {
            const response = await fetch(`${API_URL}/${stockId}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                const message = await response.text();
                throw new Error(message || "Failed to update product.");
            }

            setEditingStock(null);
            await fetchStocks();

            showSuccess("Product updated successfully!");
        } catch (err) {
            window.alert(err.message);
        } finally {
            setSaving(false);
        }
    };

    // Delete product
    const confirmDeleteStock = async () => {
        if (!deletingStock || deleting) return;

        const stockId = getStockId(deletingStock);

        setDeleting(true);

        try {
            const response = await fetch(`${API_URL}/${stockId}`, {
                method: "DELETE"
            });

            if (!response.ok) {
                throw new Error("Failed to delete product.");
            }

            setStocks((previous) =>
                previous.filter((item) => getStockId(item) !== stockId)
            );

            setDeletingStock(null);
            showSuccess("Product deleted successfully!");
        } catch (err) {
            window.alert(err.message);
        } finally {
            setDeleting(false);
        }
    };

    // Stock In / Stock Out
    const handleStockTransaction = async (event) => {
        event.preventDefault();

        if (!transactionStock) return;

        const quantity = Number(transactionQuantity);

        if (!Number.isInteger(quantity) || quantity <= 0) {
            window.alert("Enter a valid quantity greater than zero.");
            return;
        }

        if (
            transactionType === "OUT" &&
            quantity > Number(transactionStock.quantity || 0)
        ) {
            window.alert(
                `Insufficient stock! Only ${transactionStock.quantity} units are available.`
            );
            return;
        }

        const params = new URLSearchParams({
            stockId: getStockId(transactionStock),
            quantity: String(quantity),
            note: transactionNote.trim()
        });

        const endpoint =
            transactionType === "IN" ? "stock-in" : "stock-out";

        setTransactionSaving(true);

        try {
            const response = await fetch(
                `${TRANSACTION_URL}/${endpoint}?${params}`,
                { method: "POST" }
            );

            if (!response.ok) {
                const message = await response.text();
                throw new Error(message || "Transaction failed.");
            }

            await fetchStocks();
            await fetchTransactions();

            setTransactionStock(null);
            setTransactionQuantity("");
            setTransactionNote("");

            showSuccess(
                transactionType === "IN"
                    ? "Stock added successfully!"
                    : "Stock removed successfully!"
            );
        } catch (err) {
            window.alert(err.message);
        } finally {
            setTransactionSaving(false);
        }
    };

    // Modal helpers
    const closeAddModal = () => {
        if (saving) return;

        setShowAddModal(false);
        setFormData(emptyForm);
    };

    // Form UI
    const renderStockForm = (data, isEdit) => (
        <>
            <label>Product Name</label>
            <input
                type="text"
                name="productName"
                placeholder="Enter product name"
                value={data.productName}
                onChange={(event) => handleFormChange(event, isEdit)}
                required
            />

            <label>SKU</label>
            <input
                type="text"
                name="sku"
                placeholder="Example: STK005"
                value={data.sku}
                onChange={(event) => handleFormChange(event, isEdit)}
                required
            />

            <label>Warehouse Name</label>
            <input
                type="text"
                name="warehouseName"
                placeholder="Enter warehouse"
                value={data.warehouseName}
                onChange={(event) => handleFormChange(event, isEdit)}
                required
            />

            {!isEdit && (
                <div>
                    <label>Initial Quantity</label>
                    <input
                        type="number"
                        name="quantity"
                        min="0"
                        step="1"
                        placeholder="Enter initial quantity"
                        value={data.quantity}
                        onChange={(event) => handleFormChange(event, false)}
                        required
                    />
                    <small className="form-hint">
                        For existing products, use Stock In or Stock Out to
                        record quantity changes.
                    </small>
                </div>
            )}

            {isEdit && (
                <div className="current-quantity">
                    <span>Current Quantity</span>
                    <strong>{editingStock?.quantity ?? 0} units</strong>
                    <small>Use Stock In / Stock Out to change quantity.</small>
                </div>
            )}

            <div className="form-grid">
                <div>
                    <label>Minimum Quantity</label>
                    <input
                        type="number"
                        name="minimumQuantity"
                        min="0"
                        step="1"
                        placeholder="0"
                        value={data.minimumQuantity}
                        onChange={(event) => handleFormChange(event, isEdit)}
                        required
                    />
                </div>

                <div>
                    <label>Unit Price (₹)</label>
                    <input
                        type="number"
                        name="unitPrice"
                        min="0"
                        step="0.01"
                        placeholder="Enter price"
                        value={data.unitPrice}
                        onChange={(event) => handleFormChange(event, isEdit)}
                        required
                    />
                </div>
            </div>
        </>
    );

    // Navigation helper
    const navigateTo = (view) => {
        setActiveView(view);

        if (view === "inventory") {
            setSelectedStatus("All");
            setSelectedWarehouse("All");
        }

        if (view === "low-stock") {
            setActiveView("inventory");
            setSelectedStatus("Low Stock");
            setSelectedWarehouse("All");
        }

        if (view === "warehouses") {
            setSelectedStatus("All");
            setSelectedWarehouse("All");
        }
    };

    // Loading screen
    if (loading) {
        return (
            <div className="app-state">
                <div className="loader" />
                <p>Loading your inventory...</p>
            </div>
        );
    }

    // Error screen
    if (error) {
        return (
            <div className="app-state">
                <div className="state-icon">!</div>
                <h2>Unable to load StockFlow</h2>
                <p>{error}</p>
                <button className="primary-btn" onClick={fetchStocks}>
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div className="dashboard">

            {/* SIDEBAR */}
            <aside className="sidebar">

                <div className="brand">
                    <div className="brand-icon">📦</div>
                    <div>
                        <h2>StockFlow</h2>
                        <p>INVENTORY MANAGEMENT</p>
                    </div>
                </div>

                <nav className="sidebar-nav">

                    <a
                        href="#dashboard"
                        className={activeView === "dashboard" ? "active" : ""}
                        onClick={(event) => {
                            event.preventDefault();
                            navigateTo("dashboard");
                        }}
                    >
                        ▦ <span>Dashboard</span>
                    </a>

                    <a
                        href="#inventory"
                        className={
                            activeView === "inventory" &&
                            selectedStatus === "All"
                                ? "active"
                                : ""
                        }
                        onClick={(event) => {
                            event.preventDefault();
                            navigateTo("inventory");
                        }}
                    >
                        📦 <span>Inventory</span>
                    </a>

                    <a
                        href="#low-stock"
                        className={
                            activeView === "inventory" &&
                            selectedStatus === "Low Stock"
                                ? "active"
                                : ""
                        }
                        onClick={(event) => {
                            event.preventDefault();
                            navigateTo("low-stock");
                        }}
                    >
                        ⚠ <span>Low Stock</span>
                    </a>

                    <a
                        href="#warehouses"
                        className={activeView === "warehouses" ? "active" : ""}
                        onClick={(event) => {
                            event.preventDefault();
                            navigateTo("warehouses");
                        }}
                    >
                        ▣ <span>Warehouses</span>
                    </a>

                    <a
                        href="#transactions"
                        className={activeView === "transactions" ? "active" : ""}
                        onClick={(event) => {
                            event.preventDefault();
                            navigateTo("transactions");
                        }}
                    >
                        📋 <span>Transactions</span>
                    </a>

                </nav>

                <div className="sidebar-user">
                    <div className="avatar">A</div>
                    <div>
                        <h4>Admin</h4>
                        <small>Administrator</small>
                    </div>
                </div>

            </aside>

            {/* MAIN */}
            <main className="main">

                {/* SUCCESS MESSAGE */}
                {success && (
                    <div className="success-message">
                        <span>✓</span>
                        {success}
                    </div>
                )}

                {/* DASHBOARD */}
                {activeView === "dashboard" && (
                    <>
                        <header className="topbar">
                            <div className="breadcrumb">
                                Workspace <span>/</span> Dashboard
                            </div>

                            <button
                                className="primary-btn"
                                onClick={() => setShowAddModal(true)}
                            >
                                ＋ Add New Product
                            </button>
                        </header>

                        <section className="welcome">
                            <div>
                                <p className="eyebrow">OVERVIEW</p>
                                <h1>Good day, Admin 👋</h1>
                                <p>
                                    Here's what's happening with your
                                    inventory today.
                                </p>
                            </div>

                            <div className="today-pill">
                                ● Inventory workspace
                            </div>
                        </section>

                        <section className="stats">

                            <article className="stat-card">
                                <div className="stat-top">
                                    <span>Total Products</span>
                                    <span className="stat-icon purple">▦</span>
                                </div>
                                <h2>{stocks.length}</h2>
                                <p className="stat-caption">
                                    Products in inventory
                                </p>
                            </article>

                            <article className="stat-card">
                                <div className="stat-top">
                                    <span>Total Quantity</span>
                                    <span className="stat-icon blue">▤</span>
                                </div>
                                <h2>{totalQuantity.toLocaleString("en-IN")}</h2>
                                <p className="stat-caption">
                                    Units across warehouses
                                </p>
                            </article>

                            <article className="stat-card">
                                <div className="stat-top">
                                    <span>Low Stock Items</span>
                                    <span className="stat-icon orange">⚠</span>
                                </div>
                                <h2>{lowStockCount}</h2>
                                <p className="stat-caption">
                                    Items needing attention
                                </p>
                            </article>

                            <article className="stat-card">
                                <div className="stat-top">
                                    <span>Inventory Value</span>
                                    <span className="stat-icon green">₹</span>
                                </div>
                                <h2>
                                    ₹{inventoryValue.toLocaleString("en-IN", {
                                        maximumFractionDigits: 2
                                    })}
                                </h2>
                                <p className="stat-caption">
                                    Total available stock value
                                </p>
                            </article>

                        </section>

                        <section className="inventory dashboard-panel">
                            <div className="inventory-heading">
                                <div>
                                    <h2>Recent Inventory</h2>
                                    <p>Quick overview of your products.</p>
                                </div>

                                <button
                                    className="secondary-btn"
                                    onClick={() => navigateTo("inventory")}
                                >
                                    View Inventory →
                                </button>
                            </div>

                            <div className="table-wrapper">
                                <table>
                                    <thead>
                                        <tr>
                                            <th>PRODUCT</th>
                                            <th>SKU</th>
                                            <th>WAREHOUSE</th>
                                            <th>QUANTITY</th>
                                            <th>STATUS</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {stocks.slice(0, 5).map((stock) => {
                                            const low =
                                                Number(stock.quantity || 0) <=
                                                Number(stock.minimumQuantity || 0);

                                            return (
                                                <tr key={getStockId(stock)}>
                                                    <td className="product-name">
                                                        {stock.productName}
                                                    </td>
                                                    <td>{stock.sku}</td>
                                                    <td>{stock.warehouseName}</td>
                                                    <td>{stock.quantity}</td>
                                                    <td>
                                                        <span className={`status-badge ${low ? "low" : "good"}`}>
                                                            {low ? "Low Stock" : "In Stock"}
                                                        </span>
                                                    </td>
                                                </tr>
                                            );
                                        })}

                                        {stocks.length === 0 && (
                                            <tr>
                                                <td colSpan="5" className="empty-state">
                                                    No products available.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </section>
                    </>
                )}

                {/* INVENTORY */}
                {activeView === "inventory" && (
                    <>
                        <header className="topbar">
                            <div className="breadcrumb">
                                Workspace <span>/</span> Inventory
                            </div>

                            <button
                                className="primary-btn"
                                onClick={() => setShowAddModal(true)}
                            >
                                ＋ Add New Product
                            </button>
                        </header>

                        <section className="inventory">
                            <div className="inventory-heading">
                                <div>
                                    <p className="eyebrow">STOCK MANAGEMENT</p>
                                    <h2>
                                        {selectedStatus === "Low Stock"
                                            ? "Low Stock Products"
                                            : "Inventory Management"}
                                    </h2>
                                    <p>
                                        Manage and monitor your products.
                                    </p>
                                </div>

                                <span className="record-count">
                                    {filteredStocks.length} records
                                </span>
                            </div>

                            <div className="filter-bar">
                                <div className="search-wrap">
                                    <span>⌕</span>
                                    <input
                                        type="search"
                                        className="search-input"
                                        placeholder="Search product or SKU..."
                                        value={searchTerm}
                                        onChange={(event) =>
                                            setSearchTerm(event.target.value)
                                        }
                                    />
                                </div>

                                <select
                                    className="filter-select"
                                    value={selectedWarehouse}
                                    onChange={(event) =>
                                        setSelectedWarehouse(event.target.value)
                                    }
                                >
                                    {warehouses.map((warehouse) => (
                                        <option key={warehouse} value={warehouse}>
                                            {warehouse === "All"
                                                ? "All Warehouses"
                                                : warehouse}
                                        </option>
                                    ))}
                                </select>

                                <select
                                    className="filter-select"
                                    value={selectedStatus}
                                    onChange={(event) =>
                                        setSelectedStatus(event.target.value)
                                    }
                                >
                                    <option value="All">All Status</option>
                                    <option value="In Stock">In Stock</option>
                                    <option value="Low Stock">Low Stock</option>
                                </select>
                            </div>

                            <div className="table-wrapper">
                                <table>
                                    <thead>
                                        <tr>
                                            <th>PRODUCT</th>
                                            <th>SKU</th>
                                            <th>WAREHOUSE</th>
                                            <th>QUANTITY</th>
                                            <th>PRICE</th>
                                            <th>STATUS</th>
                                            <th className="actions-heading">ACTIONS</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {currentStocks.map((stock) => {
                                            const isLow =
                                                Number(stock.quantity || 0) <=
                                                Number(stock.minimumQuantity || 0);

                                            return (
                                                <tr key={getStockId(stock)}>
                                                    <td className="product-name">
                                                        {stock.productName}
                                                    </td>

                                                    <td>
                                                        <span className="sku">
                                                            {stock.sku}
                                                        </span>
                                                    </td>

                                                    <td>{stock.warehouseName}</td>
                                                    <td className="quantity-cell">
                                                        {stock.quantity}
                                                    </td>

                                                    <td>
                                                        ₹{Number(stock.unitPrice || 0).toLocaleString("en-IN")}
                                                    </td>

                                                    <td>
                                                        <span className={`status-badge ${isLow ? "low" : "good"}`}>
                                                            <span />
                                                            {isLow ? "Low Stock" : "In Stock"}
                                                        </span>
                                                    </td>

                                                    <td className="action-cell">
                                                        <div className="action-buttons">
                                                            <button
                                                                className="edit-btn"
                                                                onClick={() => {
                                                                    setTransactionStock(stock);
                                                                    setTransactionType("IN");
                                                                }}
                                                            >
                                                                + Stock In
                                                            </button>

                                                            <button
                                                                className="delete-btn"
                                                                onClick={() => {
                                                                    setTransactionStock(stock);
                                                                    setTransactionType("OUT");
                                                                }}
                                                            >
                                                                − Stock Out
                                                            </button>

                                                            <button
                                                                className="edit-btn"
                                                                onClick={() => openEditModal(stock)}
                                                            >
                                                                Edit
                                                            </button>

                                                            <button
                                                                className="delete-btn"
                                                                onClick={() => setDeletingStock(stock)}
                                                            >
                                                                Delete
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}

                                        {filteredStocks.length === 0 && (
                                            <tr>
                                                <td colSpan="7" className="empty-state">
                                                    <strong>No products found</strong>
                                                    <small>
                                                        Try changing your search or filters.
                                                    </small>
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            <div className="pagination">
                                <span className="page-info">
                                    Showing {filteredStocks.length === 0 ? 0 : startIndex + 1}
                                    –{Math.min(startIndex + ITEMS_PER_PAGE, filteredStocks.length)}
                                    {" "}of {filteredStocks.length}
                                </span>

                                <div className="pagination-actions">
                                    <button
                                        className="page-btn"
                                        disabled={safePage <= 1}
                                        onClick={() =>
                                            setCurrentPage((page) => Math.max(1, page - 1))
                                        }
                                    >
                                        Previous
                                    </button>

                                    <span className="page-number">
                                        Page {safePage} of {totalPages || 1}
                                    </span>

                                    <button
                                        className="page-btn"
                                        disabled={safePage >= totalPages}
                                        onClick={() =>
                                            setCurrentPage((page) =>
                                                Math.min(totalPages, page + 1)
                                            )
                                        }
                                    >
                                        Next
                                    </button>
                                </div>
                            </div>
                        </section>
                    </>
                )}

                {/* WAREHOUSES */}
                {activeView === "warehouses" && (
                    <>
                        <header className="topbar">
                            <div className="breadcrumb">
                                Workspace <span>/</span> Warehouses
                            </div>

                            <button
                                className="primary-btn"
                                onClick={() => navigateTo("inventory")}
                            >
                                View Inventory
                            </button>
                        </header>

                        <section className="inventory warehouse-page">
                            <div className="inventory-heading">
                                <div>
                                    <p className="eyebrow">LOCATIONS</p>
                                    <h2>Warehouse Management</h2>
                                    <p>
                                        Monitor products and stock across warehouses.
                                    </p>
                                </div>

                                <span className="record-count">
                                    {warehouseSummary.length} warehouses
                                </span>
                            </div>

                            <div className="warehouse-grid">
                                {warehouseSummary.map((warehouse) => (
                                    <article
                                        className="warehouse-card"
                                        key={warehouse.warehouseName}
                                    >
                                        <div className="warehouse-card-top">
                                            <span className="warehouse-icon">🏢</span>
                                            <span className="record-count">
                                                {warehouse.totalProducts} Products
                                            </span>
                                        </div>

                                        <h3>{warehouse.warehouseName}</h3>

                                        <div className="warehouse-details">
                                            <p>
                                                Total Quantity:
                                                <strong>
                                                    {warehouse.totalQuantity.toLocaleString("en-IN")}
                                                </strong>
                                            </p>

                                            <p>
                                                Inventory Value:
                                                <strong>
                                                    ₹{warehouse.totalValue.toLocaleString("en-IN", {
                                                        maximumFractionDigits: 2
                                                    })}
                                                </strong>
                                            </p>

                                            <p>
                                                Low Stock Items:
                                                <strong>
                                                    {warehouse.lowStockItems}
                                                </strong>
                                            </p>
                                        </div>

                                        <button
                                            className="secondary-btn"
                                            onClick={() => {
                                                setSelectedWarehouse(warehouse.warehouseName);
                                                setSelectedStatus("All");
                                                setSearchTerm("");
                                                setActiveView("inventory");
                                            }}
                                        >
                                            View Products →
                                        </button>
                                    </article>
                                ))}

                                {warehouseSummary.length === 0 && (
                                    <div className="warehouse-empty">
                                        <h3>No warehouses found</h3>
                                        <p>
                                            Add products to create your warehouse list.
                                        </p>
                                    </div>
                                )}
                            </div>
                        </section>
                    </>
                )}

                {/* TRANSACTIONS */}
                {activeView === "transactions" && (
                    <>
                        <header className="topbar">
                            <div className="breadcrumb">
                                Workspace <span>/</span> Transactions
                            </div>

                            <button
                                className="primary-btn"
                                onClick={fetchTransactions}
                            >
                                ↻ Refresh
                            </button>
                        </header>

                        <section className="welcome">
                            <div>
                                <p className="eyebrow">INVENTORY ACTIVITY</p>
                                <h1>Transaction History</h1>
                                <p>
                                    Track all stock-in and stock-out activities.
                                </p>
                            </div>
                        </section>

                        <section className="transaction-stats">

                            <article className="transaction-stat-card">
                                <div className="stat-icon purple">📊</div>
                                <div>
                                    <p>Total Transactions</p>
                                    <h2>{transactions.length}</h2>
                                </div>
                            </article>

                            <article className="transaction-stat-card">
                                <div className="stat-icon green">📥</div>
                                <div>
                                    <p>Stock In</p>
                                    <h2>{stockInCount}</h2>
                                </div>
                            </article>

                            <article className="transaction-stat-card">
                                <div className="stat-icon orange">📤</div>
                                <div>
                                    <p>Stock Out</p>
                                    <h2>{stockOutCount}</h2>
                                </div>
                            </article>

                        </section>

                        <section className="inventory transaction-panel">
                            <div className="inventory-heading">
                                <div>
                                    <h2>Stock Movement History</h2>
                                    <p>
                                        Complete record of inventory movements.
                                    </p>
                                </div>

                                <span className="record-count">
                                    {filteredTransactions.length} records
                                </span>
                            </div>

                            <div className="filter-bar transaction-filters">
                                <div className="search-wrap">
                                    <span>⌕</span>
                                    <input
                                        type="search"
                                        className="search-input"
                                        placeholder="Search product or SKU..."
                                        value={transactionSearch}
                                        onChange={(event) =>
                                            setTransactionSearch(event.target.value)
                                        }
                                    />
                                </div>

                                <select
                                    className="filter-select"
                                    value={transactionFilter}
                                    onChange={(event) =>
                                        setTransactionFilter(event.target.value)
                                    }
                                >
                                    <option value="All">All Transactions</option>
                                    <option value="IN">Stock In</option>
                                    <option value="OUT">Stock Out</option>
                                </select>
                            </div>

                            {transactionsLoading ? (
                                <div className="table-message">
                                    <div className="loader" />
                                    <p>Loading transactions...</p>
                                </div>
                            ) : transactionsError ? (
                                <div className="table-message error-text">
                                    <p>{transactionsError}</p>
                                    <button
                                        className="secondary-btn"
                                        onClick={fetchTransactions}
                                    >
                                        Try Again
                                    </button>
                                </div>
                            ) : (
                                <div className="table-wrapper">
                                    <table className="transactions-table">
                                        <thead>
                                            <tr>
                                                <th>DATE & TIME</th>
                                                <th>PRODUCT</th>
                                                <th>SKU</th>
                                                <th>TYPE</th>
                                                <th>QUANTITY</th>
                                                <th>PREVIOUS</th>
                                                <th>NEW STOCK</th>
                                                <th>NOTE</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {filteredTransactions.map((transaction) => (
                                                <tr key={transaction.id}>
                                                    <td>
                                                        {transaction.transactionDate
                                                            ? new Date(
                                                                transaction.transactionDate
                                                            ).toLocaleString("en-IN")
                                                            : "-"}
                                                    </td>

                                                    <td className="product-name">
                                                        {transaction.productName}
                                                    </td>

                                                    <td>{transaction.sku}</td>

                                                    <td>
                                                        <span className={`transaction-badge ${transaction.transactionType === "IN" ? "in" : "out"}`}>
                                                            {transaction.transactionType === "IN"
                                                                ? "Stock In"
                                                                : "Stock Out"}
                                                        </span>
                                                    </td>

                                                    <td className="quantity-cell">
                                                        {transaction.quantity}
                                                    </td>

                                                    <td>
                                                        {transaction.previousQuantity}
                                                    </td>

                                                    <td className="quantity-cell">
                                                        {transaction.newQuantity}
                                                    </td>

                                                    <td>
                                                        {transaction.note || "-"}
                                                    </td>
                                                </tr>
                                            ))}

                                            {filteredTransactions.length === 0 && (
                                                <tr>
                                                    <td colSpan="8" className="empty-state">
                                                        <strong>No transactions found</strong>
                                                        <small>
                                                            Your stock movements will appear here.
                                                        </small>
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </section>
                    </>
                )}

            </main>

            {/* ADD PRODUCT MODAL */}
            {showAddModal && (
                <div
                    className="modal-overlay"
                    onMouseDown={(event) =>
                        event.target === event.currentTarget && closeAddModal()
                    }
                >
                    <section className="modal" role="dialog" aria-modal="true">
                        <div className="modal-heading">
                            <div>
                                <span className="modal-kicker">INVENTORY</span>
                                <h2>Add New Product</h2>
                                <p>Enter the product information below.</p>
                            </div>

                            <button
                                className="modal-close"
                                onClick={closeAddModal}
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleAddStock}>
                            {renderStockForm(formData, false)}

                            <div className="modal-buttons">
                                <button
                                    type="button"
                                    className="cancel-btn"
                                    onClick={closeAddModal}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="save-btn"
                                    disabled={saving}
                                >
                                    {saving ? "Saving..." : "Add Product"}
                                </button>
                            </div>
                        </form>
                    </section>
                </div>
            )}

            {/* EDIT PRODUCT MODAL */}
            {editingStock && (
                <div
                    className="modal-overlay"
                    onMouseDown={(event) =>
                        event.target === event.currentTarget &&
                        !saving &&
                        setEditingStock(null)
                    }
                >
                    <section className="modal" role="dialog" aria-modal="true">
                        <div className="modal-heading">
                            <div>
                                <span className="modal-kicker">INVENTORY</span>
                                <h2>Edit Product</h2>
                                <p>Update product information.</p>
                            </div>

                            <button
                                className="modal-close"
                                onClick={() => !saving && setEditingStock(null)}
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleUpdateStock}>
                            {renderStockForm(editFormData, true)}

                            <div className="modal-buttons">
                                <button
                                    type="button"
                                    className="cancel-btn"
                                    onClick={() => setEditingStock(null)}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="save-btn"
                                    disabled={saving}
                                >
                                    {saving ? "Updating..." : "Update Product"}
                                </button>
                            </div>
                        </form>
                    </section>
                </div>
            )}

            {/* STOCK TRANSACTION MODAL */}
            {transactionStock && (
                <div
                    className="modal-overlay"
                    onMouseDown={(event) =>
                        event.target === event.currentTarget &&
                        !transactionSaving &&
                        setTransactionStock(null)
                    }
                >
                    <section className="modal" role="dialog" aria-modal="true">
                        <div className="modal-heading">
                            <div>
                                <span className="modal-kicker">
                                    INVENTORY MOVEMENT
                                </span>

                                <h2>
                                    {transactionType === "IN"
                                        ? "Stock In"
                                        : "Stock Out"}
                                </h2>

                                <p>{transactionStock.productName}</p>
                                <p>
                                    Available Quantity: {transactionStock.quantity}
                                </p>
                            </div>

                            <button
                                className="modal-close"
                                onClick={() =>
                                    !transactionSaving && setTransactionStock(null)
                                }
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleStockTransaction}>
                            <label>Transaction Quantity</label>
                            <input
                                type="number"
                                min="1"
                                step="1"
                                value={transactionQuantity}
                                onChange={(event) =>
                                    setTransactionQuantity(event.target.value)
                                }
                                placeholder="Enter quantity"
                                required
                            />

                            <label>Note</label>
                            <input
                                type="text"
                                value={transactionNote}
                                onChange={(event) =>
                                    setTransactionNote(event.target.value)
                                }
                                placeholder="Enter transaction note"
                            />

                            <div className="modal-buttons">
                                <button
                                    type="button"
                                    className="cancel-btn"
                                    disabled={transactionSaving}
                                    onClick={() => setTransactionStock(null)}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="save-btn"
                                    disabled={transactionSaving}
                                >
                                    {transactionSaving
                                        ? "Processing..."
                                        : transactionType === "IN"
                                            ? "Confirm Stock In"
                                            : "Confirm Stock Out"}
                                </button>
                            </div>
                        </form>
                    </section>
                </div>
            )}

            {/* DELETE CONFIRMATION */}
            {deletingStock && (
                <div
                    className="modal-overlay"
                    onMouseDown={(event) =>
                        event.target === event.currentTarget &&
                        !deleting &&
                        setDeletingStock(null)
                    }
                >
                    <section
                        className="delete-modal"
                        role="alertdialog"
                        aria-modal="true"
                    >
                        <div className="delete-icon">⚠️</div>

                        <h2>Delete Product?</h2>

                        <p>
                            Are you sure you want to delete{" "}
                            <strong>{deletingStock.productName}</strong>?
                            This action cannot be undone.
                        </p>

                        <div className="modal-buttons delete-modal-actions">
                            <button
                                className="cancel-btn"
                                onClick={() => setDeletingStock(null)}
                                disabled={deleting}
                            >
                                Cancel
                            </button>

                            <button
                                className="confirm-delete-btn"
                                onClick={confirmDeleteStock}
                                disabled={deleting}
                            >
                                {deleting ? "Deleting..." : "Delete Product"}
                            </button>
                        </div>
                    </section>
                </div>
            )}

        </div>
    );
}

export default App;