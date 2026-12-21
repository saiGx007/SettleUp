package com.settleup.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity @Table(name = "settlements") @Getter @Setter @NoArgsConstructor
public class Settlement {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne(optional = false) private ExpenseGroup expenseGroup;
    @ManyToOne(optional = false) private User fromUser;
    @ManyToOne(optional = false) private User toUser;
    @Column(nullable = false, precision = 12, scale = 2) private BigDecimal amount;
    private LocalDateTime settledAt = LocalDateTime.now();
}
