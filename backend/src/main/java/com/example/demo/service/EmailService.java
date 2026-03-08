package com.example.demo.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender emailSender;

    @Value("${app.frontend.url}")
    private String frontendUrl;

    public void sendPasswordResetEmail(String toEmail, String token) {
        String resetUrl = frontendUrl + "/reset-password?token=" + token;

        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom("hello@copilot-analytics.com");
        message.setTo(toEmail);
        message.setSubject("Set/Reset Your Copilot Analytics Password");
        message.setText("Hello,\n\n" +
                "To set or reset your password, please click the link below:\n\n" +
                resetUrl + "\n\n" +
                "Thanks,\nCopilot Analytics Team");

        emailSender.send(message);
    }

    public void sendReminderEmail(String toEmail, java.util.Set<java.time.LocalDate> filledDates) {
        try {
            jakarta.mail.internet.MimeMessage mimeMessage = emailSender.createMimeMessage();
            org.springframework.mail.javamail.MimeMessageHelper helper = new org.springframework.mail.javamail.MimeMessageHelper(
                    mimeMessage, "utf-8");

            helper.setFrom("hello@copilot-analytics.com");
            helper.setTo(toEmail);
            helper.setSubject("Reminder: Please submit your Copilot Usage Report");

            // Generate HTML Calendar for the last 7 days
            StringBuilder calendarHtml = new StringBuilder();
            java.time.LocalDate today = java.time.LocalDate.now();

            calendarHtml.append("<div style='display: flex; gap: 8px; margin-top: 20px; align-items: center;'>");
            for (int i = 6; i >= 0; i--) {
                java.time.LocalDate checkDate = today.minusDays(i);
                boolean isToday = i == 0;
                boolean isFilled = filledDates.contains(checkDate);

                String bgColor = isFilled ? "#22c55e" : (isToday ? "#ef4444" : "#e5e7eb");
                String textColor = isFilled || isToday ? "#ffffff" : "#4b5563";
                String text = checkDate.format(java.time.format.DateTimeFormatter.ofPattern("M/d"));

                calendarHtml.append(String.format(
                        "<div style='background-color: %s; color: %s; padding: 10px; border-radius: 8px; font-family: sans-serif; font-size: 12px; font-weight: bold; text-align: center; width: 40px;'>"
                                +
                                "%s</div>",
                        bgColor, textColor, text));
            }
            calendarHtml.append("</div>");

            // Build full HTML Body
            String htmlMsg = "<div style='font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e5e7eb; border-radius: 12px;'>"
                    +
                    "<h2 style='color: #1f2937;'>Reminder: Copilot Usage Report</h2>" +
                    "<p style='color: #4b5563; font-size: 16px; line-height: 1.5;'>Hello,</p>" +
                    "<p style='color: #4b5563; font-size: 16px; line-height: 1.5;'>You haven't submitted your Copilot usage report for today. Please take a moment to fill it out!</p>"
                    +
                    "<div>" +
                    "<p style='color: #374151; font-weight: bold; margin-bottom: 5px;'>Your Last 7 Days (Green = Filled, Red = Missed Today):</p>"
                    +
                    calendarHtml.toString() +
                    "</div>" +
                    "<br>" +
                    "<a href='" + frontendUrl
                    + "' style='display: inline-block; background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; margin-top: 10px;'>Submit Report Now</a>"
                    +
                    "<p style='color: #9ca3af; font-size: 14px; margin-top: 30px;'>Thanks,<br>Copilot Analytics Team</p>"
                    +
                    "</div>";

            helper.setText(htmlMsg, true); // true indicates HTML
            emailSender.send(mimeMessage);

        } catch (Exception e) {
            System.err.println("❌ Failed to send HTML reminder email to " + toEmail + ": " + e.getMessage());
        }
    }
}
