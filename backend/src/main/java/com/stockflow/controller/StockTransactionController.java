package com.stockflow.controller;

import com.stockflow.entity.StockTransaction;
import com.stockflow.service.StockTransactionService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/transactions")
@CrossOrigin(origins = "*")
public class StockTransactionController {

    private final StockTransactionService transactionService;

    public StockTransactionController(
            StockTransactionService transactionService) {
        this.transactionService = transactionService;
    }

    // STOCK IN
    @PostMapping("/stock-in")
    public StockTransaction stockIn(
            @RequestParam String stockId,
            @RequestParam Integer quantity,
            @RequestParam(required = false) String note) {

        return transactionService.stockIn(stockId, quantity, note);
    }

    // STOCK OUT
    @PostMapping("/stock-out")
    public StockTransaction stockOut(
            @RequestParam String stockId,
            @RequestParam Integer quantity,
            @RequestParam(required = false) String note) {

        return transactionService.stockOut(stockId, quantity, note);
    }

    // GET ALL TRANSACTIONS
    @GetMapping
    public List<StockTransaction> getAllTransactions() {
        return transactionService.getAllTransactions();
    }

    // GET TRANSACTIONS BY PRODUCT
    @GetMapping("/stock/{stockId}")
    public List<StockTransaction> getTransactionsByStockId(
            @PathVariable String stockId) {

        return transactionService.getTransactionsByStockId(stockId);
    }

    // FILTER BY TRANSACTION TYPE
    @GetMapping("/type/{type}")
    public List<StockTransaction> getTransactionsByType(
            @PathVariable String type) {

        return transactionService.getTransactionsByType(type);
    }
}