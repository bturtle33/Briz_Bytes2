"use client";

import { useEffect, useState } from "react";

const KEY = "corkboard_partner_name";

export function usePartner() {
  const [partnerName, setPartnerNameState] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const stored = window.localStorage.getItem(KEY);
    setPartnerNameState(stored);
    setReady(true);
  }, []);

  const setPartnerName = (name: string) => {
    window.localStorage.setItem(KEY, name);
    setPartnerNameState(name);
  };

  const clearPartnerName = () => {
    window.localStorage.removeItem(KEY);
    setPartnerNameState(null);
  };

  return { partnerName, setPartnerName, clearPartnerName, ready };
}
