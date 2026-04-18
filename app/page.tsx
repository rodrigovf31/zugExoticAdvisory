'use client';

import React, { useState, useEffect } from 'react';

const TRANSLATIONS = {
  en: {
    title: "Zug Exotic Advisory",
    subtitle: "Tax Simulation Tool — Fiscal Year 2025",
    privateBadge: "Private Asset Exemption",
    commercialBadge: "Commercial Activity Active",
    vehicleSection: "Vehicle & Transaction",
    acqLabel: "Acquisition (CHF) *",
    saleLabel: "Expected Sale (CHF) *",
    costsSection: "Operation Costs",
    brokerLabel: "Broker Commission / Fee",
    prepLabel: "Prep & Restoration (CHF)",
    transLabel: "Transport & Logistics (CHF)",
    mktLabel: "Marketing Costs (CHF)",
    adminLabel: "MFK & Admin Fees (CHF)",
    taxSec: "Tax Configuration",
    assetClass: "Asset Classification",
    privateBtn: "Private Asset",
    comBtn: "Commercial",
    muniLabel: "Municipality (Steuerfuss)",
    churchStatus: "Church Tax Status",
    chNone: "None",
    chCatholic: "Catholic",
    chEvang: "Evangelical",
    vatReg: "VAT Registration",
    vatNo: "No",
    vatYes: "Yes (8.1%)",
    otherIncLabel: "Other Annual Income (CHF)",
    otherIncPlaceholder: "Used for progressive brackets",
    emptyRes: "Enter Acquisition and Sale prices to view results.",
    gProfit: "Gross Profit",
    nProfit: "Net Profit",
    nMargin: "Net Margin",
    effRate: "Effective Tax Rate",
    calcBreakdown: "Calculation Breakdown",
    rev: "Revenue",
    acqCosts: "Acquisition & Costs",
    socSec: "Social Security (AHV/IV/EO)",
    fedTax: "Federal Income Tax",
    canTax: "Cantonal & Municipal Tax",
    chTax: "Church Tax",
    vatLabel: "VAT (MWST 8.1%)",
    exemptNote: "Tax-exempt Private Asset capital gain (Art. 16 Abs. 3 DBG)",
    totNet: "Total Net Earnings",
    estvNoteType: "ESTV KS 36 Note:",
    estvNoteText: "Frequent trades, short hold periods, or significant market insight can reclassify operations to Commercial Activity.",
    disclaimer: "LEGAL DISCLAIMER: This simulation is for informational purposes only. Capital gains on private assets in Switzerland are generally tax-free (Art. 16 Abs. 3 DBG), but frequent trading may lead to reclassification as commercial activity. Consult a certified Swiss Steuerberater for binding advice.",
  },
  de_CH: {
    title: "Zug Exotic Advisory",
    subtitle: "Steuersimulations-Tool — Steuerjahr 2025",
    privateBadge: "Privatvermögen (Steuerfrei)",
    commercialBadge: "Gewerbsmässiger Handel (Aktiv)",
    vehicleSection: "Fahrzeug & Transaktion",
    acqLabel: "Kaufpreis (CHF) *",
    saleLabel: "Erwarteter Verkaufspreis (CHF) *",
    costsSection: "Betriebskosten",
    brokerLabel: "Vermittlungsprovision / Gebühr",
    prepLabel: "Aufbereitung & Restauration (CHF)",
    transLabel: "Transport & Logistik (CHF)",
    mktLabel: "Marketingkosten (CHF)",
    adminLabel: "MFK & Administrationsgebühren (CHF)",
    taxSec: "Steuerkonfiguration",
    assetClass: "Vermögensklassifikation",
    privateBtn: "Privatvermögen",
    comBtn: "Geschäftsvermögen",
    muniLabel: "Gemeinde (Steuerfuss)",
    churchStatus: "Kirchensteuerstatus",
    chNone: "Keine",
    chCatholic: "Katholisch",
    chEvang: "Reformiert",
    vatReg: "Mehrwertsteuer-Registrierung",
    vatNo: "Nein",
    vatYes: "Ja (8.1%)",
    otherIncLabel: "Zusätzliches Jahreseinkommen (CHF)",
    otherIncPlaceholder: "Verwendet für Progression",
    emptyRes: "Geben Sie Kauf- und Verkaufspreise ein, um Resultate zu sehen.",
    gProfit: "Bruttogewinn",
    nProfit: "Nettogewinn",
    nMargin: "Nettomarge",
    effRate: "Effektive Steuerbelastung",
    calcBreakdown: "Detailansicht Berechnung",
    rev: "Umsatz",
    acqCosts: "Kaufpreis & Kosten",
    socSec: "Sozialversicherungen (AHV/IV/EO)",
    fedTax: "Direkte Bundessteuer",
    canTax: "Kantons- & Gemeindesteuern",
    chTax: "Kirchensteuer",
    vatLabel: "Mehrwertsteuer (MWST 8.1%)",
    exemptNote: "Steuerfreier Kapitalgewinn auf Privatvermögen (Art. 16 Abs. 3 DBG)",
    totNet: "Nettogesamtertrag",
    estvNoteType: "ESTV KS 36 Hinweis:",
    estvNoteText: "Häufige Transaktionen, kurze Haltedauern oder spezifische Marktkenntnisse können zur Umqualifikation in gewerbsmässigen Handel führen.",
    disclaimer: "RECHTLICHER HINWEIS: Diese Simulation dient nur zu Informationszwecken. Kapitalgewinne auf Privatvermögen sind in der Schweiz grundsätzlich steuerfrei (Art. 16 Abs. 3 DBG), jedoch kann häufiger Handel zur Umqualifikation in gewerbsmässigen Handel führen. Konsultieren Sie einen diplomierten Schweizer Steuerexperten für eine verbindliche Auskunft."
  }
} as const;

type LangKey = keyof typeof TRANSLATIONS;

const TAX_CONFIG_2025 = {
  referenceDate: '2025-01-01',
  ahvRate: 0.10, // 10% AHV on taxable commercial profit
  mwstRate: 0.081, // 8.1% VAT for margin taxation
  cantonMultiplier: 0.82, // Base multiplier for Canton Zug
  municipalities: {
    'Zug': 0.53,
    'Baar': 0.51,
    'Cham': 0.59,
    'Risch': 0.56,
    'Steinhausen': 0.58,
    'Hünenberg': 0.60,
    'Walchwil': 0.55,
    'Menzingen': 0.65,
    'Neuheim': 0.62,
    'Oberägeri': 0.58,
    'Unterägeri': 0.58
  } as Record<string, number>,
  churchTax: {
    'None': 0,
    'Roman Catholic': 0.10,
    'Reformed Evangelical': 0.10
  } as Record<string, number>
};

// Federal direct tax progressive brackets (Simplified 2025 single person)
function calcFedTax(inc: number) {
  if (inc <= 15300) return 0;
  if (inc <= 33200) return (inc - 15300) * 0.0077;
  if (inc <= 43300) return 137.83 + (inc - 33200) * 0.0088;
  if (inc <= 58100) return 226.71 + (inc - 43300) * 0.0264;
  if (inc <= 75800) return 617.43 + (inc - 58100) * 0.0297;
  if (inc <= 82000) return 1143.12 + (inc - 75800) * 0.0594;
  if (inc <= 108300) return 1511.40 + (inc - 82000) * 0.0660;
  if (inc <= 140900) return 3247.20 + (inc - 108300) * 0.0880;
  if (inc <= 181000) return 6116.00 + (inc - 140900) * 0.1100;
  return 10527.00 + (inc - 181000) * 0.1320;
}

// Cantonal base tax progressive brackets (Zug)
function calcZugBaseTax(inc: number) {
  if (inc <= 5400) return 0;
  if (inc <= 18800) return (inc - 5400) * 0.01;
  if (inc <= 35000) return 134 + (inc - 18800) * 0.02;
  if (inc <= 51200) return 458 + (inc - 35000) * 0.03;
  if (inc <= 67300) return 944 + (inc - 51200) * 0.04;
  if (inc <= 83500) return 1588 + (inc - 67300) * 0.05;
  if (inc <= 99600) return 2398 + (inc - 83500) * 0.06;
  if (inc <= 115800) return 3364 + (inc - 99600) * 0.07;
  return 4498 + (inc - 115800) * 0.08;
}

const formatCHF = (val: number) => {
  return "CHF " + val.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, "'");
};

function NumberInput({ label, value, onChange, placeholder, prefix = 'CHF ' }: any) {
  return (
    <div className="flex flex-col gap-[5px]">
      <label className="text-[11px] uppercase text-[#888]">{label}</label>
      <div className="flex gap-[8px]">
        <div className="relative flex-1">
          {prefix && (
            <div className="absolute inset-y-0 left-0 pl-[8px] flex items-center pointer-events-none">
              <span className="text-[#888] text-[13px]">{prefix}</span>
            </div>
          )}
          <input
            type="number"
            min="0"
            className={`block w-full bg-[#141414] border border-[#2a2a2a] text-[#e0e0e0] text-[13px] rounded-[4px] focus:outline-none focus:border-[#d4af37] focus:ring-1 focus:ring-[#d4af37] transition-colors py-[8px] ${prefix ? 'pl-[40px]' : 'pl-[8px]'}`}
            placeholder={placeholder}
            value={value}
            onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))}
          />
        </div>
      </div>
    </div>
  );
}

export default function ExoticCarTaxCalculator() {
  const [lang, setLang] = useState<LangKey>('en');
  const [acqPrice, setAcqPrice] = useState<number | ''>('');
  const [salePrice, setSalePrice] = useState<number | ''>('');
  const [broker, setBroker] = useState<number | ''>('');
  const [isBrokerPercent, setIsBrokerPercent] = useState(true);
  
  const [prepCosts, setPrepCosts] = useState<number | ''>('');
  const [transportCosts, setTransportCosts] = useState<number | ''>('');
  const [marketingCosts, setMarketingCosts] = useState<number | ''>('');
  const [otherCosts, setOtherCosts] = useState<number | ''>('');

  const [classification, setClassification] = useState<'Private' | 'Commercial'>('Private');
  const [vatRegistered, setVatRegistered] = useState(false);
  const [municipality, setMunicipality] = useState('Zug');
  const [churchTax, setChurchTax] = useState('None');
  const [annualIncome, setAnnualIncome] = useState<number | ''>(120000);

  const [detailsOpen, setDetailsOpen] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('preferred_language') as LangKey | null;
    if (saved && (saved === 'en' || saved === 'de_CH')) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLang(saved);
      document.documentElement.lang = saved;
    }
  }, []);

  const toggleLang = (newLang: LangKey) => {
    setLang(newLang);
    localStorage.setItem('preferred_language', newLang);
    document.documentElement.lang = newLang;
  };

  const t = (key: keyof typeof TRANSLATIONS.en) => TRANSLATIONS[lang][key];

  // Computations
  const num = (v: number | '') => (v === '' ? 0 : Number(v));
  
  const acq = num(acqPrice);
  const sale = num(salePrice);
  const brokerAmount = isBrokerPercent ? (sale * num(broker)) / 100 : num(broker);
  const costs = brokerAmount + num(prepCosts) + num(transportCosts) + num(marketingCosts) + num(otherCosts);
  const grossProfit = sale - acq - costs;

  let netProfit = grossProfit;
  let mwst = 0;
  let ahv = 0;
  let fedTax = 0;
  let cantonalTax = 0;
  let municipalTax = 0;
  let church = 0;

  const showCalculations = acq > 0 && sale > 0;

  if (showCalculations && classification === 'Commercial' && grossProfit > 0) {
    if (vatRegistered && sale > acq) {
      // VAT is due only on the margin (difference) inside Switzerland.
      // We calculate VAT on the margin (sale - acq), but typically dealers deduct related commercial costs first. 
      // For simplicity, we assume margin taxation applies perfectly to gross margin.
      // VAT inclusive: GrossMargin = NetMargin + VAT => VAT = GrossMargin / 1.081 * 0.081
      mwst = (grossProfit / (1 + TAX_CONFIG_2025.mwstRate)) * TAX_CONFIG_2025.mwstRate;
    }
    
    // Profit before direct income taxes
    const profitBeforeIncTax = grossProfit - mwst;
    
    // AHV applies to business profit (approx. 10%)
    ahv = profitBeforeIncTax * TAX_CONFIG_2025.ahvRate;
    const taxableProfit = Math.max(0, profitBeforeIncTax - ahv);
    
    // Income taxation evaluates the newly added profit stringently.
    const baseInc = num(annualIncome);
    const totalInc = baseInc + taxableProfit;
    
    fedTax = Math.max(0, calcFedTax(totalInc) - calcFedTax(baseInc));
    const cantonalBase = Math.max(0, calcZugBaseTax(totalInc) - calcZugBaseTax(baseInc));
    
    cantonalTax = cantonalBase * TAX_CONFIG_2025.cantonMultiplier;
    municipalTax = cantonalBase * TAX_CONFIG_2025.municipalities[municipality];
    church = cantonalBase * TAX_CONFIG_2025.churchTax[churchTax];
    
    const totalTaxes = mwst + ahv + fedTax + cantonalTax + municipalTax + church;
    netProfit = grossProfit - totalTaxes;
  }

  const marginPct = acq > 0 ? (netProfit / acq) * 100 : 0;
  const roiPct = (acq + costs) > 0 ? (netProfit / (acq + costs)) * 100 : 0;
  const effectiveTaxRate = grossProfit > 0 && classification === 'Commercial' ? ((grossProfit - netProfit) / grossProfit) * 100 : 0;

  return (
    <div className="h-screen w-full bg-[#0a0a0a] text-[#e0e0e0] font-sans flex flex-col overflow-hidden">
      <header className="px-[20px] md:px-[40px] py-[20px] border-b border-[#2a2a2a] flex flex-col md:flex-row justify-between items-start md:items-center shrink-0 gap-[15px] md:gap-0">
        <div>
          <h1 className="font-serif text-[16px] md:text-[20px] tracking-[2px] uppercase text-[#d4af37] m-0">{t('title')}</h1>
          <div className="text-[10px] uppercase tracking-[1px] text-[#888] mt-1">{t('subtitle')}</div>
        </div>
        <div className="flex items-center gap-[10px] self-end md:self-auto">
          <div className={`px-[8px] py-[2px] rounded-[10px] text-[9px] md:text-[10px] font-bold uppercase ${classification === 'Private' ? 'bg-[#d4af37]/10 text-[#d4af37]' : 'bg-[#ff4444]/10 text-[#ff4444]'}`}>
            {classification === 'Private' ? t('privateBadge') : t('commercialBadge')}
          </div>
          <div className="flex border border-[#2a2a2a] rounded-[4px] bg-[#141414] overflow-hidden shrink-0">
            <button 
              onClick={() => toggleLang('en')}
              className={`px-2 py-1 text-[10px] font-bold transition-colors ${lang === 'en' ? 'bg-[#d4af37] text-[#0a0a0a]' : 'text-[#888] hover:text-[#e0e0e0]'}`}
            >
              EN
            </button>
            <button 
              onClick={() => toggleLang('de_CH')}
              className={`px-2 py-1 text-[10px] font-bold transition-colors ${lang === 'de_CH' ? 'bg-[#d4af37] text-[#0a0a0a]' : 'text-[#888] hover:text-[#e0e0e0]'}`}
            >
              DE
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 grid grid-cols-1 lg:grid-cols-[320px_320px_1fr] gap-[1px] bg-[#2a2a2a] overflow-hidden">
        {/* Column 1: Vehicle & Transactions */}
        <section className="bg-[#0a0a0a] p-[20px] flex flex-col gap-[15px] overflow-y-auto">
          <div className="text-[12px] font-bold uppercase tracking-[1px] text-[#d4af37] mb-[5px] border-l-2 border-[#d4af37] pl-[10px]">
            {t('vehicleSection')}
          </div>
          
          <NumberInput label={t('acqLabel')} value={acqPrice} onChange={setAcqPrice} placeholder="e.g. 250000" prefix="" />
          <NumberInput label={t('saleLabel')} value={salePrice} onChange={setSalePrice} placeholder="e.g. 325000" prefix="" />
          
          <div className="text-[12px] font-bold uppercase tracking-[1px] text-[#d4af37] mt-[10px] mb-[5px] border-l-2 border-[#d4af37] pl-[10px]">
            {t('costsSection')}
          </div>
          
          <div className="flex flex-col gap-[5px]">
            <label className="text-[11px] uppercase text-[#888]">{t('brokerLabel')}</label>
            <div className="flex gap-[8px]">
              <input
                type="number"
                min="0"
                className="flex-1 rounded-[4px] bg-[#141414] border border-[#2a2a2a] text-[#e0e0e0] px-[8px] py-[8px] text-[13px] focus:outline-none focus:border-[#d4af37]"
                value={broker}
                onChange={(e) => setBroker(e.target.value === '' ? '' : Number(e.target.value))}
              />
              <button 
                onClick={() => setIsBrokerPercent(!isBrokerPercent)} 
                className={`px-[12px] py-[8px] border rounded-[4px] text-[11px] font-bold ${isBrokerPercent ? 'bg-[#d4af37]/10 border-[#d4af37] text-[#d4af37]' : 'bg-[#141414] border-[#2a2a2a] text-[#888] hover:border-[#d4af37] transition-colors'}`}
              >
                {isBrokerPercent ? '%' : 'CHF'}
              </button>
            </div>
          </div>

          <NumberInput label={t('prepLabel')} value={prepCosts} onChange={setPrepCosts} prefix="" />
          <NumberInput label={t('transLabel')} value={transportCosts} onChange={setTransportCosts} prefix="" />
          <NumberInput label={t('mktLabel')} value={marketingCosts} onChange={setMarketingCosts} prefix="" />
          <NumberInput label={t('adminLabel')} value={otherCosts} onChange={setOtherCosts} prefix="" />
        </section>

        {/* Column 2: Tax Config */}
        <section className="bg-[#0a0a0a] p-[20px] flex flex-col gap-[15px] overflow-y-auto">
          <div className="text-[12px] font-bold uppercase tracking-[1px] text-[#d4af37] mb-[5px] border-l-2 border-[#d4af37] pl-[10px]">
            {t('taxSec')}
          </div>

          <div className="flex flex-col gap-[5px]">
            <label className="text-[11px] uppercase text-[#888]">{t('assetClass')}</label>
            <div className="grid grid-cols-2 gap-[5px]">
              <button
                onClick={() => setClassification('Private')}
                className={`py-[6px] px-[8px] text-[11px] text-center rounded-[4px] border transition-all focus:outline-none ${classification === 'Private' ? 'bg-[#d4af37]/10 border-[#d4af37] text-[#d4af37]' : 'bg-[#141414] border-[#2a2a2a] text-[#888] hover:border-[#d4af37]'}`}
              >
                {t('privateBtn')}
              </button>
              <button
                onClick={() => setClassification('Commercial')}
                className={`py-[6px] px-[8px] text-[11px] text-center rounded-[4px] border transition-all focus:outline-none ${classification === 'Commercial' ? 'bg-[#d4af37]/10 border-[#d4af37] text-[#d4af37]' : 'bg-[#141414] border-[#2a2a2a] text-[#888] hover:border-[#d4af37]'}`}
              >
                {t('comBtn')}
              </button>
            </div>
          </div>

          {classification === 'Commercial' && (
            <div className="flex flex-col gap-[15px] animate-in slide-in-from-top-2 fade-in duration-300">
              <div className="flex flex-col gap-[5px]">
                <label className="text-[11px] uppercase text-[#888]">{t('muniLabel')}</label>
                <select
                  value={municipality}
                  onChange={(e) => setMunicipality(e.target.value)}
                  className="bg-[#141414] border border-[#2a2a2a] text-[#e0e0e0] px-[8px] py-[8px] text-[13px] rounded-[4px] focus:outline-none focus:border-[#d4af37]"
                >
                  {Object.keys(TAX_CONFIG_2025.municipalities).map((m) => (
                    <option key={m} value={m}>{m} ({(TAX_CONFIG_2025.municipalities[m]*100).toFixed(0)}%)</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-[5px]">
                <label className="text-[11px] uppercase text-[#888]">{t('churchStatus')}</label>
                <div className="grid grid-cols-3 gap-[5px]">
                  <button
                    onClick={() => setChurchTax('None')}
                    className={`py-[6px] px-[4px] text-[10px] text-center rounded-[4px] border transition-all focus:outline-none ${churchTax === 'None' ? 'bg-[#d4af37]/10 border-[#d4af37] text-[#d4af37]' : 'bg-[#141414] border-[#2a2a2a] text-[#888] hover:border-[#d4af37]'}`}
                  >
                    {t('chNone')}
                  </button>
                  <button
                    onClick={() => setChurchTax('Roman Catholic')}
                    className={`py-[6px] px-[4px] text-[10px] text-center rounded-[4px] border transition-all focus:outline-none ${churchTax === 'Roman Catholic' ? 'bg-[#d4af37]/10 border-[#d4af37] text-[#d4af37]' : 'bg-[#141414] border-[#2a2a2a] text-[#888] hover:border-[#d4af37]'}`}
                  >
                    {t('chCatholic')}
                  </button>
                  <button
                    onClick={() => setChurchTax('Reformed Evangelical')}
                    className={`py-[6px] px-[4px] text-[10px] text-center rounded-[4px] border transition-all focus:outline-none ${churchTax === 'Reformed Evangelical' ? 'bg-[#d4af37]/10 border-[#d4af37] text-[#d4af37]' : 'bg-[#141414] border-[#2a2a2a] text-[#888] hover:border-[#d4af37]'}`}
                  >
                    {t('chEvang')}
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-[5px]">
                <label className="text-[11px] uppercase text-[#888]">{t('vatReg')}</label>
                <div className="grid grid-cols-2 gap-[5px]">
                  <button
                    onClick={() => setVatRegistered(false)}
                    className={`py-[6px] px-[8px] text-[11px] text-center rounded-[4px] border transition-all focus:outline-none ${!vatRegistered ? 'bg-[#d4af37]/10 border-[#d4af37] text-[#d4af37]' : 'bg-[#141414] border-[#2a2a2a] text-[#888] hover:border-[#d4af37]'}`}
                  >
                    {t('vatNo')}
                  </button>
                  <button
                    onClick={() => setVatRegistered(true)}
                    className={`py-[6px] px-[8px] text-[11px] text-center rounded-[4px] border transition-all focus:outline-none ${vatRegistered ? 'bg-[#d4af37]/10 border-[#d4af37] text-[#d4af37]' : 'bg-[#141414] border-[#2a2a2a] text-[#888] hover:border-[#d4af37]'}`}
                  >
                    {t('vatYes')}
                  </button>
                </div>
              </div>

              <NumberInput label={t('otherIncLabel')} value={annualIncome} onChange={setAnnualIncome} placeholder={t('otherIncPlaceholder')} prefix="" />
            </div>
          )}
        </section>

        {/* Column 3: Results Panel */}
        <section className="bg-[#141414] p-[30px] overflow-y-auto">
          {!showCalculations ? (
            <div className="flex h-full items-center justify-center text-[13px] text-[#888] italic text-center px-4">
              {t('emptyRes')}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-[15px] mb-[30px]">
                <div className="bg-[#0a0a0a] p-[15px] border border-[#2a2a2a] rounded-[4px]">
                  <div className="text-[10px] uppercase text-[#888] mb-[5px]">{t('gProfit')}</div>
                  <div className={`text-[22px] font-light ${grossProfit < 0 ? 'text-[#ff4444]' : 'text-[#e0e0e0]'}`}>
                    {formatCHF(grossProfit)}
                  </div>
                </div>
                <div className="bg-[#0a0a0a] p-[15px] border border-[#2a2a2a] rounded-[4px]">
                  <div className="text-[10px] uppercase text-[#888] mb-[5px]">{t('nProfit')}</div>
                  <div className={`text-[32px] font-light ${netProfit < 0 ? 'text-[#ff4444]' : 'text-[#d4af37]'}`}>
                    {formatCHF(netProfit)}
                  </div>
                </div>
                <div className="bg-[#0a0a0a] p-[15px] border border-[#2a2a2a] rounded-[4px]">
                  <div className="text-[10px] uppercase text-[#888] mb-[5px]">{t('nMargin')}</div>
                  <div className="text-[22px] font-light text-[#e0e0e0]">{marginPct.toFixed(2)}%</div>
                </div>
                <div className="bg-[#0a0a0a] p-[15px] border border-[#2a2a2a] rounded-[4px]">
                  <div className="text-[10px] uppercase text-[#888] mb-[5px]">{t('effRate')}</div>
                  <div className="text-[22px] font-light text-[#e0e0e0]">{effectiveTaxRate.toFixed(2)}%</div>
                </div>
              </div>

              <div className="text-[12px] font-bold uppercase tracking-[1px] text-[#d4af37] mb-[5px] border-l-2 border-[#d4af37] pl-[10px] mt-[40px]">
                {t('calcBreakdown')}
              </div>
              
              <table className="w-full text-[11px] border-collapse mt-[20px]">
                <tbody>
                  <tr className="border-b border-[#2a2a2a]">
                    <td className="py-[8px] text-[#e0e0e0]">{t('rev')}</td>
                    <td className="py-[8px] text-right font-mono text-[#e0e0e0]">{formatCHF(sale)}</td>
                  </tr>
                  <tr className="border-b border-[#2a2a2a]">
                    <td className="py-[8px] text-[#e0e0e0]">{t('acqCosts')}</td>
                    <td className="py-[8px] text-right font-mono text-[#ff4444]">-{formatCHF(acq + costs)}</td>
                  </tr>
                  {classification === 'Commercial' ? (
                    <>
                      <tr className="border-b border-[#2a2a2a]">
                        <td className="py-[8px] text-[#e0e0e0]">{t('socSec')}</td>
                        <td className="py-[8px] text-right font-mono text-[#ff4444]">{ahv > 0 ? '-' : ''}{formatCHF(ahv)}</td>
                      </tr>
                      <tr className="border-b border-[#2a2a2a]">
                        <td className="py-[8px] text-[#e0e0e0]">{t('fedTax')}</td>
                        <td className="py-[8px] text-right font-mono text-[#ff4444]">{fedTax > 0 ? '-' : ''}{formatCHF(fedTax)}</td>
                      </tr>
                      <tr className="border-b border-[#2a2a2a]">
                        <td className="py-[8px] text-[#e0e0e0]">{t('canTax')}</td>
                        <td className="py-[8px] text-right font-mono text-[#ff4444]">{cantonalTax + municipalTax > 0 ? '-' : ''}{formatCHF(cantonalTax + municipalTax)}</td>
                      </tr>
                      {churchTax !== 'None' && (
                        <tr className="border-b border-[#2a2a2a]">
                          <td className="py-[8px] text-[#e0e0e0]">{t('chTax')}</td>
                          <td className="py-[8px] text-right font-mono text-[#ff4444]">{church > 0 ? '-' : ''}{formatCHF(church)}</td>
                        </tr>
                      )}
                      <tr className="border-b border-[#2a2a2a]">
                        <td className="py-[8px] text-[#e0e0e0]">{t('vatLabel')}</td>
                        <td className="py-[8px] text-right font-mono text-[#ff4444]">{mwst > 0 ? '-' : ''}{formatCHF(mwst)}</td>
                      </tr>
                    </>
                  ) : (
                     <tr className="border-b border-[#2a2a2a]">
                      <td colSpan={2} className="py-[8px] text-[10px] text-[#888] italic text-center">{t('exemptNote')}</td>
                    </tr>
                  )}
                  <tr className="border-t-[2px] border-[#d4af37] font-bold">
                    <td className="py-[12px] text-[#d4af37] uppercase">{t('totNet')}</td>
                    <td className={`py-[12px] text-right font-mono ${netProfit < 0 ? 'text-[#ff4444]' : 'text-[#d4af37]'}`}>{formatCHF(netProfit)}</td>
                  </tr>
                </tbody>
              </table>
              
              {classification === 'Commercial' && (
                <div className="mt-[20px] p-[10px] bg-[#d4af37]/10 text-center border border-[#d4af37]/20 rounded-[4px] text-[10px] text-[#d4af37]">
                  <strong className="block mb-[2px]">{t('estvNoteType')}</strong>
                  {t('estvNoteText')}
                </div>
              )}
            </>
          )}
        </section>
      </main>

      <footer className="px-[20px] md:px-[40px] py-[10px] bg-[#0a0a0a] border-t border-[#2a2a2a] text-[9px] text-[#888] flex flex-col md:flex-row justify-between items-center shrink-0">
        <div className="max-w-[700px] leading-[1.4] mb-2 md:mb-0 text-center md:text-left">
          {t('disclaimer')}
        </div>
        <div>REF: ESTV-CH-ZG-{TAX_CONFIG_2025.referenceDate.split('-')[0]}</div>
      </footer>
    </div>
  );
}
