package com.settleup.dto;

import com.settleup.entity.Expense;
import com.settleup.entity.ExpenseGroup;
import com.settleup.entity.Settlement;
import com.settleup.entity.User;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

public class Dtos {

    public record RegisterReq(@NotBlank String name, @Email @NotBlank String email,
                              @NotBlank @Size(min = 6, message = "Password must be at least 6 characters") String password) {}
    public record LoginReq(@Email @NotBlank String email, @NotBlank String password) {}

    public record UserDto(Long id, String name, String email) {
        public static UserDto of(User u) { return new UserDto(u.getId(), u.getName(), u.getEmail()); }
    }

    public record GroupReq(@NotBlank String name) {}
    public record MemberReq(@Email @NotBlank String email) {}

    public record GroupDto(Long id, String name, List<UserDto> members) {
        public static GroupDto of(ExpenseGroup g) {
            return new GroupDto(g.getId(), g.getName(),
                    g.getMembers().stream().map(UserDto::of).sorted(Comparator.comparing(UserDto::name)).toList());
        }
    }

    /** Money a member put in (a bill they paid or cash for the pool). */
    public record ContributionReq(@NotNull @DecimalMin("0.01") BigDecimal amount, String note) {}

    public record ExpenseDto(Long id, String description, BigDecimal amount, UserDto paidBy, LocalDateTime createdAt) {
        public static ExpenseDto of(Expense e) {
            return new ExpenseDto(e.getId(), e.getDescription(), e.getAmount(), UserDto.of(e.getPaidBy()), e.getCreatedAt());
        }
    }

    /** paid = total put in; share = equal share of the pool; net = paid - share + payments made. */
    public record BalanceDto(UserDto user, BigDecimal paid, BigDecimal share, BigDecimal net) {}
    public record TransferDto(UserDto from, UserDto to, BigDecimal amount) {}

    public record SettleReq(@NotNull Long toUserId, @NotNull @DecimalMin("0.01") BigDecimal amount) {}

    public record SettlementDto(Long id, UserDto from, UserDto to, BigDecimal amount, LocalDateTime settledAt) {
        public static SettlementDto of(Settlement s) {
            return new SettlementDto(s.getId(), UserDto.of(s.getFromUser()), UserDto.of(s.getToUser()),
                    s.getAmount(), s.getSettledAt());
        }
    }

    public record GroupSummaryDto(Long id, String name, int memberCount, BigDecimal myNet) {}
    public record DashboardDto(BigDecimal youAreOwed, BigDecimal youOwe, List<GroupSummaryDto> groups) {}

    public record GroupDetailDto(GroupDto group, BigDecimal total, List<BalanceDto> balances, List<TransferDto> transfers,
                                 List<ExpenseDto> expenses, List<SettlementDto> settlements) {}
}
