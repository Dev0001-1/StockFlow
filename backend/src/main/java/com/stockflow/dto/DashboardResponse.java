package com.stockflow.dto;

import java.math.BigDecimal;

public class DashboardResponse {

    private long totalProducts;
    private long totalQuantity;
    private long lowStockCount;
    private BigDecimal totalInventoryValue;

    public DashboardResponse(long totalProducts,
                             long totalQuantity,
                             long lowStockCount,
                             BigDecimal totalInventoryValue) {

        this.totalProducts = totalProducts;
        this.totalQuantity = totalQuantity;
        this.lowStockCount = lowStockCount;
        this.totalInventoryValue = totalInventoryValue;
    }

    public long getTotalProducts() {
        return totalProducts;
    }

    public long getTotalQuantity() {
        return totalQuantity;
    }

    public long getLowStockCount() {
        return lowStockCount;
    }

    public BigDecimal getTotalInventoryValue() {
        return totalInventoryValue;
    }
}