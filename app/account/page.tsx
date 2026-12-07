"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePrimeStitch, hasSavedMeasurements } from "@/lib/store";
import { formatNaira, formatDate } from "@/lib/utils";
import {
  User,
  Ruler,
  Clock,
  RotateCcw,
  AlertTriangle,
  CheckCircle,
  Scissors,
  ArrowRight,
  ShieldCheck,
  Package,
  Search,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { SignInButton, SignUpButton, SignedIn, SignedOut, UserButton, useUser } from "@clerk/nextjs";

export default function CustomerAccountPage() {
  const { customerProfile, orders, updateDraftOrder, lookupSavedProfile } = usePrimeStitch();

  const [activeTab, setActiveTab] = useState<"measurements" | "orders">("measurements");
  const [lookupInput, setLookupInput] = useState("");
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [lookupMsg, setLookupMsg] = useState<string | null>(null);
  const hasProfile = hasSavedMeasurements(customerProfile.savedMeasurements);
  const profileUnit = customerProfile.savedMeasurements?.unit || "in";

  const handleAccountLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    const raw = lookupInput.trim();
    if (!raw) return;
    setIsLookingUp(true);
    setLookupMsg(null);
    const res = await lookupSavedProfile(raw.includes("@") ? { email: raw } : { phone: raw });
    setIsLookingUp(false);
    if (!res.found) {
      setLookupMsg(res.message || "No saved measurements found for that phone or email.");
    }
  };

  // Check if last measured is older than 6 months
  const diffMonths = customerProfile.lastMeasuredDate
    ? (() => {
        const last = new Date(customerProfile.lastMeasuredDate);
        if (isNaN(last.getTime())) return 0;
        const now = new Date();
        return (now.getFullYear() - last.getFullYear()) * 12 + (now.getMonth() - last.getMonth());
      })()
    : 0;

  const isOlderThan6Months = diffMonths >= 6;

  const handleReorder = (order: any) => {
    const item = order.items[0];
    updateDraftOrder({
      designId: item?.designId,
      designName: item?.designName,
      fabricId: item?.fabricId,
      fabricName: item?.fabricName,
      colorName: item?.colorName,
      colorHex: item?.colorHex,
      quantity: 1,
      unitPrice: item?.unitPrice,
      measurementMethod: "saved_profile",
      measurements: customerProfile.savedMeasurements,
    });
  };

  const { user, isLoaded, isSignedIn } = useUser();

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      {/* Clerk Auth Banner / Status */}
      <SignedOut>
        <Card hasTapeTop className="p-4 sm:p-6 bg-surface-muted/60 border border-border-seam flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Badge variant="tape" size="sm">
                Clerk Account Sync
              </Badge>
              <span className="text-xs font-mono text-text-muted">MULTI-DEVICE ACCESS</span>
            </div>
            <h3 className="font-bold text-primary text-base font-display">
              Sign In to Lock & Sync Your Measurements
            </h3>
            <p className="text-xs text-text-muted max-w-lg">
              Sign in with your phone or email to save your fit profile permanently, track live cutting progress, and access 1-click reorders.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
            <SignInButton mode="modal" fallbackRedirectUrl="/auth/redirect" signUpFallbackRedirectUrl="/auth/redirect">
              <Button variant="primary" size="sm" className="flex-1 sm:flex-none">
                Sign In
              </Button>
            </SignInButton>
            <SignUpButton mode="modal" fallbackRedirectUrl="/auth/redirect" signInFallbackRedirectUrl="/auth/redirect">
              <Button variant="outline" size="sm" className="flex-1 sm:flex-none">
                Create Account
              </Button>
            </SignUpButton>
          </div>
        </Card>
      </SignedOut>

      {/* Account Profile Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-seam pb-6">
        <div className="flex items-center gap-4">
          <SignedIn>
            <UserButton afterSignOutUrl="/account" />
          </SignedIn>
          <SignedOut>
            <div className="w-14 h-14 rounded-full bg-primary text-accent-tape flex items-center justify-center font-bold text-xl font-display shadow-subtle shrink-0">
              {customerProfile.name ? customerProfile.name.charAt(0).toUpperCase() : "U"}
            </div>
          </SignedOut>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold font-display text-primary">
                {isSignedIn && user?.fullName ? user.fullName : customerProfile.name || "Client Patron"}
              </h1>
              <Badge variant="verified" size="sm">
                Verified Fit Profile
              </Badge>
            </div>
            <p className="text-xs text-text-muted font-mono mt-0.5">
              {isSignedIn && user?.primaryEmailAddress
                ? user.primaryEmailAddress.emailAddress
                : customerProfile.email || "Sign in to permanently sync your fit profile across devices"}
            </p>
          </div>
        </div>
      </div>

      {/* 6-Month Re-Measure Warning Banner */}
      {isOlderThan6Months && (
        <div className="p-4 bg-amber-500/10 border-2 border-amber-500 rounded-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fadeIn">
          <div className="flex items-start gap-3">
            <div className="p-1.5 bg-amber-500 text-white rounded-sm shrink-0 mt-0.5">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div className="space-y-1 text-xs">
              <strong className="text-amber-800 font-bold block uppercase font-mono">
                Re-Measurement Recommended ({diffMonths} Months Since Last Tailor Fit)
              </strong>
              <p className="text-on-surface">
                Body measurements naturally fluctuate over 6 months. To guarantee a razor-sharp cut for your next outfit, we recommend booking a quick refresher fitting.
              </p>
            </div>
          </div>
          <Link href="/measurement/book" className="shrink-0">
            <Button variant="tape" size="sm" className="font-bold">
              Book Refresher Fitting &rarr;
            </Button>
          </Link>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="grid grid-cols-2 text-center text-[11px] sm:text-xs font-mono border-b border-border-seam">
        <button
          type="button"
          onClick={() => setActiveTab("measurements")}
          className={`px-2 sm:px-5 py-2.5 font-bold border-b-2 transition-colors ${
            activeTab === "measurements"
              ? "border-primary text-primary"
              : "border-transparent text-text-muted hover:text-primary"
          }`}
        >
          Measurements Profile
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("orders")}
          className={`px-2 sm:px-5 py-2.5 font-bold border-b-2 transition-colors ${
            activeTab === "orders"
              ? "border-primary text-primary"
              : "border-transparent text-text-muted hover:text-primary"
          }`}
        >
          Order History ({orders.length})
        </button>
      </div>

      {/* TAB 1: SAVED MEASUREMENTS */}
      {activeTab === "measurements" && (
        <Card className="p-4 sm:p-6 md:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border-subtle pb-4">
            <div className="space-y-0.5">
              <span className="text-xs font-mono text-text-muted uppercase">
                Active Anatomic Specification
              </span>
              <h3 className="text-lg font-bold font-display text-primary">
                Precision Measurements ({profileUnit === "cm" ? "Centimeters" : "Inches"})
              </h3>
            </div>
            {customerProfile.savedMeasurements.recordedAt && (
              <span className="text-xs font-mono text-text-muted">
                Last verified: {customerProfile.savedMeasurements.recordedAt}
                {customerProfile.savedMeasurements.verifiedBy ? ` by ${customerProfile.savedMeasurements.verifiedBy}` : ""}
              </span>
            )}
          </div>

          {!hasProfile ? (
            <div className="py-8 text-center space-y-4">
              <div className="w-12 h-12 mx-auto rounded-full bg-surface-muted flex items-center justify-center border border-border-subtle">
                <Ruler className="w-6 h-6 text-text-muted/60" />
              </div>
              <div className="space-y-1 max-w-md mx-auto">
                <h4 className="font-bold text-primary text-sm font-display">No Saved Measurements Yet</h4>
                <p className="text-xs text-text-muted">
                  Your body measurements are saved automatically whenever you place a custom order or complete a doorstep fitting.
                </p>
              </div>
              <form onSubmit={handleAccountLookup} className="max-w-md mx-auto flex flex-col sm:flex-row gap-2 pt-1">
                <input
                  type="text"
                  value={lookupInput}
                  onChange={(e) => setLookupInput(e.target.value)}
                  placeholder="Already ordered? Phone or email"
                  className="flex-1 h-10 px-3 text-xs font-mono border border-border-seam rounded-sm bg-surface"
                />
                <Button
                  type="submit"
                  variant="outline"
                  size="sm"
                  disabled={isLookingUp}
                  leftIcon={isLookingUp ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
                >
                  {isLookingUp ? "Checking..." : "Find My Fit"}
                </Button>
              </form>
              {lookupMsg && <p className="text-xs text-error font-mono">{lookupMsg}</p>}
              <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
                <Link href="/designs">
                  <Button size="sm">
                    Explore Top Designs &rarr;
                  </Button>
                </Link>
                <Link href="/measurement/book">
                  <Button variant="outline" size="sm">
                    Book a Measurer
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono">
                {[
                  { label: "Chest Circumference", val: customerProfile.savedMeasurements.chest },
                  { label: "Shoulder Breadth", val: customerProfile.savedMeasurements.shoulder },
                  { label: "Sleeve Length", val: customerProfile.savedMeasurements.sleeveLength },
                  { label: "Neck Circumference", val: customerProfile.savedMeasurements.neck },
                  { label: "Waistline", val: customerProfile.savedMeasurements.waist },
                  { label: "Trouser Outseam", val: customerProfile.savedMeasurements.trouserLength },
                  { label: "Hips Circumference", val: customerProfile.savedMeasurements.hips },
                  { label: "Bicep", val: customerProfile.savedMeasurements.bicep },
                  { label: "Thigh", val: customerProfile.savedMeasurements.thigh },
                ].filter((m) => m.val !== undefined).map((m, i) => (
                  <div key={i} className="p-3 bg-surface-muted rounded-sm border border-border-subtle space-y-1">
                    <span className="text-[10px] text-text-muted uppercase block">{m.label}</span>
                    <span className="text-base font-bold text-primary tabular-nums">
                      {m.val} {profileUnit}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-border-subtle flex flex-col sm:flex-row gap-3">
                <Link href="/designs" className="flex-1">
                  <Button size="md" className="w-full">
                    Order a New Outfit With This Profile &rarr;
                  </Button>
                </Link>
                <Link href="/measurement/book">
                  <Button variant="outline" size="md">
                    Update Fit In-Person
                  </Button>
                </Link>
              </div>
            </>
          )}
        </Card>
      )}

      {/* TAB 2: PAST ORDERS & REORDER */}
      {activeTab === "orders" && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <Card className="p-10 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-surface-muted border border-border-subtle flex items-center justify-center mx-auto text-primary">
                <Package className="w-6 h-6" />
              </div>
              <div className="space-y-1 max-w-md mx-auto">
                <h4 className="font-bold text-primary text-base font-display">No Orders Found</h4>
                <p className="text-xs text-text-muted">
                  You haven&apos;t placed any made-to-measure orders yet. Once placed, your custom made production stages and live atelier tracking will appear here.
                </p>
              </div>
              <div className="pt-2">
                <Link href="/designs">
                  <Button size="md">
                    Explore Top Designs &rarr;
                  </Button>
                </Link>
              </div>
            </Card>
          ) : (
            orders.map((ord) => (
              <Card key={ord.id} className="p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border-subtle pb-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-base font-bold text-primary">
                        {ord.id}
                      </span>
                      <Badge
                        variant={ord.isLate ? "error" : ord.isAtRisk ? "tape" : "verified"}
                        size="sm"
                      >
                        {ord.status}
                      </Badge>
                    </div>
                    <h4 className="font-bold text-primary text-base">
                      {ord.items[0]?.designName} ({ord.items[0]?.fabricName})
                    </h4>
                  </div>

                  <div className="text-left sm:text-right text-xs font-mono">
                    <span className="text-text-muted block">Guaranteed Delivery:</span>
                    <strong className="text-primary font-bold">
                      {formatDate(ord.guaranteedDeliveryDate)}
                    </strong>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-mono">
                  <div className="text-text-muted">
                    Total: <strong className="text-primary tabular-nums">{formatNaira(ord.totalAmount)}</strong> • {ord.paymentStatus === "fully_paid" ? "Paid in Full" : "60% Deposit Paid"}
                  </div>

                  <div className="flex flex-col xs:flex-row sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
                    <Link href={`/track/${ord.id}`} className="flex-1 sm:flex-none">
                      <Button variant="outline" size="sm" className="w-full sm:w-auto">
                        Track Live Bench
                      </Button>
                    </Link>

                    <Link href="/order" onClick={() => handleReorder(ord)} className="flex-1 sm:flex-none">
                      <Button variant="primary" size="sm" className="w-full sm:w-auto" leftIcon={<RotateCcw className="w-3.5 h-3.5" />}>
                        Reorder This Fit
                      </Button>
                    </Link>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      )}
    </div>
  );
}

