import * as React from "react";
import axios from "axios";
import { Card } from "@/components/ui/card";

export default function DashboardPage() {
  const [counts, setCounts] = React.useState<{
    users: number;
    products: number;
  } | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    let mounted = true;
    setLoading(true);
    Promise.all([
      axios.get("https://fakeapi.platzi.com/en/rest/users/"),
      axios.get("https://fakeapi.platzi.com/en/rest/products/"),
    ])
      .then(([uRes, pRes]) => {
        if (!mounted) return;
        setCounts({
          users: Array.isArray(uRes.data) ? uRes.data.length : 0,
          products: Array.isArray(pRes.data) ? pRes.data.length : 0,
        });
      })
      .catch((err) => setError(err?.message || "Failed to load dashboard"))
      .finally(() => setLoading(false));

    return () => {
      mounted = false;
    };
  }, []);

  if (loading) return <div className="p-4">Loading...</div>;
  if (error) return <div className="p-4 text-red-500">{error}</div>;

  return (
    <div className="p-4">
      <h1 className="mb-4 text-lg font-semibold">داشبورد</h1>
      <div className="grid grid-cols-2 gap-4">
        <Card className="p-4">کاربران: {counts?.users ?? 0}</Card>
        <Card className="p-4">محصولات: {counts?.products ?? 0}</Card>
      </div>
    </div>
  );
}
