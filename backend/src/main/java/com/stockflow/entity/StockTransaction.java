package com.stockflow.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Document(collection = "stock_transactions")
public class StockTransaction {

    @Id
    private String id;

    private String stockId;
    private String productName;
    private String sku;

    // IN or OUT
    private String transactionType;

    private Integer quantity;
    private Integer previousQuantity;
    private Integer newQuantity;

    private String note;

    private LocalDateTime transactionDate;

    public StockTransaction() {
        this.transactionDate = LocalDateTime.now();
    }

    public StockTransaction(
            String stockId,
            String productName,
            String sku,
            String transactionType,
            Integer quantity,
            Integer previousQuantity,
            Integer newQuantity,
            String note
    ) {
        this.stockId = stockId;
        this.productName = productName;
        this.sku = sku;
        this.transactionType = transactionType;
        this.quantity = quantity;
        this.previousQuantity = previousQuantity;
        this.newQuantity = newQuantity;
        this.note = note;
        this.transactionDate = LocalDateTime.now();
    }

    public String getId() {
        return id;
    }

    public String getStockId() {
        return stockId;
    }

    public String getProductName() {
        return productName;
    }

    public String getSku() {
        return sku;
    }

    public String getTransactionType() {
        return transactionType;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public Integer getPreviousQuantity() {
        return previousQuantity;
    }

    public Integer getNewQuantity() {
        return newQuantity;
    }

    public String getNote() {
        return note;
    }

    public LocalDateTime getTransactionDate() {
        return transactionDate;
    }
}