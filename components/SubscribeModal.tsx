"use client";
import { motion } from "framer-motion";

export default function SubscribeModal({ onClose }: { onClose: () => void }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[2000] grid place-items-center bg-black/60 p-4" onClick={onClose}>
      <motion.div initial={{ scale: 0.9, y: 16 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9 }} onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.key === "Escape" && onClose()} role="dialog" aria-modal="true" aria-labelledby="alerts-title" className="glass w-full max-w-sm space-y-4 p-5">
        <h2 id="alerts-title" className="text-lg font-semibold">Alerts are not enabled</h2>
        <p className="text-sm text-slate-300">
          This prototype does not send alerts or collect phone numbers. Real signup requires verified phone ownership, explicit consent, abuse protection, and an SMS provider.
        </p>
        <div className="flex justify-end">
          <button autoFocus onClick={onClose} className="rounded-lg bg-cyan-500 px-4 py-2 font-medium text-slate-950">Close</button>
        </div>
      </motion.div>
    </motion.div>
  );
}
