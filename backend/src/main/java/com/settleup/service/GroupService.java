package com.settleup.service;

import com.settleup.dto.Dtos.*;
import com.settleup.entity.Expense;
import com.settleup.entity.ExpenseGroup;
import com.settleup.entity.User;
import com.settleup.exception.GlobalExceptionHandler.ApiException;
import com.settleup.repository.ExpenseRepository;
import com.settleup.repository.GroupRepository;
import com.settleup.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;

@Service @RequiredArgsConstructor
public class GroupService {
    private static final BigDecimal CENT = new BigDecimal("0.01");

    private final GroupRepository groups;
    private final UserRepository users;
    private final ExpenseRepository expenses;

    public static BigDecimal money(BigDecimal v) { return v.setScale(2, RoundingMode.HALF_UP); }

    /** Splits total equally across ids. Leftover cents go to the lowest ids, so shares sum exactly to total. */
    public static Map<Long, BigDecimal> equalShares(BigDecimal total, Collection<Long> ids) {
        List<Long> sorted = ids.stream().sorted().toList();
        Map<Long, BigDecimal> out = new HashMap<>();
        int n = sorted.size();
        if (n == 0) return out;
        BigDecimal each = total.divide(BigDecimal.valueOf(n), 2, RoundingMode.DOWN);
        int extraCents = total.subtract(each.multiply(BigDecimal.valueOf(n))).movePointRight(2).intValue();
        for (int i = 0; i < n; i++) out.put(sorted.get(i), i < extraCents ? each.add(CENT) : each);
        return out;
    }

    public User currentUser(String email) {
        return users.findByEmail(email).orElseThrow(() -> new ApiException(401, "Not signed in"));
    }

    /** Loads a group and verifies the caller is a member. */
    public ExpenseGroup access(String email, Long groupId) {
        User me = currentUser(email);
        ExpenseGroup g = groups.findById(groupId).orElseThrow(() -> new ApiException(404, "Group not found"));
        if (g.getMembers().stream().noneMatch(m -> m.getId().equals(me.getId())))
            throw new ApiException(403, "You are not a member of this group");
        return g;
    }

    public User findMember(ExpenseGroup g, Long userId, String message) {
        return g.getMembers().stream().filter(m -> m.getId().equals(userId)).findFirst()
                .orElseThrow(() -> new ApiException(400, message));
    }

    @Transactional
    public GroupDto create(String email, GroupReq r) {
        User me = currentUser(email);
        ExpenseGroup g = new ExpenseGroup();
        g.setName(r.name().trim());
        g.setCreatedBy(me);
        g.getMembers().add(me);
        return GroupDto.of(groups.save(g));
    }

    @Transactional(readOnly = true)
    public List<GroupDto> list(String email) {
        return groups.findByMembersId(currentUser(email).getId()).stream().map(GroupDto::of).toList();
    }

    @Transactional
    public GroupDto addMember(String email, Long groupId, MemberReq r) {
        ExpenseGroup g = access(email, groupId);
        User m = users.findByEmail(r.email().trim().toLowerCase())
                .orElseThrow(() -> new ApiException(404, "No account exists for that email yet"));
        if (g.getMembers().stream().anyMatch(x -> x.getId().equals(m.getId())))
            throw new ApiException(409, "Already a member");
        g.getMembers().add(m);
        return GroupDto.of(groups.save(g));
    }

    /** The caller records money they put in. Shares are computed later across all current members. */
    @Transactional
    public ExpenseDto addContribution(String email, Long groupId, ContributionReq r) {
        ExpenseGroup g = access(email, groupId);
        User me = currentUser(email);
        Expense e = new Expense();
        e.setExpenseGroup(g);
        e.setPaidBy(me);
        String note = r.note() == null ? "" : r.note().trim();
        e.setDescription(note.isEmpty() ? "Bill paid" : note);
        e.setAmount(money(r.amount()));
        return ExpenseDto.of(expenses.save(e));
    }
}
