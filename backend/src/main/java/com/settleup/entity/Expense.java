package com.settleup.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/** A bill or amount paid by one member. The equal split is computed at read time, so new members are included automatically. */
@Entity @Table(name = "expenses") @Getter @Setter @NoArgsConstructor
public class Expense {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne(optional = false) private ExpenseGroup expenseGroup;
    @ManyToOne(optional = false) private User paidBy;
    @Column(nullable = false) private String description;
    @Column(nullable = false, precision = 12, scale = 2) private BigDecimal amount;
    private LocalDateTime createdAt = LocalDateTime.now();
}
