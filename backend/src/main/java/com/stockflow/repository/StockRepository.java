package com.stockflow.repository;

import com.stockflow.entity.Stock;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StockRepository extends MongoRepository<Stock, String> {

    // Find stock using SKU
    Optional<Stock> findBySku(String sku);
    // Find stock by product name
    List<Stock> findByProductNameContainingIgnoreCase(String productName);
    // Find stock by warehouse
    List<Stock> findByWarehouseName(String warehouseName);
    // Find products where quantity <= minimumQuantity
    @Query("{ '$expr': { '$lte': ['$quantity', '$minimumQuantity'] } }")
    List<Stock> findLowStockItems();

}