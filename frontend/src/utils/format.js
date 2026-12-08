export const formatDate = (value) =>
  value
    ? new Intl.DateTimeFormat("en", {
        month: "long",
        day: "numeric",
        year: "numeric",
      }).format(new Date(value))
    : "To be announced";
export const shortDate = (value) =>
  value
    ? new Intl.DateTimeFormat("en", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }).format(new Date(value))
    : "—";
export const statusLabel = (value = "pending") =>
  value === "accepted" ? "Accepted" : value.charAt(0).toUpperCase() + value.slice(1);
