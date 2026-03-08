package com.example.demo.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.util.List;
import java.util.ArrayList;

@Entity
@Table(name = "usage_reports", uniqueConstraints = {
        @UniqueConstraint(columnNames = { "user_id", "report_date" })
})
public class UsageReport {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "report_date", nullable = false)
    private LocalDate reportDate;

    @Column(nullable = false)
    private String status; // LEAVE, ACTIVE, IGNORE

    @Column(name = "q1_leave")
    private Boolean q1Leave;

    @Column(name = "q2_license")
    private Boolean q2License;

    @Column(name = "q3_copilot")
    private Boolean q3Copilot;

    @Column(name = "not_using_reason")
    private String notUsingReason;

    @OneToMany(mappedBy = "usageReport", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<CopilotUseCaseDetail> useCaseDetails = new ArrayList<>();

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public LocalDate getReportDate() {
        return reportDate;
    }

    public void setReportDate(LocalDate reportDate) {
        this.reportDate = reportDate;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Boolean getQ1Leave() {
        return q1Leave;
    }

    public void setQ1Leave(Boolean q1Leave) {
        this.q1Leave = q1Leave;
    }

    public Boolean getQ2License() {
        return q2License;
    }

    public void setQ2License(Boolean q2License) {
        this.q2License = q2License;
    }

    public Boolean getQ3Copilot() {
        return q3Copilot;
    }

    public void setQ3Copilot(Boolean q3Copilot) {
        this.q3Copilot = q3Copilot;
    }

    public String getNotUsingReason() {
        return notUsingReason;
    }

    public void setNotUsingReason(String notUsingReason) {
        this.notUsingReason = notUsingReason;
    }

    public List<CopilotUseCaseDetail> getUseCaseDetails() {
        return useCaseDetails;
    }

    public void setUseCaseDetails(List<CopilotUseCaseDetail> useCaseDetails) {
        this.useCaseDetails = useCaseDetails;
    }
}
