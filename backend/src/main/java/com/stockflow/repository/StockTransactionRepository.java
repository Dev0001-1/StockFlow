package com.stockflow.repository;

import com.stockflow.entity.StockTransaction;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface StockTransactionRepository
        extends MongoRepository<StockTransaction, String> {

    // Get all transactions, newest first
    List<StockTransaction> findAllByOrderByTransactionDateDesc();

    // Get transactions for a particular product
    List<StockTransaction> findByStockIdOrderByTransactionDateDesc(String stockId);

    // Get transactions by type (IN or OUT)
    List<StockTransaction> findByTransactionTypeOrderByTransactionDateDesc(
            String transactionType
    );
}