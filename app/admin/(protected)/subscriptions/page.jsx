"use client";

import SubscriptionTableItem from "@/components/AdminComponents/SubscriptionTableItem";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";

export default function AdminSubscriptionsPage() {
  const router = useRouter();
  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchEmails = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await axios.get("/api/email");
      setEmails(
        Array.isArray(response.data?.emails) ? response.data.emails : []
      );
    } catch (err) {
      if (err?.response?.status === 401) {
        router.push("/admin/login?next=/admin/subscriptions");
        return;
      }
      setError(
        err?.response?.data?.msg || "Failed to load subscriber emails."
      );
    } finally {
      setLoading(false);
    }
  }, [router]);

  const deleteEmail = async (mongoId) => {
    try {
      const response = await axios.delete("/api/email", {
        params: { id: mongoId },
      });
      if (response.data?.success) {
        toast.success(response.data.msg || "Email deleted");
        await fetchEmails();
      } else {
        toast.error(response.data?.msg || "Failed to delete subscriber.");
      }
    } catch (err) {
      if (err?.response?.status === 401) {
        router.push("/admin/login?next=/admin/subscriptions");
        return;
      }
      toast.error(err?.response?.data?.msg || "Failed to delete subscriber.");
    }
  };

  useEffect(() => {
    fetchEmails();
  }, [fetchEmails]);

  return (
    <div className="flex-1 py-6 px-5 sm:py-10 sm:px-10">
      <h1 className="text-xl font-semibold text-gray-900">All Subscriptions</h1>

      {error && (
        <div
          role="alert"
          className="mt-4 max-w-[680px] border border-red-600 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      <div className="relative w-full max-w-[680px] max-h-[75vh] overflow-x-auto mt-4 border border-gray-400 scrollbar-hide">
        <table className="w-full text-sm text-gray-600">
          <thead className="text-xs text-left text-gray-700 uppercase bg-gray-50 border-b border-gray-300">
            <tr>
              <th scope="col" className="px-4 sm:px-6 py-3">
                Email Subscription
              </th>
              <th scope="col" className="hidden sm:table-cell px-6 py-3">
                Date
              </th>
              <th scope="col" className="px-4 sm:px-6 py-3">
                Action
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={3} className="px-6 py-8 text-center text-gray-500">
                  Loading subscriptions...
                </td>
              </tr>
            ) : emails.length === 0 ? (
              <tr>
                <td colSpan={3} className="px-6 py-8 text-center text-gray-500">
                  No email subscribers yet.
                </td>
              </tr>
            ) : (
              emails.map((item) => (
                <SubscriptionTableItem
                  key={item._id}
                  mongoId={item._id}
                  email={item.email}
                  date={item.date}
                  deleteEmail={deleteEmail}
                />
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
