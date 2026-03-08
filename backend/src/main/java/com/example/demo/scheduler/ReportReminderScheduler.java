package com.example.demo.scheduler;

import com.example.demo.entity.UsageReport;
import com.example.demo.entity.User;
import com.example.demo.repository.UsageReportRepository;
import com.example.demo.repository.UserRepository;
import com.example.demo.service.EmailService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Component
public class ReportReminderScheduler {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private UsageReportRepository usageReportRepository;

    @Autowired
    private EmailService emailService;

    /**
     * Runs every day at 11:30 AM in the server's local timezone.
     * Cron expression details: <second> <minute> <hour> <day-of-month> <month>
     * <day-of-week>
     */
    @Scheduled(cron = "0 59 11 * * ?")
    public void sendDailyReminders() {
        System.out.println("⏰ [" + LocalDateTime.now() + "] Starting daily usage report reminder schedule...");

        LocalDate today = LocalDate.now();

        // 1. Get all registered users from the database
        List<User> allUsers = userRepository.findAll();

        // 2. Get all usage reports submitted TODAY
        List<UsageReport> todaysReports = usageReportRepository.findByReportDate(today);

        // 3. Extract purely the User IDs of people who HAVE submitted today, for fast
        // lookup
        Set<Long> usersWithReportsToday = todaysReports.stream()
                .map(report -> report.getUser().getId())
                .collect(Collectors.toSet());

        // 4. Find all users who are NOT in the 'usersWithReportsToday' set
        List<User> usersMissingReports = allUsers.stream()
                .filter(user -> !usersWithReportsToday.contains(user.getId()))
                .collect(Collectors.toList());

        // 5. Send reminder emails to those users
        for (User user : usersMissingReports) {
            try {
                // Fetch the user's reports for the last 7 days
                java.time.LocalDate sevenDaysAgo = today.minusDays(6);
                List<UsageReport> recentReports = usageReportRepository.findByUserIdAndReportDateBetween(user.getId(),
                        sevenDaysAgo, today);

                Set<LocalDate> filledDates = recentReports.stream()
                        .map(UsageReport::getReportDate)
                        .collect(Collectors.toSet());

                System.out.println("✉️ Sending HTML reminder email to: " + user.getEmail() + " (Filled "
                        + filledDates.size() + " days this week)");
                emailService.sendReminderEmail(user.getEmail(), filledDates);

                // Add a small delay to prevent Mailtrap Free Tier rate-limiting!
                Thread.sleep(2000);
            } catch (Exception e) {
                System.err.println("❌ Failed to send email to " + user.getEmail() + ": " + e.getMessage());
            }
        }

        System.out.println("✅ Daily reminder process completed.");
    }
}
