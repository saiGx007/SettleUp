package com.settleup.controller;

import com.settleup.dto.Dtos.*;
import com.settleup.service.BalanceService;
import com.settleup.service.GroupService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController @RequestMapping("/api") @RequiredArgsConstructor
public class GroupController {
    private final GroupService groups;
    private final BalanceService balances;

    @GetMapping("/dashboard")
    public DashboardDto dashboard(Authentication a) { return balances.dashboard(a.getName()); }

    @GetMapping("/groups")
    public List<GroupDto> list(Authentication a) { return groups.list(a.getName()); }

    @PostMapping("/groups")
    public GroupDto create(Authentication a, @Valid @RequestBody GroupReq r) { return groups.create(a.getName(), r); }

    @GetMapping("/groups/{id}")
    public GroupDetailDto detail(Authentication a, @PathVariable Long id) { return balances.detail(a.getName(), id); }

    @PostMapping("/groups/{id}/members")
    public GroupDto addMember(Authentication a, @PathVariable Long id, @Valid @RequestBody MemberReq r) {
        return groups.addMember(a.getName(), id, r);
    }

    @PostMapping("/groups/{id}/contributions")
    public ExpenseDto contribute(Authentication a, @PathVariable Long id, @Valid @RequestBody ContributionReq r) {
        return groups.addContribution(a.getName(), id, r);
    }

    @PostMapping("/groups/{id}/settlements")
    public SettlementDto settle(Authentication a, @PathVariable Long id, @Valid @RequestBody SettleReq r) {
        return balances.settle(a.getName(), id, r);
    }
}
