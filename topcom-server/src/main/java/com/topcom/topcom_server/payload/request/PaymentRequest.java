package com.topcom.topcom_server.payload.request;

import jakarta.validation.constraints.NotBlank;

public class PaymentRequest {
    @NotBlank
    private String impUid;

    @NotBlank
    private String merchantUid;

    private Long paidAmount; // To verify amount matches

    public String getImpUid() {
        return impUid;
    }

    public void setImpUid(String impUid) {
        this.impUid = impUid;
    }

    public String getMerchantUid() {
        return merchantUid;
    }

    public void setMerchantUid(String merchantUid) {
        this.merchantUid = merchantUid;
    }

    public Long getPaidAmount() {
        return paidAmount;
    }

    public void setPaidAmount(Long paidAmount) {
        this.paidAmount = paidAmount;
    }
}
