package com.stockflow.service;

import com.stockflow.exception.ResourceNotFoundException;
import com.stockflow.entity.Stock;
import com.stockflow.entity.StockTransaction;
import com.stockflow.repository.StockRepository;
import com.stockflow.repository.StockTransactionRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class StockTransactionService {

    private final StockRepository stockRepository;
    private final StockTransactionRepository transactionRepository;

    public StockTransactionService(
            StockRepository stockRepository,
            StockTransactionRepository transactionRepository) {

        this.stockRepository = stockRepository;
        this.transactionRepository = transactionRepository;
    }

    // STOCK IN
    public StockTransaction stockIn(
            String stockId,
            Integer quantity,
            String note) {

        validateStockId(stockId);
        validateQuantity(quantity);

        Stock stock = getStock(stockId);

        int previousQuantity = stock.getQuantity() == null
                ? 0 : stock.getQuantity();

        // Prevent integer overflow
        int newQuantity = Math.addExact(previousQuantity, quantity);

        // Update stock
        stock.setQuantity(newQuantity);
        stockRepository.save(stock);

        // Create transaction history
        StockTransaction transaction = createTransaction(
                stock,
                "IN",
                quantity,
                previousQuantity,
                newQuantity,
                note
        );

        return transactionRepository.save(transaction);
    }

    // STOCK OUT
    public StockTransaction stockOut(
            String stockId,
            Integer quantity,
            String note) {

        validateStockId(stockId);
        validateQuantity(quantity);

        Stock stock = getStock(stockId);

        int previousQuantity = stock.getQuantity() == null
                ? 0 : stock.getQuantity();

        // Check available stock
        if (quantity > previousQuantity) {
            throw new IllegalArgumentException(
                    "Insufficient stock! Available quantity: "
                            + previousQuantity
            );
        }

        int newQuantity = previousQuantity - quantity;

        // Update stock
        stock.setQuantity(newQuantity);
        stockRepository.save(stock);

        // Create transaction history
        StockTransaction transaction = createTransaction(
                stock,
                "OUT",
                quantity,
                previousQuantity,
                newQuantity,
                note
        );

        return transactionRepository.save(transaction);
    }

    // CREATE TRANSACTION
    private StockTransaction createTransaction(
            Stock stock,
            String type,
            Integer quantity,
            int previousQuantity,
            int newQuantity,
            String note) {

        return new StockTransaction(
                stock.getId(),
                stock.getProductName(),
                stock.getSku(),
                type,
                quantity,
                previousQuantity,
                newQuantity,
                note
        );
    }

    // GET ALL TRANSACTIONS
    public List<StockTransaction> getAllTransactions() {

        return transactionRepository
                .findAllByOrderByTransactionDateDesc();
    }

    // GET TRANSACTIONS BY PRODUCT
    public List<StockTransaction> getTransactionsByStockId(
            String stockId) {

        validateStockId(stockId);

        return transactionRepository
                .findByStockIdOrderByTransactionDateDesc(stockId);
    }

    // GET TRANSACTIONS BY TYPE
    public List<StockTransaction> getTransactionsByType(
            String type) {

        if (type == null ||
                (!"IN".equalsIgnoreCase(type)
                        && !"OUT".equalsIgnoreCase(type))) {

            throw new IllegalArgumentException(
                    "Transaction type must be IN or OUT"
            );
        }

        return transactionRepository
                .findByTransactionTypeOrderByTransactionDateDesc(
                        type.toUpperCase()
                );
    }

    // GET STOCK
    private Stock getStock(String stockId) {
        return stockRepository.findById(stockId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Stock not found")
                );
    }

    // VALIDATE STOCK ID
    private void validateStockId(String stockId) {

        if (stockId == null || stockId.isBlank()) {
            throw new IllegalArgumentException(
                    "Stock ID cannot be empty"
            );
        }
    }

    // VALIDATE QUANTITY
    private void validateQuantity(Integer quantity) {

        if (quantity == null || quantity <= 0) {
            throw new IllegalArgumentException(
                    "Quantity must be greater than zero"
            );
        }
    }
}