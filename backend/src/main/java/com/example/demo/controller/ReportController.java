package com.example.demo.controller;

import com.example.demo.entity.CopilotUseCaseDetail;
import com.example.demo.entity.UsageReport;
import com.example.demo.entity.User;
import com.example.demo.repository.UsageReportRepository;
import com.example.demo.repository.UserRepository;
import com.example.demo.security.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@RestController
@RequestMapping("/api/reports")
public class ReportController {

        @Autowired
        UsageReportRepository reportRepository;

        @Autowired
        UserRepository userRepository;

        @PostMapping
        public ResponseEntity<?> submitReport(@RequestBody Map<String, Object> payload) {
                Authentication auth = SecurityContextHolder.getContext().getAuthentication();
                UserDetailsImpl userDetails = (UserDetailsImpl) auth.getPrincipal();
                User user = userRepository.findById(userDetails.getId()).orElseThrow();

                LocalDate reportDate = LocalDate.parse((String) payload.get("reportDate"));
                String status = (String) payload.get("status");

                UsageReport report = reportRepository.findByUserIdAndReportDate(user.getId(), reportDate)
                                .orElse(new UsageReport());

                report.setUser(user);
                report.setReportDate(reportDate);
                report.setStatus(status);

                // Explicit Progress Flow mapping
                report.setQ1Leave((Boolean) payload.get("q1Leave"));
                report.setQ2License((Boolean) payload.get("q2License"));
                report.setQ3Copilot((Boolean) payload.get("q3Copilot"));
                report.setNotUsingReason((String) payload.get("notUsingReason"));

                // Clear existing child entities if updating
                if (report.getUseCaseDetails() != null) {
                        report.getUseCaseDetails().clear();
                } else {
                        report.setUseCaseDetails(new java.util.ArrayList<>());
                }

                // Map the One-to-Many children
                List<Map<String, Object>> inputDetails = (List<Map<String, Object>>) payload.get("useCaseDetails");
                if (inputDetails != null && !inputDetails.isEmpty()) {
                        for (Map<String, Object> uc : inputDetails) {
                                CopilotUseCaseDetail detail = new CopilotUseCaseDetail();
                                detail.setUsageReport(report);
                                detail.setUseCaseName((String) uc.get("useCaseName"));

                                Object q1Obj = uc.get("q1Answer");
                                if (q1Obj != null)
                                        detail.setQ1Answer(Integer.parseInt(q1Obj.toString()));

                                Object q2Obj = uc.get("q2Answer");
                                if (q2Obj != null)
                                        detail.setQ2Answer(Integer.parseInt(q2Obj.toString()));

                                report.getUseCaseDetails().add(detail);
                        }
                }

                reportRepository.save(report);

                return ResponseEntity.ok(Map.of("message", "Report saved successfully"));
        }

        @GetMapping("/missing-dates")
        public ResponseEntity<?> getMissingDates() {
                Authentication auth = SecurityContextHolder.getContext().getAuthentication();
                UserDetailsImpl userDetails = (UserDetailsImpl) auth.getPrincipal();
                User user = userRepository.findById(userDetails.getId()).orElseThrow();

                LocalDate start = user.getCreatedAt() != null ? user.getCreatedAt().toLocalDate()
                                : LocalDate.now().minusDays(14);
                LocalDate end = LocalDate.now();

                List<LocalDate> allDates = Stream.iterate(start, date -> date.plusDays(1))
                                .limit(ChronoUnit.DAYS.between(start, end) + 1)
                                .collect(Collectors.toList());

                List<UsageReport> existingReports = reportRepository.findByUserIdAndReportDateBetween(user.getId(),
                                start, end);
                List<LocalDate> existingDates = existingReports.stream()
                                .map(UsageReport::getReportDate)
                                .collect(Collectors.toList());

                allDates.removeAll(existingDates);

                return ResponseEntity.ok(allDates);
        }
}
