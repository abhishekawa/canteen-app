"use client";

import { useState } from "react";
import { getPenaltyTotal, samplePenalties } from "@/lib/mock-penalties";
import type { Penalty } from "@/types/penalty";

// Where the employee is in paying the penalty.
export type PenaltyStep = "choose" | "upi" | "counter";

export interface PenaltyMessage {
  tone: "info" | "success" | "error";
  text: string;
}

export function usePenaltyCheck() {
  // "database" pretends to be the server's records. The page only learns about
  // changes there when it checks again, just like the real app will.
  const [database, setDatabase] = useState<Penalty[]>(samplePenalties);

  // What this page currently knows. It holds only UNPAID penalties.
  const [penalties, setPenalties] = useState<Penalty[]>(samplePenalties);

  const [step, setStep] = useState<PenaltyStep>("choose");
  const [message, setMessage] = useState<PenaltyMessage | null>(null);

  function goToStep(next: PenaltyStep) {
    setStep(next);
    setMessage(null);
  }

  // "Check again": ask the "server" whether the penalty is paid yet.
  function checkAgain() {
    setPenalties(database);

    if (database.length === 0) {
      setStep("choose");
      setMessage({
        tone: "success",
        text: "Your penalty has been verified as paid. You can place your order now.",
      });
    } else {
      setMessage({
        tone: "info",
        text: "The canteen has not verified your payment yet. Please try again after you have paid at the counter.",
      });
    }
  }

  // Demo controls: pretend to be the payment gateway and the canteen.
  function upiSucceeds() {
    setDatabase([]);
    setPenalties([]); // after UPI the page re-checks automatically
    setStep("choose");
    setMessage({
      tone: "success",
      text: "Penalty paid. You can place your order now.",
    });
  }

  function upiFails() {
    setStep("choose");
    setMessage({
      tone: "error",
      text: "The penalty payment did not go through. Your penalty is still unpaid.",
    });
  }

  function canteenVerifies() {
    setDatabase([]); // only the "database" changes. The page must check again.
  }

  function reset() {
    setDatabase(samplePenalties);
    setPenalties(samplePenalties);
    setStep("choose");
    setMessage(null);
  }

  return {
    penalties,
    total: getPenaltyTotal(penalties),
    blocked: penalties.length > 0,
    step,
    message,
    goToStep,
    checkAgain,
    demo: { upiSucceeds, upiFails, canteenVerifies, reset },
  };
}

export type PenaltyCheck = ReturnType<typeof usePenaltyCheck>;