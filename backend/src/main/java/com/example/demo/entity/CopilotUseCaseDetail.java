package com.example.demo.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "usage_report_details")
public class CopilotUseCaseDetail {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "report_id", nullable = false)
    private UsageReport usageReport;

    @Column(name = "use_case_name", nullable = false)
    private String useCaseName;

    @Column(name = "q1_answer")
    private Integer q1Answer;

    @Column(name = "q2_answer")
    private Integer q2Answer;

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public UsageReport getUsageReport() {
        return usageReport;
    }

    public void setUsageReport(UsageReport usageReport) {
        this.usageReport = usageReport;
    }

    public String getUseCaseName() {
        return useCaseName;
    }

    public void setUseCaseName(String useCaseName) {
        this.useCaseName = useCaseName;
    }

    public Integer getQ1Answer() {
        return q1Answer;
    }

    public void setQ1Answer(Integer q1Answer) {
        this.q1Answer = q1Answer;
    }

    public Integer getQ2Answer() {
        return q2Answer;
    }

    public void setQ2Answer(Integer q2Answer) {
        this.q2Answer = q2Answer;
    }
}
