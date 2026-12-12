package com.stockflow.service;

import com.stockflow.dto.DashboardResponse;
import com.stockflow.entity.Stock;
import com.stockflow.repository.StockRepository;

import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Service
public class DashboardService {

    private final StockRepository stockRepository;

    public DashboardService(StockRepository stockRepository) {
        this.stockRepository = stockRepository;
    }

    public DashboardResponse getDashboardStats() {

        // Get all products from MongoDB
        List<Stock> stocks = stockRepository.findAll();

        long totalProducts = stocks.size();
        long totalQuantity = 0;
        long lowStockCount = 0;

        BigDecimal totalInventoryValue = BigDecimal.ZERO;

        for (Stock stock : stocks) {

            // Calculate total quantity
            totalQuantity += stock.getQuantity();

            // Check low stock
            if (stock.getQuantity() <= stock.getMinimumQuantity()) {
                lowStockCount++;
            }

            // Calculate inventory value
            BigDecimal productValue = stock.getUnitPrice()
                    .multiply(BigDecimal.valueOf(stock.getQuantity()));

            totalInventoryValue = totalInventoryValue.add(productValue);
        }

        return new DashboardResponse(
                totalProducts,
                totalQuantity,
                lowStockCount,
                totalInventoryValue
        );
    }
}