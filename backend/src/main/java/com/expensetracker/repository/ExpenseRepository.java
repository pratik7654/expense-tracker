package com.expensetracker.repository;

import com.expensetracker.dto.CategoryTotal;
import com.expensetracker.entity.Expense;
import com.expensetracker.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface ExpenseRepository extends JpaRepository<Expense, Long> {

    List<Expense> findByUserAndDateBetweenOrderByDateDesc(User user, LocalDate start, LocalDate end);

    List<Expense> findByUserAndCategoryIgnoreCaseAndDateBetweenOrderByDateDesc(
            User user, String category, LocalDate start, LocalDate end);

    // Always search by id AND user, so one user can never access another user's data
    Optional<Expense> findByIdAndUser(Long id, User user);

    @Query("SELECT new com.expensetracker.dto.CategoryTotal(e.category, SUM(e.amount)) " +
           "FROM Expense e WHERE e.user = :user AND e.date BETWEEN :start AND :end " +
           "GROUP BY e.category ORDER BY SUM(e.amount) DESC")
    List<CategoryTotal> summarize(@Param("user") User user,
                                  @Param("start") LocalDate start,
                                  @Param("end") LocalDate end);
}
