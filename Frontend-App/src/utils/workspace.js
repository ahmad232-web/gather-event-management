// Shared date values used by forms, calendars, and dashboard/list calculations.
export const today = new Date().toISOString().slice(0, 10);
export const todayLabel = new Date()
    .toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
})
    .toUpperCase();
