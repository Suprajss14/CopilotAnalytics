package com.example.demo.repository;

import com.example.demo.entity.UsageReport;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.Optional;
import java.util.List;

public interface UsageReportRepository extends JpaRepository<UsageReport, Long> {
    Optional<UsageReport> findByUserIdAndReportDate(Long userId, LocalDate reportDate);

    List<UsageReport> findByUserIdAndReportDateBetween(Long userId, LocalDate startDate, LocalDate endDate);

    List<UsageReport> findByReportDate(LocalDate reportDate);
}
