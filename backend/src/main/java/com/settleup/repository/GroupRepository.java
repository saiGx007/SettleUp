package com.settleup.repository;

import com.settleup.entity.ExpenseGroup;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface GroupRepository extends JpaRepository<ExpenseGroup, Long> {
    List<ExpenseGroup> findByMembersId(Long userId);
}
