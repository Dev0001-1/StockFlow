package com.stockflow.controller;

import com.stockflow.entity.Stock;
import com.stockflow.service.StockService;

import jakarta.validation.Valid;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/stocks")
@CrossOrigin(origins = "*")
public class StockController {

    private final StockService stockService;

    public StockController(StockService stockService) {
        this.stockService = stockService;
    }

    // Get all stocks
    @GetMapping
    public List<Stock> getAllStocks() {
        return stockService.getAllStocks();
    }

    // Get stock by ID
    @GetMapping("/{id}")
    public Stock getStockById(@PathVariable String id) {
        return stockService.getStockById(id);
    }

    // Add new stock
    @PostMapping
    public Stock addStock(@Valid @RequestBody Stock stock) {
        return stockService.addStock(stock);
    }

    // Update stock
    @PutMapping("/{id}")
    public Stock updateStock(
            @PathVariable String id,
            @Valid @RequestBody Stock stock) {
        return stockService.updateStock(id, stock);
    }

    // Delete stock
    @DeleteMapping("/{id}")
    public String deleteStock(@PathVariable String id) {
        stockService.deleteStock(id);
        return "Stock deleted successfully!";
    }

    // Get low-stock products
    @GetMapping("/low-stock")
    public List<Stock> getLowStockItems() {
        return stockService.getLowStockItems();
    }

    // Get stock by SKU
    @GetMapping("/sku/{sku}")
    public Stock getStockBySku(@PathVariable String sku) {
        return stockService.getStockBySku(sku);
    }
}