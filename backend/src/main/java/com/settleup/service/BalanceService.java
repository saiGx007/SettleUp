package com.settleup.service;

import com.settleup.dto.Dtos.*;
import com.settleup.entity.*;
import com.settleup.exception.GlobalExceptionHandler.ApiException;
import com.settleup.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;
import static com.settleup.service.GroupService.money;

@Service @RequiredArgsConstructor
public class BalanceService {
    private final GroupService groupService;
    private final GroupRepository groups;
    private final ExpenseRepository expenses;
    private final SettlementRepository settlements;

    private record Books(BigDecimal total, Map<Long, BigDecimal> paid, Map<Long, BigDecimal> share, Map<Long, BigDecimal> net) {}

    /** Computes the pool from scratch: total paid, each member's equal share of it, and payments already made. */
    private Books books(ExpenseGroup g) {
        Map<Long, BigDecimal> paid = new HashMap<>();
        BigDecimal total = BigDecimal.ZERO;
        for (Expense e : expenses.findByExpenseGroupIdOrderByCreatedAtDesc(g.getId())) {
            paid.merge(e.getPaidBy().getId(), e.getAmount(), BigDecimal::add);
            total = total.add(e.getAmount());
        }
        total = money(total);
        List<Long> ids = g.getMembers().stream().map(User::getId).toList();
        Map<Long, BigDecimal> share = GroupService.equalShares(total, ids);
        Map<Long, BigDecimal> net = new HashMap<>();
        for (Long id : ids) net.put(id, paid.getOrDefault(id, BigDecimal.ZERO).subtract(share.get(id)));
        for (Settlement s : settlements.findByExpenseGroupIdOrderBySettledAtDesc(g.getId())) {
            net.merge(s.getFromUser().getId(), s.getAmount(), BigDecimal::add);
            net.merge(s.getToUser().getId(), s.getAmount().negate(), BigDecimal::add);
        }
        return new Books(total, paid, share, net);
    }

    /** Net per member: positive = is owed, negative = owes. */
    public Map<Long, BigDecimal> netBalances(ExpenseGroup g) { return books(g).net(); }

    /** "Simplify Debts": greedily match the largest creditor with the largest debtor. */
    public List<TransferDto> simplify(Map<Long, BigDecimal> net, Map<Long, User> byId) {
        PriorityQueue<Map.Entry<Long, BigDecimal>> creditors =
                new PriorityQueue<>((a, b) -> b.getValue().compareTo(a.getValue()));
        PriorityQueue<Map.Entry<Long, BigDecimal>> debtors =
                new PriorityQueue<>(Map.Entry.comparingByValue());
        net.forEach((id, v) -> {
            if (v.signum() > 0) creditors.add(Map.entry(id, v));
            else if (v.signum() < 0) debtors.add(Map.entry(id, v));
        });
        List<TransferDto> out = new ArrayList<>();
        while (!creditors.isEmpty() && !debtors.isEmpty()) {
            var c = creditors.poll();
            var d = debtors.poll();
            BigDecimal amt = c.getValue().min(d.getValue().negate());
            out.add(new TransferDto(UserDto.of(byId.get(d.getKey())), UserDto.of(byId.get(c.getKey())), money(amt)));
            BigDecimal cLeft = c.getValue().subtract(amt);
            BigDecimal dLeft = d.getValue().add(amt);
            if (cLeft.signum() > 0) creditors.add(Map.entry(c.getKey(), cLeft));
            if (dLeft.signum() < 0) debtors.add(Map.entry(d.getKey(), dLeft));
        }
        return out;
    }

    @Transactional(readOnly = true)
    public GroupDetailDto detail(String email, Long groupId) {
        ExpenseGroup g = groupService.access(email, groupId);
        Books b = books(g);
        Map<Long, User> byId = g.getMembers().stream().collect(Collectors.toMap(User::getId, u -> u));
        List<BalanceDto> balances = g.getMembers().stream()
                .sorted(Comparator.comparing(User::getName))
                .map(m -> new BalanceDto(UserDto.of(m),
                        money(b.paid().getOrDefault(m.getId(), BigDecimal.ZERO)),
                        money(b.share().get(m.getId())),
                        money(b.net().get(m.getId()))))
                .toList();
        return new GroupDetailDto(
                GroupDto.of(g),
                b.total(),
                balances,
                simplify(b.net(), byId),
                expenses.findByExpenseGroupIdOrderByCreatedAtDesc(g.getId()).stream().map(ExpenseDto::of).toList(),
                settlements.findByExpenseGroupIdOrderBySettledAtDesc(g.getId()).stream().map(SettlementDto::of).toList());
    }

    @Transactional(readOnly = true)
    public DashboardDto dashboard(String email) {
        User me = groupService.currentUser(email);
        BigDecimal owed = BigDecimal.ZERO, owe = BigDecimal.ZERO;
        List<GroupSummaryDto> list = new ArrayList<>();
        for (ExpenseGroup g : groups.findByMembersId(me.getId())) {
            BigDecimal mine = money(netBalances(g).getOrDefault(me.getId(), BigDecimal.ZERO));
            if (mine.signum() > 0) owed = owed.add(mine);
            else owe = owe.add(mine.negate());
            list.add(new GroupSummaryDto(g.getId(), g.getName(), g.getMembers().size(), mine));
        }
        return new DashboardDto(money(owed), money(owe), list);
    }

    /** Records a payment from the caller to a member, which moves both balances toward zero. */
    @Transactional
    public SettlementDto settle(String email, Long groupId, SettleReq r) {
        ExpenseGroup g = groupService.access(email, groupId);
        User me = groupService.currentUser(email);
        if (me.getId().equals(r.toUserId())) throw new ApiException(400, "You cannot settle with yourself");
        User to = groupService.findMember(g, r.toUserId(), "Recipient must be a group member");
        BigDecimal amt = money(r.amount());

        Map<Long, BigDecimal> net = netBalances(g);
        BigDecimal mine = net.get(me.getId());
        BigDecimal theirs = net.get(to.getId());
        if (mine.signum() >= 0) throw new ApiException(400, "You don't owe anything in this group");
        if (theirs.signum() <= 0) throw new ApiException(400, to.getName() + " is not owed money in this group");
        if (amt.compareTo(mine.negate()) > 0 || amt.compareTo(theirs) > 0)
            throw new ApiException(400, "Amount exceeds what you owe or what they are owed");

        Settlement s = new Settlement();
        s.setExpenseGroup(g);
        s.setFromUser(me);
        s.setToUser(to);
        s.setAmount(amt);
        return SettlementDto.of(settlements.save(s));
    }
}
