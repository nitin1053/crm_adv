package com.project.crm.dto;

import com.project.crm.model.LeadStage;

import java.math.BigDecimal;
import java.util.Map;

public class LeadPipelineStatsResponse {

    private long totalLeads;
    private long overdueFollowUps;
    private BigDecimal conversionRate = BigDecimal.ZERO;
    private BigDecimal openPipelineValue = BigDecimal.ZERO;
    private Map<LeadStage, Long> stageCounts;
    private Map<LeadStage, BigDecimal> stageValues;

    public long getTotalLeads() { return totalLeads; }
    public void setTotalLeads(long totalLeads) { this.totalLeads = totalLeads; }

    public long getOverdueFollowUps() { return overdueFollowUps; }
    public void setOverdueFollowUps(long overdueFollowUps) { this.overdueFollowUps = overdueFollowUps; }

    public BigDecimal getConversionRate() { return conversionRate; }
    public void setConversionRate(BigDecimal conversionRate) { this.conversionRate = conversionRate; }

    public BigDecimal getOpenPipelineValue() { return openPipelineValue; }
    public void setOpenPipelineValue(BigDecimal openPipelineValue) { this.openPipelineValue = openPipelineValue; }

    public Map<LeadStage, Long> getStageCounts() { return stageCounts; }
    public void setStageCounts(Map<LeadStage, Long> stageCounts) { this.stageCounts = stageCounts; }

    public Map<LeadStage, BigDecimal> getStageValues() { return stageValues; }
    public void setStageValues(Map<LeadStage, BigDecimal> stageValues) { this.stageValues = stageValues; }
}
