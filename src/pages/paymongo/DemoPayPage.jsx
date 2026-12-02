import { useEffect, useState } from "react"
import {
  CheckCircle2,
  CreditCard,
  Loader2,
  Landmark,
  ShieldCheck,
  Smartphone,
  Wallet,
  AlertCircle,
} from "lucide-react"
import {
  confirmDemoPaySession,
  getDemoPaySession,
} from "../../features/paymongo/paymongo.api"

const PAYMENT_OPTIONS = [
  {
    id: "GCASH",
    label: "GCash",
    subtitle: "QR Ph / Instant E-Wallet",
    accent: "text-blue-600 bg-blue-50 border-blue-200",
    icon: Smartphone,
  },
  {
    id: "PAYMAYA",
    label: "Maya",
    subtitle: "Maya Wallet / QR Ph",
    accent: "text-emerald-600 bg-emerald-50 border-emerald-200",
    icon: Wallet,
  },
  {
    id: "QRPH",
    label: "QR Ph / Bank Transfer",
    subtitle: "BPI, BDO, UnionBank, SeaBank",
    accent: "text-indigo-600 bg-indigo-50 border-indigo-200",
    icon: Landmark,
  },
  {
    id: "CARD",
    label: "Credit / Debit Card",
    subtitle: "Visa, Mastercard, JCB",
    accent: "text-slate-700 bg-slate-100 border-slate-200",
    icon: CreditCard,
  },
]

export default function DemoPayPage({ sessionId }) {
  const params = new URLSearchParams(window.location.search)
  const queryAmount = parseFloat(params.get("amount") || "0") || 0
  const queryRef = params.get("ref") || ""
  const queryCustomer = params.get("customer") || "Walk-in Customer"
  const queryTab = params.get("tab") || "QR_PH"

  const [selectedMethod, setSelectedMethod] = useState(
    queryTab === "CARD_CHECKOUT" ? "CARD" : "GCASH",
  )
  const [sessionInfo, setSessionInfo] = useState({
    sessionId,
    amount: queryAmount,
    referenceNumber: queryRef,
    customerName: queryCustomer,
    status: "active",
    isPaid: false,
  })
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState("")
  const [receipt, setReceipt] = useState(null)

  useEffect(() => {
    let active = true
    async function loadSession() {
      try {
        const res = await getDemoPaySession(sessionId)
        if (!active) return
        if (res?.success && res?.data) {
          const data = res.data
          setSessionInfo((prev) => ({
            ...prev,
            amount: Number(data.amount || prev.amount || 0),
            referenceNumber: data.referenceNumber || prev.referenceNumber,
            customerName: data.customerName || prev.customerName,
            status: data.status || prev.status,
            isPaid: Boolean(data.isPaid || String(data.status).toUpperCase() === "PAID"),
          }))
          if (data.isPaid || String(data.status).toUpperCase() === "PAID") {
            setReceipt(data)
          }
        }
      } catch {
        // Fallback to URL query params gracefully
      } finally {
        if (active) setIsLoading(false)
      }
    }
    loadSession()
    return () => {
      active = false
    }
  }, [sessionId])

  const displayAmount = Number(sessionInfo.amount || queryAmount || 0)

  const handleAuthorizePayment = async () => {
    if (isSubmitting) return
    setIsSubmitting(true)
    setErrorMsg("")

    try {
      const res = await confirmDemoPaySession(sessionId, {
        paymentMethod: selectedMethod,
        amount: displayAmount,
        customerName: sessionInfo.customerName,
      })

      if (res?.success && res?.data) {
        setReceipt(res.data)
        setSessionInfo((prev) => ({ ...prev, status: "paid", isPaid: true }))
      } else {
        setErrorMsg(res?.message || "Could not complete demo payment. Please try again.")
      }
    } catch (err) {
      setErrorMsg(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to reach POSynctify server. Check your internet connection.",
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="min-h-svh bg-slate-50 px-4 py-6 flex items-center justify-center">
      <div className="w-full max-w-md rounded-3xl bg-white shadow-xl border border-slate-200/80 overflow-hidden">
        {/* Top Brand Bar */}
        <div className="bg-slate-900 px-6 py-4 text-white flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="size-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-sm font-bold tracking-tight">POSynctify Pay</span>
            </div>
            <p className="text-[11px] text-slate-300 mt-0.5">
              PayMongo Digital Checkout • Interactive Demo
            </p>
          </div>
          <span className="rounded-full bg-emerald-500/20 border border-emerald-400/40 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-300">
            TEST MODE
          </span>
        </div>

        <div className="p-6">
          {isLoading ? (
            <div className="py-12 text-center">
              <Loader2 className="mx-auto size-8 animate-spin text-emerald-600" />
              <p className="mt-3 text-sm font-medium text-slate-500">
                Loading checkout session...
              </p>
            </div>
          ) : receipt || sessionInfo.isPaid ? (
            <div className="py-2 text-center">
              <div className="mx-auto size-16 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 mb-3">
                <CheckCircle2 size={36} />
              </div>
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                Payment Successful
              </p>
              <h1 className="text-3xl font-extrabold text-slate-900 mt-1">
                ₱{displayAmount.toLocaleString("en-PH", { minimumFractionDigits: 2 })}
              </h1>
              <p className="text-xs text-slate-500 mt-1.5">
                Authorized via <strong>{receipt?.paymentMethod || selectedMethod}</strong>
              </p>

              <div className="mt-5 rounded-2xl bg-slate-50 border border-slate-200/80 p-4 text-xs text-left space-y-2.5">
                <div className="flex justify-between">
                  <span className="text-slate-500">Merchant</span>
                  <span className="font-semibold text-slate-800">POSynctify POS</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Customer</span>
                  <span className="font-semibold text-slate-800 truncate max-w-[180px]">
                    {sessionInfo.customerName || "Walk-in Customer"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Reference No.</span>
                  <span className="font-mono font-semibold text-slate-800">
                    {receipt?.referenceNo || sessionInfo.referenceNumber || "DEMO-PAID"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Status</span>
                  <span className="font-semibold text-emerald-600">PAID &amp; VERIFIED</span>
                </div>
              </div>

              <div className="mt-5 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs text-emerald-800">
                Your payment has been synced to the cashier terminal automatically. You may now close this tab.
              </div>
            </div>
          ) : (
            <div>
              {/* Amount Summary */}
              <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 text-center mb-5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Amount Due to POSynctify POS
                </p>
                <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 mt-1">
                  ₱{displayAmount.toLocaleString("en-PH", { minimumFractionDigits: 2 })}
                </h1>
                <div className="mt-2 flex items-center justify-center gap-2 text-[11px] text-slate-500 flex-wrap">
                  <span>{sessionInfo.customerName || "Walk-in Customer"}</span>
                  {sessionInfo.referenceNumber ? (
                    <>
                      <span>•</span>
                      <span className="font-mono">Ref #{sessionInfo.referenceNumber}</span>
                    </>
                  ) : null}
                </div>
              </div>

              {/* Payment Method Selector */}
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                Select Payment Method
              </p>
              <div className="space-y-2 mb-5">
                {PAYMENT_OPTIONS.map((option) => {
                  const Icon = option.icon
                  const isSelected = selectedMethod === option.id
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setSelectedMethod(option.id)}
                      className={`w-full flex items-center gap-3 rounded-2xl border p-3 text-left transition cursor-pointer ${
                        isSelected
                          ? "border-emerald-500 bg-emerald-50/50 ring-2 ring-emerald-500/20"
                          : "border-slate-200 bg-white hover:bg-slate-50"
                      }`}
                    >
                      <div className={`size-10 rounded-xl border flex items-center justify-center shrink-0 ${option.accent}`}>
                        <Icon size={18} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-bold text-slate-900">{option.label}</div>
                        <div className="text-[11px] text-slate-500">{option.subtitle}</div>
                      </div>
                      <div
                        className={`size-5 rounded-full border-2 flex items-center justify-center ${
                          isSelected ? "border-emerald-600 bg-emerald-600" : "border-slate-300"
                        }`}
                      >
                        {isSelected ? <span className="size-2 rounded-full bg-white" /> : null}
                      </div>
                    </button>
                  )
                })}
              </div>

              {errorMsg ? (
                <div className="mb-4 rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700 flex items-start gap-2">
                  <AlertCircle size={16} className="shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              ) : null}

              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleAuthorizePayment}
                className="w-full py-3.5 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-500 active:scale-[0.99] text-white text-sm font-bold shadow-md transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    <span>Authorizing Payment...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={18} />
                    <span>
                      Authorize &amp; Pay ₱{displayAmount.toLocaleString("en-PH", { minimumFractionDigits: 2 })}
                    </span>
                  </>
                )}
              </button>

              <p className="mt-3 text-center text-[11px] text-slate-400">
                No real funds will be deducted. This simulates a live PayMongo QR Ph payment to the POS counter.
              </p>
            </div>
          )}
        </div>

        <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
          <ShieldCheck size={13} className="text-emerald-600" />
          <span>Secured Demo Checkout • POSynctify Cloud POS</span>
        </div>
      </div>
    </main>
  )
}
