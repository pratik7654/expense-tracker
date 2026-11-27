package com.expensetracker.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

public record ExpenseRequest(
        @NotNull @Positive(message = "Amount must be positive") BigDecimal amount,
        @NotBlank String category,
        @NotNull LocalDate date,
        String note) {}
