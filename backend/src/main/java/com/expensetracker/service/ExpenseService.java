package com.expensetracker.service;

import com.expensetracker.dto.*;
import com.expensetracker.entity.Expense;
import com.expensetracker.entity.User;
import com.expensetracker.exception.ApiException;
import com.expensetracker.repository.ExpenseRepository;
import com.expensetracker.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeParseException;
import java.util.List;

@Service
public class ExpenseService {

    private static final LocalDate MIN = LocalDate.of(1900, 1, 1);
    private static final LocalDate MAX = LocalDate.of(2999, 12, 31);

    private final ExpenseRepository expenseRepository;
    private final UserRepository userRepository;

    public ExpenseService(ExpenseRepository expenseRepository, UserRepository userRepository) {
        this.expenseRepository = expenseRepository;
        this.userRepository = userRepository;
    }

    /** The logged-in user comes from the JWT (security context), never from the client request. */
    private User currentUser() {
        String email = (String) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "User not found"));
    }

    private LocalDate[] range(String month) {
        if (month == null || month.isBlank()) return new LocalDate[]{MIN, MAX};
        try {
            YearMonth ym = YearMonth.parse(month); // format: yyyy-MM
            return new LocalDate[]{ym.atDay(1), ym.atEndOfMonth()};
        } catch (DateTimeParseException e) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Month must be in yyyy-MM format");
        }
    }

    public List<ExpenseResponse> list(String category, String month) {
        User user = currentUser();
        LocalDate[] r = range(month);
        List<Expense> expenses = (category == null || category.isBlank())
                ? expenseRepository.findByUserAndDateBetweenOrderByDateDesc(user, r[0], r[1])
                : expenseRepository.findByUserAndCategoryIgnoreCaseAndDateBetweenOrderByDateDesc(
                        user, category, r[0], r[1]);
        return expenses.stream().map(ExpenseResponse::from).toList();
    }

    public ExpenseResponse create(ExpenseRequest req) {
        Expense e = new Expense();
        e.setUser(currentUser());
        apply(e, req);
        return ExpenseResponse.from(expenseRepository.save(e));
    }

    public ExpenseResponse update(Long id, ExpenseRequest req) {
        Expense e = findOwned(id);
        apply(e, req);
        return ExpenseResponse.from(expenseRepository.save(e));
    }

    public void delete(Long id) {
        expenseRepository.delete(findOwned(id));
    }

    public List<CategoryTotal> summary(String month) {
        LocalDate[] r = range(month);
        return expenseRepository.summarize(currentUser(), r[0], r[1]);
    }

    private Expense findOwned(Long id) {
        return expenseRepository.findByIdAndUser(id, currentUser())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Expense not found"));
    }

    private void apply(Expense e, ExpenseRequest req) {
        e.setAmount(req.amount());
        e.setCategory(req.category().trim());
        e.setDate(req.date());
        e.setNote(req.note());
    }
}
