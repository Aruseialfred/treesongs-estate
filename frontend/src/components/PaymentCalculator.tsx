import React, { useEffect, useMemo, useState } from "react";
import {
  Calculator,
  Smartphone,
  Building2,
  Copy,
  Check,
  ArrowRight,
} from "lucide-react";
import { Plot } from "../types";

interface PaymentCalculatorProps {
  plots: Plot[];
  onEnquireWithPlan: (plot: Plot, planSummary: string) => void;
}

type PaymentMode = "installment" | "mortgage";

const BANK_PRESETS = [
  { label: "StanChart / KMRC (9.5%)", rate: 9.5 },
  { label: "KCB Mortgage (14.5%)", rate: 14.5 },
  { label: "NCBA Home Loan (15.0%)", rate: 15.0 },
  { label: "Co-op Bank (15.5%)", rate: 15.5 },
];

function formatKESFull(val: number): string {
  return `KES ${Math.round(val).toLocaleString()}`;
}

export const PaymentCalculator: React.FC<PaymentCalculatorProps> = ({
  plots,
  onEnquireWithPlan,
}) => {
  const availablePlots = useMemo(
    () => plots.filter((p) => p.status !== "Sold" && p.price_kes > 0),
    [plots]
  );

  const [selectedPlotNum, setSelectedPlotNum] = useState<number>(11);
  const [mode, setMode] = useState<PaymentMode>("installment");
  const [depositPct, setDepositPct] = useState<number>(20);
  const [installmentMonths, setInstallmentMonths] = useState<number>(12);
  const [mortgageYears, setMortgageYears] = useState<number>(15);
  const [interestRate, setInterestRate] = useState<number>(14.5);
  const [stampDutyRate, setStampDutyRate] = useState<number>(2);
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    if (
      availablePlots.length > 0 &&
      !availablePlots.some((p) => p.plot_number === selectedPlotNum)
    ) {
      setSelectedPlotNum(availablePlots[0].plot_number);
    }
  }, [availablePlots, selectedPlotNum]);

  const activePlot = useMemo(
    () =>
      availablePlots.find((p) => p.plot_number === selectedPlotNum) ||
      availablePlots[0] ||
      null,
    [availablePlots, selectedPlotNum]
  );

  const price = activePlot?.price_kes ?? 19_000_000;
  const depositAmount = Math.round((price * depositPct) / 100);
  const balance = Math.max(0, price - depositAmount);

  // M-Pesa reservation breakdown (standard KES 250,000 per-tx / KES 500,000 daily cap)
  const mpesaBookingFee = Math.min(500_000, depositAmount);
  const mpesaTxCount = Math.ceil(mpesaBookingFee / 250_000);
  const bankDepositRemainder = Math.max(0, depositAmount - mpesaBookingFee);

  // Closing cost estimates (Kenya: 2% agricultural/peri-urban or 4% municipality + ~1.5% legal)
  const stampDuty = Math.round((price * stampDutyRate) / 100);
  const legalAndValuation = Math.round(price * 0.015);
  const totalClosingCosts = stampDuty + legalAndValuation;

  // Monthly payment calculation
  const { monthlyPayment, totalInterest, totalPayable } = useMemo(() => {
    if (mode === "installment") {
      const monthly = installmentMonths > 0 ? Math.round(balance / installmentMonths) : balance;
      return {
        monthlyPayment: monthly,
        totalInterest: 0,
        totalPayable: price,
      };
    }

    const monthlyRate = interestRate / 100 / 12;
    const months = mortgageYears * 12;
    if (monthlyRate === 0) {
      const monthly = Math.round(balance / months);
      return { monthlyPayment: monthly, totalInterest: 0, totalPayable: price };
    }

    const factor = Math.pow(1 + monthlyRate, months);
    const monthly = Math.round((balance * monthlyRate * factor) / (factor - 1));
    const totalLoanRepaid = monthly * months;
    return {
      monthlyPayment: monthly,
      totalInterest: Math.max(0, totalLoanRepaid - balance),
      totalPayable: depositAmount + totalLoanRepaid,
    };
  }, [mode, balance, installmentMonths, interestRate, mortgageYears, price, depositAmount]);

  const planSummaryText = useMemo(() => {
    const plotLabel = activePlot
      ? `Plot ${activePlot.plot_number} (${activePlot.collection}, ${formatKESFull(price)})`
      : formatKESFull(price);

    if (mode === "installment") {
      return `Payment Plan Estimate for ${plotLabel}: ${depositPct}% Deposit (${formatKESFull(depositAmount)}, including ${formatKESFull(mpesaBookingFee)} M-Pesa booking), 0% Developer Balance over ${installmentMonths} months at ${formatKESFull(monthlyPayment)}/month. Est. closing costs (${stampDutyRate}% stamp duty + legal): ${formatKESFull(totalClosingCosts)}.`;
    }
    return `Mortgage Estimate for ${plotLabel}: ${depositPct}% Deposit (${formatKESFull(depositAmount)}), ${mortgageYears}-year loan at ${interestRate}% p.a. (~${formatKESFull(monthlyPayment)}/month). Est. closing costs (${stampDutyRate}% stamp duty + legal): ${formatKESFull(totalClosingCosts)}.`;
  }, [
    activePlot,
    price,
    mode,
    depositPct,
    depositAmount,
    mpesaBookingFee,
    installmentMonths,
    monthlyPayment,
    mortgageYears,
    interestRate,
    stampDutyRate,
    totalClosingCosts,
  ]);

  function handleCopySummary() {
    navigator.clipboard.writeText(planSummaryText).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  }

  return (
    <section id="calculator" className="bg-[#F7F6F1] py-20 border-b border-stone-200">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
          <div>
            <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-[#8E6F24] font-semibold">
              <Calculator className="w-4 h-4" />
              M-Pesa Booking & Financing Planner
            </p>
            <h2 className="mt-2 font-serif text-4xl sm:text-5xl font-normal text-[#123123]">
              Estimate Your Payment Plan
            </h2>
          </div>

          <div className="inline-flex rounded-lg border border-stone-300 bg-white p-1">
            <button
              type="button"
              onClick={() => setMode("installment")}
              className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold transition ${
                mode === "installment"
                  ? "bg-[#123123] text-white"
                  : "text-stone-600 hover:text-[#123123]"
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              M-Pesa + Developer Plan
            </button>
            <button
              type="button"
              onClick={() => setMode("mortgage")}
              className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold transition ${
                mode === "mortgage"
                  ? "bg-[#123123] text-white"
                  : "text-stone-600 hover:text-[#123123]"
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              Kenyan Bank Mortgage
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Controls Panel */}
          <div className="lg:col-span-7 rounded-2xl bg-white border border-stone-200 p-6 sm:p-8 space-y-6 shadow-sm">
            {/* Plot Selector */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-2">
                Select an Available Plot
              </label>
              <select
                value={activePlot?.plot_number ?? ""}
                onChange={(e) => setSelectedPlotNum(Number(e.target.value))}
                className="w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm font-medium text-forest-950 focus:border-[#123123] focus:outline-none"
              >
                {availablePlots.map((p) => (
                  <option key={p.plot_number} value={p.plot_number}>
                    Plot {p.plot_number} — {p.collection} ({p.area_sqm.toLocaleString()} sqm) —{" "}
                    {formatKESFull(p.price_kes)} [{p.status}]
                  </option>
                ))}
              </select>
            </div>

            {/* Deposit Slider */}
            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-semibold uppercase tracking-wider text-stone-600">
                  Initial Deposit ({depositPct}%)
                </span>
                <span className="font-bold text-[#123123]">{formatKESFull(depositAmount)}</span>
              </div>
              <input
                type="range"
                min={10}
                max={50}
                step={5}
                value={depositPct}
                onChange={(e) => setDepositPct(Number(e.target.value))}
                className="w-full accent-[#123123]"
              />
              <div className="flex justify-between text-[11px] text-stone-400 mt-1">
                <span>10%</span>
                <span>20%</span>
                <span>30%</span>
                <span>40%</span>
                <span>50%</span>
              </div>
            </div>

            {mode === "installment" ? (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-2">
                  Balance Period (0% Interest Developer Schedule)
                </label>
                <div className="grid grid-cols-4 gap-2.5">
                  {[3, 6, 12, 18].map((months) => (
                    <button
                      key={months}
                      type="button"
                      onClick={() => setInstallmentMonths(months)}
                      className={`rounded-lg border py-2.5 text-xs font-semibold transition ${
                        installmentMonths === months
                          ? "border-[#123123] bg-[#123123] text-white"
                          : "border-stone-300 bg-white text-stone-700 hover:border-[#123123]"
                      }`}
                    >
                      {months} Months
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                <div>
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="font-semibold uppercase tracking-wider text-stone-600">
                      Loan Tenure
                    </span>
                    <span className="font-bold text-[#123123]">{mortgageYears} Years</span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={20}
                    step={1}
                    value={mortgageYears}
                    onChange={(e) => setMortgageYears(Number(e.target.value))}
                    className="w-full accent-[#123123]"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="font-semibold uppercase tracking-wider text-stone-600">
                      Annual Interest Rate (% p.a.)
                    </span>
                    <span className="font-bold text-[#123123]">{interestRate.toFixed(1)}%</span>
                  </div>
                  <input
                    type="range"
                    min={8}
                    max={20}
                    step={0.5}
                    value={interestRate}
                    onChange={(e) => setInterestRate(Number(e.target.value))}
                    className="w-full accent-[#123123]"
                  />
                  <div className="mt-3 flex flex-wrap gap-2">
                    {BANK_PRESETS.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setInterestRate(preset.rate)}
                        className={`rounded-full px-3 py-1 text-[11px] font-medium border transition ${
                          interestRate === preset.rate
                            ? "border-[#123123] bg-[#123123] text-white"
                            : "border-stone-300 bg-stone-50 text-stone-700 hover:border-[#123123]"
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Kenya Stamp Duty Selector */}
            <div className="pt-2 border-t border-stone-200">
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-2">
                Kenya Stamp Duty Location Rate
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setStampDutyRate(2)}
                  className={`rounded-lg border p-3 text-left text-xs transition ${
                    stampDutyRate === 2
                      ? "border-[#123123] bg-emerald-50/70 text-[#123123]"
                      : "border-stone-200 text-stone-600"
                  }`}
                >
                  <p className="font-semibold">2% Peri-Urban / Agricultural</p>
                  <p className="text-[11px] opacity-80">Common for Limuru / Tigoni rural titles</p>
                </button>
                <button
                  type="button"
                  onClick={() => setStampDutyRate(4)}
                  className={`rounded-lg border p-3 text-left text-xs transition ${
                    stampDutyRate === 4
                      ? "border-[#123123] bg-emerald-50/70 text-[#123123]"
                      : "border-stone-200 text-stone-600"
                  }`}
                >
                  <p className="font-semibold">4% Municipality / Urban</p>
                  <p className="text-[11px] opacity-80">Standard gazetted municipality rate</p>
                </button>
              </div>
            </div>
          </div>

          {/* Live Breakdown & M-Pesa Reservation Card */}
          <div className="lg:col-span-5 rounded-2xl bg-[#123123] text-white p-6 sm:p-8 space-y-6 shadow-xl">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#D9B146]">
                {mode === "installment"
                  ? `Estimated Monthly Installment (${installmentMonths} mos)`
                  : `Estimated Monthly Mortgage (${mortgageYears} yrs)`}
              </p>
              <p className="mt-2 font-serif text-4xl sm:text-5xl font-medium">
                {formatKESFull(monthlyPayment)}
                <span className="text-base font-sans text-white/65"> /mo</span>
              </p>
            </div>

            <div className="space-y-2.5 border-y border-white/15 py-4 text-xs">
              <div className="flex justify-between">
                <span className="text-white/70">Plot Price</span>
                <span className="font-semibold">{formatKESFull(price)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/70">Deposit ({depositPct}%)</span>
                <span className="font-semibold">{formatKESFull(depositAmount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/70">Financed / Installment Balance</span>
                <span className="font-semibold">{formatKESFull(balance)}</span>
              </div>
              {mode === "mortgage" && (
                <div className="flex justify-between">
                  <span className="text-white/70">Est. Total Interest</span>
                  <span className="font-semibold text-amber-200">
                    {formatKESFull(totalInterest)}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-white/70">
                  Est. Stamp Duty ({stampDutyRate}%) + Legal (1.5%)
                </span>
                <span className="font-semibold">{formatKESFull(totalClosingCosts)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-white/10 text-sm">
                <span className="text-white/90 font-medium">Total Land + Financing</span>
                <span className="font-bold text-[#E5C15C]">{formatKESFull(totalPayable)}</span>
              </div>
            </div>

            {/* M-Pesa Booking Guide */}
            <div className="rounded-xl bg-white/10 border border-white/15 p-4 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-300">
                  <Smartphone className="w-4 h-4" /> M-Pesa Reservation Split
                </span>
                <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] text-emerald-200">
                  Instant Hold
                </span>
              </div>
              <p className="text-white/80 leading-relaxed">
                Reserve with <strong>{formatKESFull(mpesaBookingFee)}</strong> via M-Pesa Paybill (
                {mpesaTxCount} × KES 250,000 within standard M-Pesa per-transaction limits), then
                settle the remaining deposit of{" "}
                <strong>{formatKESFull(bankDepositRemainder)}</strong> via RTGS / Pesalink upon
                signing the Letter of Offer.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              {activePlot && (
                <button
                  type="button"
                  onClick={() => onEnquireWithPlan(activePlot, planSummaryText)}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-[#D9B146] px-4 py-3 text-xs font-bold text-[#123123] hover:bg-[#E5C15C] transition"
                >
                  Enquire with This Plan <ArrowRight className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/25 px-4 py-3 text-xs font-semibold text-white hover:bg-white/10 transition"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
                {copied ? "Copied" : "Copy Breakdown"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
