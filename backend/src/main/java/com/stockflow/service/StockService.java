package com.stockflow.service;

import com.stockflow.entity.Stock;
import com.stockflow.repository.StockRepository;

import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class StockService {

    private final StockRepository stockRepository;

    public StockService(StockRepository stockRepository) {
        this.stockRepository = stockRepository;
    }

    // Add new stock
    public Stock addStock(Stock stock) {
        return stockRepository.save(stock);
    }

    // Get all stocks
    public List<Stock> getAllStocks() {
        return stockRepository.findAll();
    }

    // Get stock by ID
    public Stock getStockById(String id) {
        return stockRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Stock not found"));
    }

    // Get stock by SKU
    public Stock getStockBySku(String sku) {
        return stockRepository.findBySku(sku)
                .orElseThrow(() ->
                        new RuntimeException("Stock not found"));
    }

    // Search stock by product name
    public List<Stock> searchByProductName(String name) {
        return stockRepository
                .findByProductNameContainingIgnoreCase(name);
    }

    // Search stock by warehouse
    public List<Stock> getStocksByWarehouse(String warehouse) {
        return stockRepository.findByWarehouseName(warehouse);
    }

    // Find products with low stock
    public List<Stock> getLowStockItems() {
        return stockRepository.findLowStockItems();
    }

    // Update stock
    public Stock updateStock(String id, Stock updatedStock) {

        Stock existingStock = getStockById(id);

        existingStock.setProductName(updatedStock.getProductName());
        existingStock.setSku(updatedStock.getSku());
        existingStock.setWarehouseName(updatedStock.getWarehouseName());
        existingStock.setQuantity(updatedStock.getQuantity());
        existingStock.setMinimumQuantity(updatedStock.getMinimumQuantity());
        existingStock.setUnitPrice(updatedStock.getUnitPrice());

        return stockRepository.save(existingStock);
    }

    // Delete stock
    public void deleteStock(String id) {
        Stock stock = getStockById(id);
        stockRepository.delete(stock);
    }
}