"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { categoryFormSchema, CategoryFormValues } from "@/lib/admin-schema";
import { CATEGORY_GROUPS } from "@/lib/category-groups";

const AdminCategoryForm = () => {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
  });

  const onSubmit = async (values: CategoryFormValues) => {
    const res = await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    if (!res.ok) {
      const { error } = await res.json();
      toast.error(error || "خطا در ایجاد دسته بندی");
      return;
    }
    toast.success("دسته بندی اضافه شد");
    reset();
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3">
      <div>
        <input
          placeholder="نام دسته بندی (مثلا: ساعت مچی مردانه)"
          aria-label="نام دسته بندی"
          className="border rounded-md p-2 w-full"
          {...register("name")}
        />
        {errors.name && (
          <p className="text-red-500 text-sm">{errors.name.message}</p>
        )}
      </div>

      <select
        aria-label="گروه دسته بندی"
        className="border rounded-md p-2 w-full"
        {...register("group")}
        defaultValue=""
      >
        <option value="">بدون گروه</option>
        {CATEGORY_GROUPS.map((g) => (
          <option key={g.value} value={g.value}>
            {g.label}
          </option>
        ))}
      </select>
      <div>
        <input
          placeholder="اسلاگ (مثلا: mens-watch)"
          aria-label="اسلاگ دسته بندی"
          className="border rounded-md p-2 w-full"
          {...register("slug")}
        />
        {errors.slug && (
          <p className="text-red-500 text-sm">{errors.slug.message}</p>
        )}
      </div>
      <button
        type="submit"
        disabled={isSubmitting}
        className="bg-zinc-950 text-white rounded-md p-2 disabled:opacity-50"
      >
        افزودن دسته بندی
      </button>
    </form>
  );
};

export default AdminCategoryForm;
