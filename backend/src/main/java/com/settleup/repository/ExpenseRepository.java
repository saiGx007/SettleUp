package com.settleup.repository;

import com.settleup.entity.Expense;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ExpenseRepository extends JpaRepository<Expense, Long> {
    List<Expense> findByExpenseGroupIdOrderByCreatedAtDesc(Long groupId);
}
