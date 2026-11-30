"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, BellOff } from "lucide-react";
import { toast } from "react-toastify";
import { useAuth } from "@/lib/AuthContext";

// "موجود شد خبرم کن" - shown instead of the add-to-cart button for out-of-stock products.
const NotifyMeButton = ({
  productId,
  initialSubscribed = false,
  className = "",
}: {
  productId: string;
  initialSubscribed?: boolean;
  className?: string;
}) => {
  const router = useRouter();
  const { user } = useAuth();
  const [subscribed, setSubscribed] = useState(initialSubscribed);
  const [loading, setLoading] = useState(false);

  const handleClick = async () => {
    if (!user) {
      toast.info("برای دریافت اطلاع‌رسانی ابتدا وارد شوید");
      router.push("/login");
      return;
    }

    setLoading(true);
    const res = await fetch(`/api/products/${productId}/notify`, {
      method: subscribed ? "DELETE" : "POST",
    });
    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      toast.error(data.error || "خطایی رخ داد");
      return;
    }

    setSubscribed(data.subscribed);
    toast.success(
      data.subscribed
        ? "وقتی موجود شد برایتان پیامک می‌فرستیم"
        : "درخواست اطلاع‌رسانی لغو شد"
    );
  };

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      className={`rounded-full p-3 flex items-center justify-center gap-2 cursor-pointer border border-zinc-400 text-zinc-700 bg-white hover:bg-zinc-100 disabled:opacity-60 ${className}`}
    >
      {subscribed ? <BellOff size={18} /> : <Bell size={18} />}
      <span>{subscribed ? "لغو اطلاع‌رسانی" : "موجود شد خبرم کن"}</span>
    </button>
  );
};

export default NotifyMeButton;